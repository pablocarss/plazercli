import { InstallerFn } from '../../types/installer.js';

export const googleMapsInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  dependencies['@googlemaps/google-maps-services-js'] = '^3.4.0';

  envEntries.push(
    '# Google Maps',
    'GOOGLE_MAPS_API_KEY=your-google-maps-api-key',
    ''
  );

  const isNest = config.backend === 'nestjs';

  if (isNest) {
    const serviceContent = `import { Injectable } from '@nestjs/common';
import { Client, GeocodeResult, PlaceDetailsResult } from '@googlemaps/google-maps-services-js';

@Injectable()
export class GoogleMapsService {
  private client: Client;

  constructor() {
    this.client = new Client({});
  }

  async geocode(address: string): Promise<GeocodeResult[]> {
    const response = await this.client.geocode({
      params: {
        address,
        key: process.env.GOOGLE_MAPS_API_KEY!,
      },
    });
    return response.data.results;
  }

  async reverseGeocode(lat: number, lng: number): Promise<GeocodeResult[]> {
    const response = await this.client.reverseGeocode({
      params: {
        latlng: { lat, lng },
        key: process.env.GOOGLE_MAPS_API_KEY!,
      },
    });
    return response.data.results;
  }

  async placeDetails(placeId: string) {
    const response = await this.client.placeDetails({
      params: {
        place_id: placeId,
        key: process.env.GOOGLE_MAPS_API_KEY!,
      },
    });
    return response.data.result;
  }

  async placesNearby(lat: number, lng: number, radius: number = 1000) {
    const response = await this.client.placesNearby({
      params: {
        location: { lat, lng },
        radius,
        key: process.env.GOOGLE_MAPS_API_KEY!,
      },
    });
    return response.data.results;
  }

  async directions(origin: string, destination: string) {
    const response = await this.client.directions({
      params: {
        origin,
        destination,
        key: process.env.GOOGLE_MAPS_API_KEY!,
      },
    });
    return response.data.routes;
  }

  async distanceMatrix(origins: string[], destinations: string[]) {
    const response = await this.client.distancematrix({
      params: {
        origins,
        destinations,
        key: process.env.GOOGLE_MAPS_API_KEY!,
      },
    });
    return response.data;
  }
}
`;

    const moduleContent = `import { Module } from '@nestjs/common';
import { GoogleMapsService } from './google-maps.service';

@Module({
  providers: [GoogleMapsService],
  exports: [GoogleMapsService],
})
export class GoogleMapsModule {}
`;

    await opts.writeFile(`${apiDir}/src/integrations/google-maps.service.ts`, serviceContent);
    await opts.writeFile(`${apiDir}/src/integrations/google-maps.module.ts`, moduleContent);
  } else {
    const serviceContent = `import { Client } from '@googlemaps/google-maps-services-js';

const client = new Client({});

export async function geocode(address: string) {
  const response = await client.geocode({
    params: {
      address,
      key: process.env.GOOGLE_MAPS_API_KEY!,
    },
  });
  return response.data.results;
}

export async function reverseGeocode(lat: number, lng: number) {
  const response = await client.reverseGeocode({
    params: {
      latlng: { lat, lng },
      key: process.env.GOOGLE_MAPS_API_KEY!,
    },
  });
  return response.data.results;
}

export async function placeDetails(placeId: string) {
  const response = await client.placeDetails({
    params: {
      place_id: placeId,
      key: process.env.GOOGLE_MAPS_API_KEY!,
    },
  });
  return response.data.result;
}

export async function placesNearby(lat: number, lng: number, radius: number = 1000) {
  const response = await client.placesNearby({
    params: {
      location: { lat, lng },
      radius,
      key: process.env.GOOGLE_MAPS_API_KEY!,
    },
  });
  return response.data.results;
}

export async function getDirections(origin: string, destination: string) {
  const response = await client.directions({
    params: {
      origin,
      destination,
      key: process.env.GOOGLE_MAPS_API_KEY!,
    },
  });
  return response.data.routes;
}
`;

    await opts.writeFile(`${apiDir}/src/integrations/google-maps.ts`, serviceContent);
  }
};
