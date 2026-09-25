import { NavLink } from 'react-router';
import { Settings, UserRound } from 'lucide-react';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { getHomeCopy } from '@/shared/i18n/home';
import { getProfileCopy } from '@/shared/i18n/profile';
export function ProfileTabs() {
  const { language } = useAppLanguage();
  return (
    <nav
      aria-label={getHomeCopy(language).profile}
      className="mb-5 grid grid-cols-2 gap-1 rounded-2xl bg-muted/60 p-1"
    >
      {[
        { to: '/app/account', label: getHomeCopy(language).profile, Icon: UserRound },
        { to: '/app/settings', label: getProfileCopy(language).settings, Icon: Settings },
      ].map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) =>
            `flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 text-sm font-semibold ${isActive ? 'bg-background text-brand shadow-sm' : 'text-muted-foreground hover:text-brand'}`
          }
        >
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
