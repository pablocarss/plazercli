import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

// ---------------------------------------------------------------------------
// Shared plans configuration (used by all backends)
// ---------------------------------------------------------------------------
const PLANS_CONFIG = `/**
 * Stripe Billing Plans Configuration
 *
 * Replace the priceId placeholders with real Stripe Price IDs from your
 * dashboard (https://dashboard.stripe.com/products).
 *
 * Each plan maps to a Stripe Price object created in your Stripe account.
 */

export interface Plan {
  id: string;
  name: string;
  description: string;
  priceId: string;
  mode: 'subscription';
  interval: 'month' | 'year';
  features: string[];
}

export const plans: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    description: 'Get started with the essentials',
    priceId: process.env.STRIPE_PRICE_FREE || 'price_free_placeholder',
    mode: 'subscription',
    interval: 'month',
    features: [
      'Up to 1 project',
      'Basic analytics',
      'Community support',
      '1 GB storage',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'Everything you need to grow',
    priceId: process.env.STRIPE_PRICE_PRO || 'price_pro_placeholder',
    mode: 'subscription',
    interval: 'month',
    features: [
      'Unlimited projects',
      'Advanced analytics',
      'Priority email support',
      '50 GB storage',
      'Custom domains',
      'Team collaboration (up to 5 members)',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'Advanced features for scaling teams',
    priceId: process.env.STRIPE_PRICE_ENTERPRISE || 'price_enterprise_placeholder',
    mode: 'subscription',
    interval: 'month',
    features: [
      'Unlimited projects',
      'Real-time analytics',
      'Dedicated account manager',
      'Unlimited storage',
      'Custom domains',
      'Unlimited team members',
      'SSO / SAML',
      'SLA guarantee',
      'Audit logs',
    ],
  },
];

/**
 * Find a plan by its identifier.
 */
export function getPlanById(id: string): Plan | undefined {
  return plans.find((p) => p.id === id);
}

/**
 * Find a plan by its Stripe Price ID.
 */
export function getPlanByPriceId(priceId: string): Plan | undefined {
  return plans.find((p) => p.priceId === priceId);
}
`;

// ---------------------------------------------------------------------------
// NestJS files
// ---------------------------------------------------------------------------

