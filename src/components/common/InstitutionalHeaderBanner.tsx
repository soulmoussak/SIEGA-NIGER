import React from 'react';
import { LucideIcon } from 'lucide-react';

export const INSTITUTIONAL_BUTTON_STYLES = {
  heroPrimary:
    'px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white border border-emerald-300/45 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors shadow-xs disabled:opacity-50',
  heroHighlight:
    'px-3 py-1.5 rounded-lg bg-white hover:bg-[#ECFDF5] text-[#064E3B] dark:bg-emerald-50 dark:hover:bg-white dark:text-[#064E3B] border border-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors shadow-xs disabled:opacity-50',
  heroSecondary:
    'px-3 py-1.5 rounded-lg bg-[#022C22]/75 hover:bg-[#022C22]/95 text-white border border-emerald-200/40 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors disabled:opacity-50',
  heroWarning:
    'px-3 py-1.5 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white border border-amber-300/40 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors shadow-xs disabled:opacity-50',
  heroDanger:
    'px-3 py-1.5 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white border border-rose-300/40 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors shadow-xs disabled:opacity-50',
  surfacePrimary:
    'px-3 py-1.5 rounded-lg bg-[#064E3B] hover:bg-[#047857] dark:bg-[#15803D] dark:hover:bg-[#16A34A] text-white border border-[#064E3B] dark:border-emerald-500 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors shadow-xs disabled:opacity-50',
  surfaceSecondary:
    'px-3 py-1.5 rounded-lg bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#064E3B] dark:bg-emerald-950/70 dark:hover:bg-emerald-900/80 dark:text-emerald-200 border border-[#A7F3D0] dark:border-emerald-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors disabled:opacity-50',
  surfaceOutline:
    'px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors shadow-2xs disabled:opacity-50'
} as const;

export interface InstitutionalHeaderBannerProps {
  icon?: LucideIcon;
  kickerSegments: string[];
  kickerHighlight?: string;
  title: React.ReactNode;
  description: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  headingAs?: 'h1' | 'h2';
}

export const InstitutionalHeaderBanner: React.FC<InstitutionalHeaderBannerProps> = ({
  icon: Icon,
  kickerSegments,
  kickerHighlight,
  title,
  description,
  actions,
  children,
  className = '',
  headingAs = 'h1'
}) => {
  const HeadingTag = headingAs;

  return (
    <div
      className={`bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#047857] dark:from-slate-950 dark:via-[#064E3B]/80 dark:to-slate-900 text-white rounded-2xl border border-[#16A34A]/40 dark:border-emerald-900 p-3.5 sm:p-4 shadow-sm space-y-2.5 ${className}`}
    >
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-emerald-100 uppercase tracking-wider">
            {Icon && <Icon className="w-3.5 h-3.5 text-emerald-300 shrink-0" />}
            {kickerSegments.map((segment, index) => (
              <span key={`${segment}-${index}`} className="inline-flex items-center gap-2 whitespace-nowrap">
                {index > 0 && <span className="text-emerald-300/70" aria-hidden="true">·</span>}
                <span>{segment}</span>
              </span>
            ))}
            {kickerHighlight && (
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                <span className="text-emerald-300/70" aria-hidden="true">·</span>
                <span className="text-white font-bold">{kickerHighlight}</span>
              </span>
            )}
          </div>

          <HeadingTag
            className="text-lg sm:text-xl font-black tracking-tight text-white leading-tight"
            style={{ textWrap: 'balance' }}
          >
            {title}
          </HeadingTag>

          <p className="text-xs text-emerald-50/95 max-w-4xl leading-snug">
            {description}
          </p>
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {actions}
          </div>
        )}
      </div>

      {children && (
        <div className="pt-2.5 border-t border-white/15">
          {children}
        </div>
      )}
    </div>
  );
};

export interface InstitutionalTrackingHeaderProps {
  icon?: LucideIcon;
  kickerSegments: string[];
  kickerHighlight?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  variant?: 'banner' | 'subtle';
  className?: string;
  headingAs?: 'h2' | 'h3';
}

export const InstitutionalTrackingHeader: React.FC<InstitutionalTrackingHeaderProps> = ({
  icon: Icon,
  kickerSegments,
  kickerHighlight,
  title,
  description,
  actions,
  variant = 'banner',
  className = '',
  headingAs = 'h3'
}) => {
  const HeadingTag = headingAs;

  if (variant === 'subtle') {
    return (
      <div
        className={`bg-[#F0FDF4] dark:bg-slate-900/90 border border-[#BBF7D0] dark:border-emerald-800/60 rounded-xl px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 ${className}`}
      >
        <div className="space-y-0.5 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-[#065F46] dark:text-emerald-300 uppercase tracking-wider">
            {Icon && <Icon className="w-3.5 h-3.5 text-[#15803D] dark:text-emerald-400 shrink-0" />}
            {kickerSegments.map((segment, index) => (
              <React.Fragment key={`${segment}-${index}`}>
                {index > 0 && <span className="text-emerald-600/50 dark:text-emerald-400/50" aria-hidden="true">·</span>}
                <span>{segment}</span>
              </React.Fragment>
            ))}
            {kickerHighlight && (
              <>
                <span className="text-emerald-600/50 dark:text-emerald-400/50" aria-hidden="true">·</span>
                <span className="text-[#064E3B] dark:text-white">{kickerHighlight}</span>
              </>
            )}
          </div>
          <HeadingTag className="text-sm sm:text-base font-black tracking-tight text-slate-900 dark:text-white leading-snug">
            {title}
          </HeadingTag>
          {description && (
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-snug max-w-4xl">
              {description}
            </p>
          )}
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {actions}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`bg-gradient-to-r from-[#064E3B] via-[#065F46] to-[#047857] dark:from-slate-950 dark:via-[#064E3B]/80 dark:to-slate-900 text-white rounded-xl border border-[#16A34A]/35 dark:border-emerald-900 px-4 py-3 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 ${className}`}
    >
      <div className="space-y-0.5 min-w-0">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-emerald-200 uppercase tracking-wider">
          {Icon && <Icon className="w-3.5 h-3.5 text-emerald-300 shrink-0" />}
          {kickerSegments.map((segment, index) => (
            <React.Fragment key={`${segment}-${index}`}>
              {index > 0 && <span className="text-emerald-300/60" aria-hidden="true">·</span>}
              <span>{segment}</span>
            </React.Fragment>
          ))}
          {kickerHighlight && (
            <>
              <span className="text-emerald-300/60" aria-hidden="true">·</span>
              <span className="text-white/95">{kickerHighlight}</span>
            </>
          )}
        </div>
        <HeadingTag className="text-sm sm:text-base font-black tracking-tight text-white leading-snug">
          {title}
        </HeadingTag>
        {description && (
          <p className="text-xs text-emerald-50/95 leading-snug max-w-4xl">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
};
