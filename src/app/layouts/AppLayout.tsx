import { RecentTopicTracker } from '@/features/home/RecentTopicTracker';
import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { House, LibraryBig, Dumbbell, UserRound } from 'lucide-react';
import { getHomeCopy } from '@/shared/i18n/home';
import { activeSection } from '@/features/home/navigation';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { AccountMenu } from '@/features/account/AccountMenu';
import { SiteFooter } from '@/features/legal/SiteFooter';

export function AppLayout() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);
  const { t, language } = useAppLanguage();
  const copy = getHomeCopy(language);
  const section = activeSection(location.pathname);
  const items = [
    { id: 'home', to: '/app', label: copy.home, icon: House },
    { id: 'library', to: '/app/library', label: copy.library, icon: LibraryBig },
    { id: 'practice', to: '/app/practice', label: copy.practice, icon: Dumbbell },
    { id: 'profile', to: '/app/account', label: copy.profile, icon: UserRound },
  ];
  const isStudyScreen =
    location.pathname.endsWith('/cards') ||
    location.pathname.endsWith('/test') ||
    location.pathname === '/app/review';
  const showMobileNavigation = !isStudyScreen;

  return (
    <div
      className={`flex min-h-dvh flex-col bg-background ${showMobileNavigation ? 'pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0' : ''}`}
    >
      <RecentTopicTracker />
      <header className="fixed inset-x-0 top-0 z-50 border-b bg-background/95 pt-[env(safe-area-inset-top)] shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div
          className={`mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6 ${isStudyScreen ? 'h-12' : 'h-14'}`}
        >
          <Link to="/app" className="flex shrink-0 items-center" aria-label="MovaNua">
            <img
              src="/vocab_logo.png"
              alt="MovaNua"
              className={`${isStudyScreen ? 'h-7' : 'h-8'} w-auto sm:h-9`}
            />
          </Link>

          {!isStudyScreen && (
            <div className="ml-auto flex min-w-0 items-center gap-1 sm:gap-2">
              <nav aria-label={copy.navigation} className="hidden items-center gap-1 md:flex">
                {items.map((item) => (
                  <Link
                    key={item.id}
                    to={item.to}
                    aria-current={section === item.id ? 'page' : undefined}
                    className={`rounded-xl px-3 py-2 text-sm font-semibold ${section === item.id ? 'bg-brand/10 text-brand' : 'text-muted-foreground hover:bg-muted'}`}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <Link
                to="/app/quick-add"
                aria-label={t.vocabulary.quickAdd}
                className="inline-flex min-h-10 items-center justify-center rounded-lg bg-brand px-3 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90"
              >
                <span className="lg:hidden">+</span>
                <span className="hidden lg:inline">+ {t.vocabulary.quickAdd}</span>
              </Link>
              <AccountMenu />
            </div>
          )}

          {isStudyScreen && <AccountMenu />}
        </div>
      </header>

      <div
        aria-hidden="true"
        className={
          isStudyScreen
            ? 'h-[calc(3rem+env(safe-area-inset-top))] shrink-0 sm:h-16'
            : 'h-[calc(3.5rem+env(safe-area-inset-top))] shrink-0 sm:h-16'
        }
      />

      <div key={location.pathname} className="vocab-page-enter flex min-h-0 flex-1 flex-col">
        <Outlet />
      </div>

      {!isStudyScreen && <SiteFooter />}
      {showMobileNavigation && (
        <nav
          aria-label={copy.navigation}
          className="fixed inset-x-0 bottom-0 z-50 border-t border-brand/10 bg-background/95 px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_24px_rgba(13,59,118,0.05)] backdrop-blur md:hidden"
        >
          <div className="mx-auto grid min-h-16 max-w-lg grid-cols-4 gap-1 py-1">
            {items.map(({ id, to, label, icon: Icon }) => (
              <Link
                key={id}
                to={to}
                aria-current={section === id ? 'page' : undefined}
                className={`flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-center text-[11px] font-semibold leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-brand ${section === id ? 'text-brand' : 'text-muted-foreground hover:text-brand'}`}
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-xl ${section === id ? 'bg-brand/10' : 'bg-transparent'}`}
                >
                  <Icon
                    className="size-5"
                    strokeWidth={section === id ? 2.4 : 1.8}
                    aria-hidden="true"
                  />
                </span>
                <span className="w-full break-words">{label}</span>
              </Link>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
