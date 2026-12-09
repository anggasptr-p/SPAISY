'use client';

import { Moon, Sun } from 'lucide-react';
import { useLanguage, type Lang } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';

const LANGS: Lang[] = ['id', 'en'];

export function LanguageToggle() {
  const { lang, setLang, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t('lang.switch')}
      className="flex items-center rounded-lg border border-line bg-raised p-0.5"
    >
      {LANGS.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => setLang(option)}
          aria-pressed={lang === option}
          className={cn(
            'min-h-9 min-w-9 rounded-md px-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
            lang === option
              ? 'bg-brand-solid text-white dark:text-[#052e16]'
              : 'text-ink-muted hover:text-ink',
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const dark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? t('theme.toLight') : t('theme.toDark')}
      title={dark ? t('theme.toLight') : t('theme.toDark')}
      className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-raised text-ink-soft transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      {dark ? (
        <Sun aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.9} />
      ) : (
        <Moon aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.9} />
      )}
    </button>
  );
}