const NESTJS_BILLING_SERVICE = `import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { plans, getPlanByPriceId } from './plans.config';

/**
 * Handles all Stripe Billing operations including customer management,
 * checkout sessions, customer portal, and webhook event processing.
 */
@Injectable()
export class BillingService {
  private readonly stripe: Stripe;
  private readonly logger = new Logger(BillingService.name);
  private readonly webhookSecret: string;

  constructor(private readonly configService: ConfigService) {
    this.stripe = new Stripe(
      this.configService.getOrThrow<string>('STRIPE_SECRET_KEY'),
      { apiVersion: '2024-12-18.acacia' },
    );
    this.webhookSecret = this.configService.getOrThrow<string>('STRIPE_WEBHOOK_SECRET');
  }

  // -----------------------------------------------------------------------
  // Customer management
  // -----------------------------------------------------------------------

  /**
   * Create a Stripe customer and return the customer object.
   * Store \`customer.id\` in your database alongside the user record.
   */
  async createCustomer(params: {
    email: string;
    name?: string;
    metadata?: Record<string, string>;
  }): Promise<Stripe.Customer> {
    this.logger.log(\`Creating Stripe customer for \${params.email}\`);
    return this.stripe.customers.create({
      email: params.email,
      name: params.name,
      metadata: params.metadata ?? {},
    });
  }

  /**
   * Retrieve a Stripe customer by ID.
   */
  async getCustomer(customerId: string): Promise<Stripe.Customer | Stripe.DeletedCustomer> {
    return this.stripe.customers.retrieve(customerId);
  }

  // -----------------------------------------------------------------------
  // Checkout
  // -----------------------------------------------------------------------

  /**
   * Create a Stripe Checkout Session in subscription mode.
   *
   * @returns The checkout session with a \`url\` to redirect the user to.
   */
  async createCheckoutSession(params: {
    customerId: string;
    priceId: string;
    successUrl: string;
    cancelUrl: string;
  }): Promise<Stripe.Checkout.Session> {
    this.logger.log(\`Creating checkout session for customer \${params.customerId}\`);
    return this.stripe.checkout.sessions.create({
      customer: params.customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: params.priceId, quantity: 1 }],
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
      allow_promotion_codes: true,
      billing_address_collection: 'auto',
      subscription_data: {
        metadata: { priceId: params.priceId },
      },
    });
  }

  // -----------------------------------------------------------------------
  // Customer Portal
  // -----------------------------------------------------------------------

  /**
   * Create a Stripe Customer Portal session so the user can manage their
   * subscription (upgrade, downgrade, cancel, update payment method).
   */
  async createPortalSession(params: {
    customerId: string;
    returnUrl: string;
  }): Promise<Stripe.BillingPortal.Session> {
    this.logger.log(\`Creating portal session for customer \${params.customerId}\`);
    return this.stripe.billingPortal.sessions.create({
      customer: params.customerId,
      return_url: params.returnUrl,
    });
  }

  // -----------------------------------------------------------------------
  // Subscription queries
  // -----------------------------------------------------------------------

  /**
   * Retrieve the active subscription for a customer.
   * Returns the first active/trialing subscription or null.
   */
  async getActiveSubscription(customerId: string): Promise<Stripe.Subscription | null> {
    const subscriptions = await this.stripe.subscriptions.list({
      customer: customerId,
      status: 'active',
      limit: 1,
      expand: ['data.default_payment_method'],
    });

    if (subscriptions.data.length === 0) {
      // Also check for trialing subscriptions
      const trialing = await this.stripe.subscriptions.list({
        customer: customerId,
        status: 'trialing',
        limit: 1,
        expand: ['data.default_payment_method'],
      });
      return trialing.data[0] ?? null;
    }

    return subscriptions.data[0] ?? null;
  }

  /**
   * Build a subscription status summary for the frontend.
   */
  async getSubscriptionStatus(customerId: string) {
    const subscription = await this.getActiveSubscription(customerId);

    if (!subscription) {
      return {
        active: false,
        plan: null,
        status: 'none' as const,
        currentPeriodEnd: null,
        cancelAtPeriodEnd: false,
      };
    }

    const priceId = subscription.items.data[0]?.price.id;
    const plan = priceId ? getPlanByPriceId(priceId) : null;

    return {
      active: ['active', 'trialing'].includes(subscription.status),
      plan: plan ?? null,
      status: subscription.status,
      currentPeriodEnd: new Date(subscription.current_period_end * 1000).toISOString(),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
    };
  }

  // -----------------------------------------------------------------------
  // Webhook handling
  // -----------------------------------------------------------------------

  /**
   * Verify and construct a Stripe webhook event from the raw request body.
   */
  constructWebhookEvent(rawBody: Buffer, signature: string): Stripe.Event {
    return this.stripe.webhooks.constructEvent(rawBody, signature, this.webhookSecret);
  }

  /**
   * Process a verified Stripe webhook event.
   *
   * This method handles the core subscription lifecycle events.
   * Extend with your own database logic where indicated by TODO comments.
   */
  async handleWebhookEvent(event: Stripe.Event): Promise<void> {
    switch (event.type) {
      case 'customer.subscription.created': {
        const subscription = event.data.object as Stripe.Subscription;
        this.logger.log(
          \`Subscription created: \${subscription.id} for customer \${subscription.customer}\`,
        );
        // TODO: Store subscription details in your database.
        // Example: await this.usersService.updateSubscription(subscription.customer, {
        //   subscriptionId: subscription.id,
        //   status: subscription.status,
        //   priceId: subscription.items.data[0]?.price.id,
        //   currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        // });
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        this.logger.log(
          \`Subscription updated: \${subscription.id} — status: \${subscription.status}\`,
        );
        // TODO: Update subscription details in your database.
        // Handle plan changes, trial-to-active transitions, cancellation scheduling, etc.
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        this.logger.log(\`Subscription deleted: \${subscription.id}\`);
        // TODO: Mark the user's subscription as cancelled in your database.
        // Revoke premium access or downgrade to free tier.
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        this.logger.log(
          \`Payment succeeded for invoice \${invoice.id} — amount: \${invoice.amount_paid}\`,
        );
        // TODO: Record successful payment. Update subscription period, send receipt email, etc.
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        this.logger.warn(
          \`Payment failed for invoice \${invoice.id} — customer: \${invoice.customer}\`,
        );
        // TODO: Notify user about the failed payment.
        // Stripe will automatically retry based on your retry settings.
        // Consider sending a dunning email or showing an in-app warning.
        break;
      }

      default:
        this.logger.debug(\`Unhandled webhook event type: \${event.type}\`);
    }
  }
}
`;

