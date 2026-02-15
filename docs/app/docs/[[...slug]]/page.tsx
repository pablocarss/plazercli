import { docs } from '@/content/docs';
import { DocNavigation } from '@/components/doc-navigation';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ slug?: string[] }>;
}

export function generateStaticParams() {
  return [
    { slug: undefined },
    ...docs.filter(d => d.slug).map((doc) => ({
      slug: doc.slug.split('/'),
    })),
  ];
}

export default async function DocPage({ params }: Props) {
  const { slug } = await params;
  const slugStr = slug ? slug.join('/') : '';
  const doc = docs.find((d) => d.slug === slugStr);

  if (!doc) notFound();

  return (
    <article>
      <h1 className="text-3xl md:text-4xl font-bold text-white mb-3 tracking-tight">{doc.title}</h1>
      <p className="text-gray-400 text-lg mb-10 border-b border-white/[0.06] pb-6">{doc.description}</p>

      <div className="space-y-10">
        {doc.sections.map((section, i) => (
          <section key={i}>
            {section.heading && (
              <h2 className="text-xl md:text-2xl font-bold text-white mb-4 mt-2">{section.heading}</h2>
            )}
            <div
              className="prose-custom text-gray-300 leading-relaxed
                [&_p]:mb-4 [&_p]:text-gray-300
                [&_ul]:mb-4 [&_ul]:ml-4 [&_ul]:list-disc [&_ul]:space-y-1.5
                [&_ol]:mb-4 [&_ol]:ml-4 [&_ol]:list-decimal [&_ol]:space-y-1.5
                [&_li]:text-gray-400
                [&_strong]:text-white [&_strong]:font-semibold
                [&_code]:font-mono [&_code]:text-accent [&_code]:bg-bg-code [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-sm
                [&_pre]:bg-bg-code [&_pre]:border [&_pre]:border-white/[0.06] [&_pre]:rounded-xl [&_pre]:p-4 [&_pre]:overflow-x-auto [&_pre]:mb-4 [&_pre]:text-sm [&_pre]:leading-relaxed
                [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-gray-300
                [&_table]:w-full [&_table]:mb-4 [&_table]:text-sm
                [&_th]:text-left [&_th]:text-accent [&_th]:font-semibold [&_th]:px-3 [&_th]:py-2 [&_th]:bg-bg-card [&_th]:border-b-2 [&_th]:border-white/[0.06]
                [&_td]:px-3 [&_td]:py-2 [&_td]:border-b [&_td]:border-white/[0.04] [&_td]:text-gray-400
                [&_td_code]:text-accent [&_td_code]:bg-bg-code [&_td_code]:px-1.5 [&_td_code]:py-0.5 [&_td_code]:rounded [&_td_code]:text-xs
                [&_a]:text-accent [&_a]:hover:text-white [&_a]:underline [&_a]:underline-offset-2
                [&_blockquote]:border-l-2 [&_blockquote]:border-accent [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-gray-400 [&_blockquote]:mb-4
                [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-white [&_h3]:mt-6 [&_h3]:mb-2
                [&_h4]:text-base [&_h4]:font-semibold [&_h4]:text-white [&_h4]:mt-4 [&_h4]:mb-2
                [&_hr]:border-white/[0.06] [&_hr]:my-6
              "
              dangerouslySetInnerHTML={{ __html: section.content }}
            />
          </section>
        ))}
      </div>

      <DocNavigation slug={slugStr} />
    </article>
  );
}
