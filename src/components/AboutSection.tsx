import { ABOUT_PILLARS } from '../data/siteContent';
import { useReveal } from '../hooks/useMotion';
import type { TranslationPack } from '../utils/i18n';

function PillarRow({
  pillar,
  localized,
  corePillarLabel,
  reverse,
}: {
  pillar: (typeof ABOUT_PILLARS)[number];
  localized?: TranslationPack['about']['pillars'][number];
  corePillarLabel: string;
  reverse: boolean;
}) {
  const rowReveal = useReveal<HTMLElement>(0.12);

  return (
    <article
      ref={rowReveal.ref}
      className={`grid grid-cols-1 items-stretch gap-8 border-t border-[#F1F4F7]/10 py-12 lg:grid-cols-12 lg:gap-12 lg:py-16 reveal-item ${
        rowReveal.isVisible ? 'is-visible' : ''
      }`}
    >
      <div
        className={`flex flex-col justify-center lg:col-span-5 ${
          reverse ? 'lg:order-2' : 'lg:order-1'
        }`}
      >
        <p className="mb-3 font-mono text-xs tracking-[0.12em] text-[#E8561A] tabular-nums">
          {pillar.number}. {corePillarLabel}
        </p>
        <h3 className="font-display text-3xl font-bold tracking-[0.02em] text-[#F1F4F7] sm:text-4xl">
          {localized?.title ?? pillar.title}
        </h3>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-[#CFD6DF]">
          {localized?.description ?? pillar.description}
        </p>
        <p className="mt-5 font-mono text-xs text-[#6C7784]">
          {localized?.captionNote ?? pillar.captionNote}
        </p>
      </div>

      <div className={`lg:col-span-7 ${reverse ? 'lg:order-1' : 'lg:order-2'}`}>
        <figure className="flex h-full flex-col overflow-hidden border border-[#F1F4F7]/10 bg-[#161A20]">
          <div className="aspect-[16/9] w-full flex-1 overflow-hidden lg:min-h-[300px]">
            <img
              src={pillar.imageSrc}
              alt={localized?.imageLabel ?? pillar.imageAlt}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.03]"
            />
          </div>
          <figcaption className="shrink-0 border-t border-[#F1F4F7]/8 px-4 py-2.5 text-xs text-[#9AA5B1]">
            {localized?.imageLabel ?? pillar.imageLabel}
          </figcaption>
        </figure>
      </div>
    </article>
  );
}

export function AboutSection({ t }: { t: TranslationPack['about'] }) {
  const introReveal = useReveal<HTMLDivElement>();

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-t border-[#F1F4F7]/8 bg-[#0B0D10] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div
          ref={introReveal.ref}
          className={`mb-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end reveal-item ${
            introReveal.isVisible ? 'is-visible' : ''
          }`}
        >
          <div className="lg:col-span-7">
            <p className="mb-2 font-mono text-xs tracking-[0.12em] text-[#E8561A] uppercase">
              {t.kicker}
            </p>
            <h2
              id="about-heading"
              className="font-display text-4xl font-bold tracking-[0.02em] text-[#F1F4F7] sm:text-5xl text-balance"
            >
              {t.title}
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-[#9AA5B1]">{t.description}</p>
          </div>
        </div>

        <div>
          {ABOUT_PILLARS.map((pillar, index) => (
            <PillarRow
              key={pillar.number}
              pillar={pillar}
              localized={t.pillars[index]}
              corePillarLabel={t.corePillar}
              reverse={index % 2 === 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