const NESTJS_BILLING_CONTROLLER = `import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  Res,
  Headers,
  HttpCode,
  HttpStatus,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { BillingService } from './billing.service';
import { plans } from './plans.config';

@Controller('billing')
export class BillingController {
  private readonly logger = new Logger(BillingController.name);

  constructor(private readonly billingService: BillingService) {}

  /**
   * GET /billing/plans
   * Returns available subscription plans.
   */
  @Get('plans')
  getPlans() {
    return { plans };
  }

  /**
   * POST /billing/create-checkout-session
   * Creates a Stripe Checkout Session and returns the URL.
   */
  @Post('create-checkout-session')
  async createCheckoutSession(
    @Body()
    body: {
      customerId: string;
      priceId: string;
      successUrl: string;
      cancelUrl: string;
    },
  ) {
    if (!body.customerId || !body.priceId) {
      throw new BadRequestException('customerId and priceId are required');
    }

    const session = await this.billingService.createCheckoutSession({
      customerId: body.customerId,
      priceId: body.priceId,
      successUrl: body.successUrl,
      cancelUrl: body.cancelUrl,
    });

    return { sessionId: session.id, url: session.url };
  }

  /**
   * POST /billing/create-portal-session
   * Creates a Stripe Customer Portal session and returns the URL.
   */
  @Post('create-portal-session')
  async createPortalSession(
    @Body() body: { customerId: string; returnUrl: string },
  ) {
    if (!body.customerId) {
      throw new BadRequestException('customerId is required');
    }

    const session = await this.billingService.createPortalSession({
      customerId: body.customerId,
      returnUrl: body.returnUrl,
    });

    return { url: session.url };
  }

  /**
   * GET /billing/subscription-status?customerId=cus_xxx
   * Returns the current subscription status for a customer.
   */
  @Get('subscription-status')
  async getSubscriptionStatus(@Req() req: Request) {
    const customerId = req.query.customerId as string;
    if (!customerId) {
      throw new BadRequestException('customerId query parameter is required');
    }

    return this.billingService.getSubscriptionStatus(customerId);
  }

  /**
   * POST /billing/webhook
   * Stripe webhook endpoint. Must receive the raw body for signature verification.
   *
   * IMPORTANT: This endpoint must be excluded from any body-parsing middleware.
   * In your main.ts, configure raw body parsing:
   *
   *   const app = await NestFactory.create(AppModule, { rawBody: true });
   */
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(
    @Req() req: Request,
    @Headers('stripe-signature') signature: string,
    @Res() res: Response,
  ) {
    if (!signature) {
      throw new BadRequestException('Missing stripe-signature header');
    }

    let event;
    try {
      // req.body should be a Buffer when rawBody is enabled in NestFactory
      const rawBody = (req as any).rawBody as Buffer;
      if (!rawBody) {
        throw new Error(
          'Raw body not available. Enable rawBody in NestFactory.create options.',
        );
      }
      event = this.billingService.constructWebhookEvent(rawBody, signature);
    } catch (err: any) {
      this.logger.error(\`Webhook signature verification failed: \${err.message}\`);
      return res.status(HttpStatus.BAD_REQUEST).json({
        error: \`Webhook Error: \${err.message}\`,
      });
    }

    await this.billingService.handleWebhookEvent(event);

    return res.json({ received: true });
  }
}
`;

