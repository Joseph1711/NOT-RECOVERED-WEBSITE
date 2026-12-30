import { NAV_ITEMS, SITE_CONFIG } from '../data/siteContent';

export function Footer({ siteTitle }: { siteTitle: string }) {
  return (
    <footer className="border-t border-[#F1F4F7]/10 bg-[#080A0C] py-12">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <a
              href="#home"
              className="inline-flex items-center gap-3 font-display text-2xl font-bold tracking-[0.06em] text-[#F1F4F7]"
            >
              {SITE_CONFIG.logoAsset && (
                <img
                  src={SITE_CONFIG.logoAsset}
                  alt="NOT RECOVERED logo"
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 border border-[#F1F4F7]/16 object-cover object-top"
                />
              )}
              <span>{siteTitle}</span>
            </a>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-[#6C7784]">
              Preview website built strictly around owner-provided gameplay footage and screenshots.
              Not officially authorized until approved by the development team.
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-6">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="text-xs font-medium tracking-[0.04em] text-[#9AA5B1] transition-colors hover:text-[#F1F4F7]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[#F1F4F7]/8 pt-6 text-xs text-[#6C7784] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {siteTitle}. All placeholder copy editable.</p>
          <p>Cloudflare Pages ready · Owner-provided assets only</p>
        </div>
      </div>
    </footer>
  );
}
