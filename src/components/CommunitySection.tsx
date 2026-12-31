import { ArrowUpRight, MessageSquare, ShieldAlert } from 'lucide-react';
import { SITE_CONFIG, SOCIAL_LINKS, type CommunityLink } from '../data/siteContent';
import { isConfiguredExternalUrl } from '../utils/catalog';
import { useReveal } from '../hooks/useMotion';
import type { TranslationPack } from '../utils/i18n';
import { SocialBrandIcon } from './SocialBrandIcon';

interface CommunitySectionProps {
  links: CommunityLink[];
  approvalNotice: string;
  onPendingLink: (link: CommunityLink) => void;
  t: TranslationPack['community'];
}

export function CommunitySection({
  links,
  approvalNotice,
  onPendingLink,
  t,
}: CommunitySectionProps) {
  const reveal = useReveal<HTMLDivElement>(0.12);

  return (
    <section
      id="community"
      aria-labelledby="community-heading"
      className="border-t border-[#F1F4F7]/8 bg-[#0E1115] py-20 sm:py-28"
    >
      <div
        ref={reveal.ref}
        className={`mx-auto max-w-[1320px] px-5 sm:px-8 reveal-item ${
          reveal.isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="mb-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="mb-2 font-mono text-xs tracking-[0.12em] text-[#E8561A] uppercase">
              {t.kicker}
            </p>
            <h2
              id="community-heading"
              className="font-display text-4xl font-bold tracking-[0.02em] text-[#F1F4F7] sm:text-5xl text-balance"
            >
              {t.title}
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm leading-relaxed text-[#9AA5B1] sm:text-base">{t.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {links.map((link) => {
            const verifiedUrl = isConfiguredExternalUrl(link.url) ? link.url : null;
            return (
              <div
                key={link.id}
                className="flex flex-col justify-between border border-[#F1F4F7]/12 bg-[#13171D] p-7 sm:p-9 transition-colors duration-200 hover:border-[#F1F4F7]/28"
              >
                <div>
                  <div className="mb-6 flex items-center justify-between gap-4">
                    {link.id === 'roblox' && SITE_CONFIG.logoAsset ? (
                      <img
                        src={SITE_CONFIG.logoAsset}
                        alt="NOT RECOVERED game logo"
                        referrerPolicy="no-referrer"
                        className="h-12 w-12 border border-[#F1F4F7]/18 object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center border border-[#F1F4F7]/14 bg-[#0B0D10] text-[#E8561A]">
                        <MessageSquare className="h-5 w-5" aria-hidden="true" />
                      </div>
                    )}
                    <span className="font-mono text-xs text-[#9AA5B1]">
                      {verifiedUrl ? t.officialLink : t.comingSoon}
                    </span>
                  </div>

                  <h3 className="font-display text-3xl font-bold tracking-[0.02em] text-[#F1F4F7]">
                    {link.id === 'roblox'
                      ? t.robloxTitle
                      : link.id === 'discord'
                        ? t.discordTitle
                        : link.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#9AA5B1]">
                    {link.id === 'roblox'
                      ? t.robloxSubtitle
                      : link.id === 'discord'
                        ? t.discordSubtitle
                        : link.subtitle}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[#CFD6DF]">
                    {link.id === 'roblox'
                      ? t.robloxDesc
                      : link.id === 'discord'
                        ? t.discordDesc
                        : link.description}
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#F1F4F7]/8 pt-5">
                  {verifiedUrl ? (
                    <a
                      href={verifiedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-[44px] items-center justify-center gap-2 px-6 py-2.5 text-xs font-semibold tracking-[0.08em] uppercase transition-colors ${
                        link.id === 'roblox'
                          ? 'bg-[#E8561A] text-[#F1F4F7] hover:bg-[#F2672E]'
                          : 'border border-[#F1F4F7]/24 bg-transparent text-[#F1F4F7] hover:border-[#F1F4F7]/55 hover:bg-[#F1F4F7]/8'
                      }`}
                    >
                      <span>
                        {link.id === 'roblox'
                          ? t.robloxButton
                          : link.id === 'discord'
                            ? t.discordButton
                            : link.buttonLabel}
                      </span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onPendingLink(link)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#F1F4F7]/24 bg-transparent px-6 py-2.5 text-xs font-semibold tracking-[0.08em] text-[#F1F4F7] uppercase transition-colors hover:border-[#F1F4F7]/55 hover:bg-[#F1F4F7]/8 cursor-pointer"
                    >
                      <span>{link.buttonLabel}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}

                  {verifiedUrl ? (
                    <span className="max-w-[260px] truncate font-mono text-[11px] text-[#6C7784]">
                      {verifiedUrl.replace(/^https?:\/\//, '')}
                    </span>
                  ) : (
                    <span className="font-mono text-[11px] text-[#6C7784]">{link.configHint}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Official social channels & Roblox team profiles */}
        <div className="mt-10 border-t border-[#F1F4F7]/8 pt-8">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-2xl font-bold tracking-[0.02em] text-[#F1F4F7]">
              {t.socialsTitle}
            </h3>
            <p className="font-mono text-[11px] tracking-[0.12em] text-[#9AA5B1] uppercase">
              {t.socialsKicker}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {SOCIAL_LINKS.filter((item) => item.group === 'channel').map((social) => (
              <a
                key={social.id}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${social.label} — ${social.handle}`}
                className="group flex flex-col justify-between border border-[#F1F4F7]/12 bg-[#13171D] p-5 transition-colors duration-200 hover:border-[#E8561A]/65 hover:bg-[#171C24]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center border border-[#F1F4F7]/12 bg-[#0B0D10] text-[#F1F4F7] transition-colors group-hover:border-[#E8561A]/50 group-hover:text-[#E8561A]">
                    <SocialBrandIcon id={social.id} className="h-[18px] w-[18px]" />
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 text-[#6C7784] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#E8561A]"
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-5 min-w-0">
                  <p className="font-display text-xl font-bold tracking-[0.02em] text-[#F1F4F7] whitespace-nowrap">
                    {social.label}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-xs text-[#9AA5B1]">
                    {social.handle}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#F1F4F7]/8 pt-3">
                  <span className="text-[11px] font-semibold tracking-[0.08em] text-[#CFD6DF] uppercase whitespace-nowrap group-hover:text-[#E8561A] transition-colors">
                    {t.followLabel}
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.08em] text-[#6C7784] uppercase">
                    {t.officialLink}
                  </span>
                </div>
              </a>
            ))}
          </div>

          <div className="mt-8 mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="font-display text-xl font-bold tracking-[0.02em] text-[#F1F4F7]">
              {t.teamTitle}
            </h4>
            <p className="font-mono text-[11px] tracking-[0.12em] text-[#9AA5B1] uppercase">
              {t.teamKicker}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {SOCIAL_LINKS.filter((item) => item.group === 'team').map((member) => {
              const role = member.id === 'owner-roblox' ? t.founderRole : t.cmRole;
              return (
                <a
                  key={member.id}
                  href={member.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${member.label} (${role}) — Roblox`}
                  className="group flex items-center justify-between gap-4 border border-[#F1F4F7]/12 bg-[#13171D] p-5 transition-colors duration-200 hover:border-[#E8561A]/65 hover:bg-[#171C24]"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#F1F4F7]/12 bg-[#0B0D10] text-[#E8561A] transition-colors group-hover:border-[#E8561A]/55">
                      <SocialBrandIcon id={member.id} className="h-[19px] w-[19px]" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] tracking-[0.12em] text-[#E8561A] uppercase whitespace-nowrap">
                        {role}
                      </p>
                      <p className="truncate font-display text-2xl font-bold tracking-[0.02em] text-[#F1F4F7]">
                        {member.label}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 text-[11px] font-semibold tracking-[0.08em] text-[#CFD6DF] uppercase whitespace-nowrap transition-colors group-hover:text-[#E8561A]">
                    <span>{t.ownerProfileAction}</span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[#6C7784] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#E8561A]"
                      aria-hidden="true"
                    />
                  </div>
                </a>
              );
            })}
          </div>
        </div>

        {/* Clean authorization notice */}
        <div className="mt-8 flex flex-col gap-3 border border-[#F1F4F7]/10 bg-[#111418] p-5 sm:flex-row sm:items-center sm:gap-4">
          <ShieldAlert className="h-5 w-5 shrink-0 text-[#E8561A]" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-[#9AA5B1]">
            <strong className="font-semibold text-[#F1F4F7]">{t.noticePrefix}</strong> {approvalNotice}
          </p>
        </div>
      </div>
    </section>
  );
}