const NESTJS_BILLING_MODULE = `import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BillingService } from './billing.service';
import { BillingController } from './billing.controller';

@Module({
  imports: [ConfigModule],
  controllers: [BillingController],
  providers: [BillingService],
  exports: [BillingService],
})
export class BillingModule {}
`;

// ---------------------------------------------------------------------------
// Express files
// ---------------------------------------------------------------------------

const EXPRESS_BILLING_SERVICE = `import Stripe from 'stripe';

/**
 * Stripe Billing Service — Express / standalone edition.
 *
 * Centralises all Stripe API interactions for subscription billing.
 */

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-12-18.acacia',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

// ---------------------------------------------------------------------------
// Customer management
// ---------------------------------------------------------------------------

/**
 * Create a Stripe customer. Store \`customer.id\` in your database.
 */
export async function createCustomer(params: {
  email: string;
  name?: string;
  metadata?: Record<string, string>;
}): Promise<Stripe.Customer> {
  return stripe.customers.create({
    email: params.email,
    name: params.name,
    metadata: params.metadata ?? {},
  });
}

/**
 * Retrieve a Stripe customer by ID.
 */
export async function getCustomer(
  customerId: string,
): Promise<Stripe.Customer | Stripe.DeletedCustomer> {
  return stripe.customers.retrieve(customerId);
}

// ---------------------------------------------------------------------------
// Checkout
// ---------------------------------------------------------------------------

/**
 * Create a Stripe Checkout Session in subscription mode.
 */
export async function createCheckoutSession(params: {
  customerId: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<Stripe.Checkout.Session> {
  return stripe.checkout.sessions.create({
    customer: params.customerId,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: params.priceId, quantity: 1 }],
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    allow_promotion_codes: true,
    billing_address_collection: 'auto',
    subscription_data: {
      metadata: { priceId: params.priceId },
    },
  });
}

// ---------------------------------------------------------------------------
// Customer Portal
// ---------------------------------------------------------------------------

/**
 * Create a Stripe Customer Portal session.
 */
export async function createPortalSession(params: {
  customerId: string;
  returnUrl: string;
}): Promise<Stripe.BillingPortal.Session> {
  return stripe.billingPortal.sessions.create({
    customer: params.customerId,
    return_url: params.returnUrl,
  });
}

// ---------------------------------------------------------------------------
// Subscription queries
// ---------------------------------------------------------------------------

import { getPlanByPriceId } from './plans.config.js';

/**
 * Get the active (or trialing) subscription for a customer, or null.
 */
export async function getActiveSubscription(
  customerId: string,
): Promise<Stripe.Subscription | null> {
  const subscriptions = await stripe.subscriptions.list({
    customer: customerId,
    status: 'active',
    limit: 1,
    expand: ['data.default_payment_method'],
  });

  if (subscriptions.data.length === 0) {
    const trialing = await stripe.subscriptions.list({
      customer: customerId,
      status: 'trialing',
      limit: 1,
      expand: ['data.default_payment_method'],
    });
    return trialing.data[0] ?? null;
  }

  return subscriptions.data[0] ?? null;
}

/**
 * Build a subscription status summary for the frontend.
 */
export async function getSubscriptionStatus(customerId: string) {
  const subscription = await getActiveSubscription(customerId);

  if (!subscription) {
    return {
      active: false,
      plan: null,
      status: 'none' as const,
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
    };
  }

  const priceId = subscription.items.data[0]?.price.id;
  const plan = priceId ? getPlanByPriceId(priceId) : null;

  return {
    active: ['active', 'trialing'].includes(subscription.status),
    plan: plan ?? null,
    status: subscription.status,
    currentPeriodEnd: new Date(subscription.current_period_end * 1000).toISOString(),
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
  };
}

// ---------------------------------------------------------------------------
// Webhook
// ---------------------------------------------------------------------------

/**
 * Verify and construct a webhook event from the raw body.
 */
export function constructWebhookEvent(
  rawBody: Buffer,
  signature: string,
): Stripe.Event {
  return stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
}

/**
 * Process a verified Stripe webhook event.
 *
 * Handles the core subscription lifecycle. Extend with your own logic.
 */
export async function handleWebhookEvent(event: Stripe.Event): Promise<void> {
  switch (event.type) {
    case 'customer.subscription.created': {
      const subscription = event.data.object as Stripe.Subscription;
      console.log(
        \`[Billing] Subscription created: \${subscription.id} for customer \${subscription.customer}\`,
      );
      // TODO: Store subscription details in your database.
      break;
    }

    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription;
      console.log(
        \`[Billing] Subscription updated: \${subscription.id} — status: \${subscription.status}\`,
      );
      // TODO: Update subscription in your database (plan changes, cancellations, etc.).
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;
      console.log(\`[Billing] Subscription deleted: \${subscription.id}\`);
      // TODO: Revoke premium access or downgrade to free tier.
      break;
    }

    case 'invoice.payment_succeeded': {
      const invoice = event.data.object as Stripe.Invoice;
      console.log(
        \`[Billing] Payment succeeded: invoice \${invoice.id} — amount \${invoice.amount_paid}\`,
      );
      // TODO: Record payment, update subscription period, send receipt email.
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice;
      console.warn(
        \`[Billing] Payment failed: invoice \${invoice.id} — customer \${invoice.customer}\`,
      );
      // TODO: Notify user about the failed payment, trigger dunning flow.
      break;
    }

    default:
      console.log(\`[Billing] Unhandled event type: \${event.type}\`);
  }
}
`;

