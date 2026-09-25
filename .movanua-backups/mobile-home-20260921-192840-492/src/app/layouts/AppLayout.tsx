import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { ArrowLeft, House } from 'lucide-react';

import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { AccountMenu } from '@/features/account/AccountMenu';
import { SiteFooter } from '@/features/legal/SiteFooter';

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useAppLanguage();
  const isStudyScreen = location.pathname.endsWith('/cards') || location.pathname.endsWith('/test') || location.pathname === '/app/review';
  const showMobileNavigation = !isStudyScreen && location.pathname !== '/app';

  return (
    <div className={`flex min-h-dvh flex-col bg-background ${showMobileNavigation ? 'pb-14 sm:pb-0' : ''}`}>
      <header className="fixed inset-x-0 top-0 z-50 border-b bg-background/95 pt-[env(safe-area-inset-top)] shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className={`mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6 ${isStudyScreen ? 'h-12' : 'h-14'}`}>
          <Link to="/app" className="flex shrink-0 items-center" aria-label="Vocab">
            <img src="/vocab_logo.png" alt="Vocab" className={`${isStudyScreen ? 'h-7' : 'h-8'} w-auto sm:h-9`} />
          </Link>

          {!isStudyScreen && (
            <div className="ml-auto flex min-w-0 items-center gap-1 sm:gap-2">
              <Link
                to="/app/dictionary"
                className="hidden min-h-10 items-center rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:inline-flex"
              >
                {t.vocabulary.dictionaries}
              </Link>
              <Link
                to="/app/quick-add"
                aria-label={t.vocabulary.quickAdd}
                className="inline-flex min-h-10 items-center justify-center rounded-lg bg-brand px-3 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90"
              >
                <span className="sm:hidden">+</span>
                <span className="hidden sm:inline">+ {t.vocabulary.quickAdd}</span>
              </Link>
              <AccountMenu />
            </div>
          )}

          {isStudyScreen && <AccountMenu />}
        </div>
      </header>

      <div
        aria-hidden="true"
        className={isStudyScreen
          ? 'h-[calc(3rem+env(safe-area-inset-top))] shrink-0 sm:h-16'
          : 'h-[calc(3.5rem+env(safe-area-inset-top))] shrink-0 sm:h-16'}
      />

      <div key={location.pathname} className="vocab-page-enter flex min-h-0 flex-1 flex-col">
        <Outlet />
      </div>

      {!isStudyScreen && <SiteFooter />}
      {showMobileNavigation && (
        <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-border/70 bg-background/95 px-4 pb-[max(0.375rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur sm:hidden">
          <div className="mx-auto grid max-w-md grid-cols-2 gap-1">
            <button
              type="button"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:scale-[0.98]"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {t.common.back}
            </button>
            <Link
              to="/app"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:scale-[0.98]"
            >
              <House className="size-4" aria-hidden="true" />
              Vocab
            </Link>
          </div>
        </nav>
      )}
    </div>
  );
}