const EXPRESS_BILLING_ROUTES = `import { Router } from 'express';
import express from 'express';
import {
  createCheckoutSession,
  createPortalSession,
  getSubscriptionStatus,
  constructWebhookEvent,
  handleWebhookEvent,
} from './billing.service.js';
import { plans } from './plans.config.js';

const billingRouter = Router();

/**
 * GET /billing/plans
 * Returns available subscription plans.
 */
billingRouter.get('/plans', (_req, res) => {
  res.json({ plans });
});

/**
 * POST /billing/create-checkout-session
 * Creates a Stripe Checkout Session and returns the URL.
 */
billingRouter.post('/create-checkout-session', async (req, res) => {
  try {
    const { customerId, priceId, successUrl, cancelUrl } = req.body;

    if (!customerId || !priceId) {
      return res.status(400).json({ error: 'customerId and priceId are required' });
    }

    const session = await createCheckoutSession({
      customerId,
      priceId,
      successUrl,
      cancelUrl,
    });

    res.json({ sessionId: session.id, url: session.url });
  } catch (err: any) {
    console.error('[Billing] Checkout session error:', err.message);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

/**
 * POST /billing/create-portal-session
 * Creates a Stripe Customer Portal session and returns the URL.
 */
billingRouter.post('/create-portal-session', async (req, res) => {
  try {
    const { customerId, returnUrl } = req.body;

    if (!customerId) {
      return res.status(400).json({ error: 'customerId is required' });
    }

    const session = await createPortalSession({
      customerId,
      returnUrl,
    });

    res.json({ url: session.url });
  } catch (err: any) {
    console.error('[Billing] Portal session error:', err.message);
    res.status(500).json({ error: 'Failed to create portal session' });
  }
});

/**
 * GET /billing/subscription-status?customerId=cus_xxx
 * Returns the current subscription status for a customer.
 */
billingRouter.get('/subscription-status', async (req, res) => {
  try {
    const customerId = req.query.customerId as string;

    if (!customerId) {
      return res.status(400).json({ error: 'customerId query parameter is required' });
    }

    const status = await getSubscriptionStatus(customerId);
    res.json(status);
  } catch (err: any) {
    console.error('[Billing] Subscription status error:', err.message);
    res.status(500).json({ error: 'Failed to get subscription status' });
  }
});

/**
 * POST /billing/webhook
 * Stripe webhook endpoint.
 *
 * IMPORTANT: This route uses express.raw() to receive the raw body as a
 * Buffer, which is required for Stripe signature verification.
 * Do NOT apply JSON body parsing middleware to this route.
 */
billingRouter.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const signature = req.headers['stripe-signature'] as string;

    if (!signature) {
      return res.status(400).json({ error: 'Missing stripe-signature header' });
    }

    let event;
    try {
      event = constructWebhookEvent(req.body, signature);
    } catch (err: any) {
      console.error(\`[Billing] Webhook signature verification failed: \${err.message}\`);
      return res.status(400).json({ error: \`Webhook Error: \${err.message}\` });
    }

    try {
      await handleWebhookEvent(event);
    } catch (err: any) {
      console.error(\`[Billing] Webhook handler error: \${err.message}\`);
      return res.status(500).json({ error: 'Webhook handler failed' });
    }

    res.json({ received: true });
  },
);

export { billingRouter };
`;

// ---------------------------------------------------------------------------
// Fastify files
// ---------------------------------------------------------------------------

const FASTIFY_BILLING_SERVICE = `import Stripe from 'stripe';

/**
 * Stripe Billing Service — Fastify / standalone edition.
 *
 * Centralises all Stripe API interactions for subscription billing.
 */

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-12-18.acacia',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

// ---------------------------------------------------------------------------
// Customer management
// ---------------------------------------------------------------------------

/**
 * Create a Stripe customer. Store \`customer.id\` in your database.
 */
export async function createCustomer(params: {
  email: string;
  name?: string;
  metadata?: Record<string, string>;
}): Promise<Stripe.Customer> {
  return stripe.customers.create({
    email: params.email,
    name: params.name,
    metadata: params.metadata ?? {},
  });
}

/**
 * Retrieve a Stripe customer by ID.
 */
export async function getCustomer(
  customerId: string,
): Promise<Stripe.Customer | Stripe.DeletedCustomer> {
  return stripe.customers.retrieve(customerId);
}

// ---------------------------------------------------------------------------
// Checkout
// ---------------------------------------------------------------------------

/**
 * Create a Stripe Checkout Session in subscription mode.
 */
export async function createCheckoutSession(params: {
  customerId: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<Stripe.Checkout.Session> {
  return stripe.checkout.sessions.create({
    customer: params.customerId,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: params.priceId, quantity: 1 }],
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    allow_promotion_codes: true,
    billing_address_collection: 'auto',
    subscription_data: {
      metadata: { priceId: params.priceId },
    },
  });
}

// ---------------------------------------------------------------------------
// Customer Portal
// ---------------------------------------------------------------------------

/**
 * Create a Stripe Customer Portal session.
 */
export async function createPortalSession(params: {
  customerId: string;
  returnUrl: string;
}): Promise<Stripe.BillingPortal.Session> {
  return stripe.billingPortal.sessions.create({
    customer: params.customerId,
    return_url: params.returnUrl,
  });
}

// ---------------------------------------------------------------------------
// Subscription queries
// ---------------------------------------------------------------------------

import { getPlanByPriceId } from './plans.config.js';

/**
 * Get the active (or trialing) subscription for a customer, or null.
 */
export async function getActiveSubscription(
  customerId: string,
): Promise<Stripe.Subscription | null> {
  const subscriptions = await stripe.subscriptions.list({
    customer: customerId,
    status: 'active',
    limit: 1,
    expand: ['data.default_payment_method'],
  });

  if (subscriptions.data.length === 0) {
    const trialing = await stripe.subscriptions.list({
      customer: customerId,
      status: 'trialing',
      limit: 1,
      expand: ['data.default_payment_method'],
    });
    return trialing.data[0] ?? null;
  }

  return subscriptions.data[0] ?? null;
}

/**
 * Build a subscription status summary for the frontend.
 */
export async function getSubscriptionStatus(customerId: string) {
  const subscription = await getActiveSubscription(customerId);

  if (!subscription) {
    return {
      active: false,
      plan: null,
      status: 'none' as const,
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
    };
  }

  const priceId = subscription.items.data[0]?.price.id;
  const plan = priceId ? getPlanByPriceId(priceId) : null;

  return {
    active: ['active', 'trialing'].includes(subscription.status),
    plan: plan ?? null,
    status: subscription.status,
    currentPeriodEnd: new Date(subscription.current_period_end * 1000).toISOString(),
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
  };
}

// ---------------------------------------------------------------------------
// Webhook
// ---------------------------------------------------------------------------

/**
 * Verify and construct a webhook event from the raw body.
 */
export function constructWebhookEvent(
  rawBody: Buffer,
  signature: string,
): Stripe.Event {
  return stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
}

/**
 * Process a verified Stripe webhook event.
 */
export async function handleWebhookEvent(event: Stripe.Event): Promise<void> {
  switch (event.type) {
    case 'customer.subscription.created': {
      const subscription = event.data.object as Stripe.Subscription;
      console.log(
        \`[Billing] Subscription created: \${subscription.id} for customer \${subscription.customer}\`,
      );
      // TODO: Store subscription details in your database.
      break;
    }

    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription;
      console.log(
        \`[Billing] Subscription updated: \${subscription.id} — status: \${subscription.status}\`,
      );
      // TODO: Update subscription in your database.
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;
      console.log(\`[Billing] Subscription deleted: \${subscription.id}\`);
      // TODO: Revoke premium access or downgrade to free tier.
      break;
    }

    case 'invoice.payment_succeeded': {
      const invoice = event.data.object as Stripe.Invoice;
      console.log(
        \`[Billing] Payment succeeded: invoice \${invoice.id} — amount \${invoice.amount_paid}\`,
      );
      // TODO: Record payment, update subscription period.
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice;
      console.warn(
        \`[Billing] Payment failed: invoice \${invoice.id} — customer \${invoice.customer}\`,
      );
      // TODO: Notify user, trigger dunning flow.
      break;
    }

    default:
      console.log(\`[Billing] Unhandled event type: \${event.type}\`);
  }
}
`;

const FASTIFY_BILLING_ROUTES = `import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import {
  createCheckoutSession,
  createPortalSession,
  getSubscriptionStatus,
  constructWebhookEvent,
  handleWebhookEvent,
} from './billing.service.js';
import { plans } from './plans.config.js';

/**
 * Fastify Billing Routes Plugin
 *
 * Register this plugin in your Fastify app:
 *   app.register(billingRoutes, { prefix: '/api/billing' });
 */
export async function billingRoutes(app: FastifyInstance) {
  /**
   * GET /plans
   */
  app.get('/plans', async () => {
    return { plans };
  });

  /**
   * POST /create-checkout-session
   */
  app.post('/create-checkout-session', async (request: FastifyRequest, reply: FastifyReply) => {
    const { customerId, priceId, successUrl, cancelUrl } = request.body as {
      customerId: string;
      priceId: string;
      successUrl: string;
      cancelUrl: string;
    };

    if (!customerId || !priceId) {
      return reply.status(400).send({ error: 'customerId and priceId are required' });
    }

    try {
      const session = await createCheckoutSession({
        customerId,
        priceId,
        successUrl,
        cancelUrl,
      });

      return { sessionId: session.id, url: session.url };
    } catch (err: any) {
      request.log.error(\`Checkout session error: \${err.message}\`);
      return reply.status(500).send({ error: 'Failed to create checkout session' });
    }
  });

  /**
   * POST /create-portal-session
   */
  app.post('/create-portal-session', async (request: FastifyRequest, reply: FastifyReply) => {
    const { customerId, returnUrl } = request.body as {
      customerId: string;
      returnUrl: string;
    };

    if (!customerId) {
      return reply.status(400).send({ error: 'customerId is required' });
    }

    try {
      const session = await createPortalSession({
        customerId,
        returnUrl,
      });

      return { url: session.url };
    } catch (err: any) {
      request.log.error(\`Portal session error: \${err.message}\`);
      return reply.status(500).send({ error: 'Failed to create portal session' });
    }
  });

  /**
   * GET /subscription-status?customerId=cus_xxx
   */
  app.get('/subscription-status', async (request: FastifyRequest, reply: FastifyReply) => {
    const { customerId } = request.query as { customerId: string };

    if (!customerId) {
      return reply.status(400).send({ error: 'customerId query parameter is required' });
    }

    try {
      const status = await getSubscriptionStatus(customerId);
      return status;
    } catch (err: any) {
      request.log.error(\`Subscription status error: \${err.message}\`);
      return reply.status(500).send({ error: 'Failed to get subscription status' });
    }
  });

  /**
   * POST /webhook
   *
   * Stripe webhook endpoint. Requires the raw body for signature verification.
   *
   * Fastify config:
   *   - addContentTypeParser for 'application/json' on this route returns raw Buffer.
   *   - We use route-level config to achieve this.
   */
  app.post(
    '/webhook',
    {
      config: {
        rawBody: true,
      },
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const signature = request.headers['stripe-signature'] as string;

      if (!signature) {
        return reply.status(400).send({ error: 'Missing stripe-signature header' });
      }

      let event;
      try {
        // Access the raw body — requires fastify-raw-body plugin or custom content type parser.
        // If using @fastify/raw-body, the raw buffer is available at request.rawBody.
        // If you registered a custom content type parser, request.body is already a Buffer.
        const rawBody = (request as any).rawBody ?? request.body;
        const bodyBuffer = Buffer.isBuffer(rawBody)
          ? rawBody
          : Buffer.from(typeof rawBody === 'string' ? rawBody : JSON.stringify(rawBody));

        event = constructWebhookEvent(bodyBuffer, signature);
      } catch (err: any) {
        request.log.error(\`Webhook signature verification failed: \${err.message}\`);
        return reply.status(400).send({ error: \`Webhook Error: \${err.message}\` });
      }

      try {
        await handleWebhookEvent(event);
      } catch (err: any) {
        request.log.error(\`Webhook handler error: \${err.message}\`);
        return reply.status(500).send({ error: 'Webhook handler failed' });
      }

      return { received: true };
    },
  );
}
`;

// ===========================================================================
// Installer
// ===========================================================================

export const stripeBillingInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  const billingDir = path.join(apiDir, 'src', 'billing');
  await ensureDir(billingDir);

  // -----------------------------------------------------------------------
  // Environment variables
  // -----------------------------------------------------------------------
  envEntries.push(
    {
      key: 'STRIPE_SECRET_KEY',
      value: '',
      category: 'Stripe Billing',
      comment: 'Get from https://dashboard.stripe.com/apikeys',
    },
    {
      key: 'STRIPE_WEBHOOK_SECRET',
      value: '',
      category: 'Stripe Billing',
      comment: 'Get from Stripe webhook endpoint settings (whsec_...)',
    },
    {
      key: 'STRIPE_PRICE_FREE',
      value: '',
      category: 'Stripe Billing',
      comment: 'Stripe Price ID for the Free plan',
    },
    {
      key: 'STRIPE_PRICE_PRO',
      value: '',
      category: 'Stripe Billing',
      comment: 'Stripe Price ID for the Pro plan',
    },
    {
      key: 'STRIPE_PRICE_ENTERPRISE',
      value: '',
      category: 'Stripe Billing',
      comment: 'Stripe Price ID for the Enterprise plan',
    },
  );

  // -----------------------------------------------------------------------
  // Plans configuration (shared across all backends)
  // -----------------------------------------------------------------------
  await writeFile(path.join(billingDir, 'plans.config.ts'), PLANS_CONFIG);

  // -----------------------------------------------------------------------
  // Backend-specific files
  // -----------------------------------------------------------------------
  if (config.backend === 'nestjs') {
    await writeFile(path.join(billingDir, 'billing.module.ts'), NESTJS_BILLING_MODULE);
    await writeFile(path.join(billingDir, 'billing.service.ts'), NESTJS_BILLING_SERVICE);
    await writeFile(path.join(billingDir, 'billing.controller.ts'), NESTJS_BILLING_CONTROLLER);
  } else if (config.backend === 'express') {
    await writeFile(path.join(billingDir, 'billing.service.ts'), EXPRESS_BILLING_SERVICE);
    await writeFile(path.join(billingDir, 'billing.routes.ts'), EXPRESS_BILLING_ROUTES);
  } else {
    // Fastify
    await writeFile(path.join(billingDir, 'billing.service.ts'), FASTIFY_BILLING_SERVICE);
    await writeFile(path.join(billingDir, 'billing.routes.ts'), FASTIFY_BILLING_ROUTES);
  }

  // -----------------------------------------------------------------------
  // Dependencies
  // -----------------------------------------------------------------------
  dependencies['stripe'] = deps.stripe;
};
