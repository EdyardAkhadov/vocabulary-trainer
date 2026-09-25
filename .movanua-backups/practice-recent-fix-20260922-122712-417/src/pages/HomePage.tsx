import { RecentTopics } from '@/features/home/RecentTopics';
import { getQuickCopy } from '@/shared/i18n/quick-session';
import { MissionsCard } from '@/features/missions/MissionsCard';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Check, Coins, Leaf, PawPrint, Plus, Target, Trees } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { getDailyReviewOverview, type DailyReviewOverview } from '@/entities/srs/api';
import { getLanguages, type Language } from '@/entities/language/api';
import { getPairLanguageName } from '@/entities/language-pair/display';
import { getZoo, type Zoo } from '@/entities/zoo/api';
import { stageIndex, stages } from '@/features/knowledge-tree/model';
import { getTodayReviewed, readGoal } from '@/features/home/daily-goal';
import { getHomeCopy } from '@/shared/i18n/home';
import { getTreeCopy } from '@/shared/i18n/knowledge-tree';
import { getZooCopy } from '@/shared/i18n/zoo';
import { getRewardsCopy } from '@/shared/i18n/rewards';

export function HomePage() {
  const { user } = useAuth();
  return user ? <HomeContent key={user.id} userId={user.id} /> : null;
}
function HomeContent({ userId }: { userId: string }) {
  const { language, t } = useAppLanguage(),
    copy = getHomeCopy(language),
    treeCopy = getTreeCopy(language),
    zooCopy = getZooCopy(language);
  const [data, setData] = useState<{
    review: DailyReviewOverview | null;
    languages: Language[];
    zoo: Zoo | null;
    completed: number | null;
  } | null>(null);
  const [failed, setFailed] = useState(false),
    [revision, setRevision] = useState(0);
  const [goal, setGoal] = useState(() => readGoal(userId));
  useEffect(() => {
    let live = true,
      busy = false,
      day = new Date().toDateString();
    async function refresh() {
      if (busy) return;
      busy = true;
      const results = await Promise.allSettled([
        getDailyReviewOverview(),
        getLanguages(),
        getZoo(),
        getTodayReviewed(userId),
      ]);
      if (live) {
        setData({
          review: results[0].status === 'fulfilled' ? results[0].value : null,
          languages: results[1].status === 'fulfilled' ? results[1].value : [],
          zoo: results[2].status === 'fulfilled' ? results[2].value : null,
          completed: results[3].status === 'fulfilled' ? results[3].value : null,
        });
        setFailed(results.some((r) => r.status === 'rejected'));
      }
      busy = false;
    }
    const visible = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    void refresh();
    document.addEventListener('visibilitychange', visible);
    window.addEventListener('focus', visible);
    const timer = window.setInterval(() => {
      const next = new Date().toDateString();
      if (next !== day && document.visibilityState === 'visible') {
        day = next;
        void refresh();
      }
    }, 60000);
    return () => {
      live = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', visible);
      window.removeEventListener('focus', visible);
    };
  }, [userId, revision]);
  const done = data?.completed ?? 0,
    percent = Math.min(100, (done / goal) * 100);
  const count = data?.review?.totalToday;
  const action =
    'flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-brand px-4 text-sm font-bold text-brand-foreground transition-colors hover:bg-brand/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';
  return (
    <main
      className="mx-auto w-full max-w-5xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-8"
      dir={language === 'ar' ? 'rtl' : undefined}
    >
      <header className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wide text-brand">MovaNua</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">{copy.title}</h1>
        </div>
        <Link
          to="/app/rewards"
          aria-label={getRewardsCopy(language).points}
          className="flex min-h-11 items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/10 px-4 font-bold"
        >
          <Coins className="size-5 text-amber-600" />
          {data?.zoo?.balance ?? '—'}
        </Link>
      </header>
      <Link
        to="/app/quick-session/test"
        className="flex min-h-14 items-center justify-center rounded-2xl bg-brand px-4 py-3 text-center font-bold text-brand-foreground"
      >
        {getQuickCopy(language).title} →
      </Link>
      <RecentTopics userId={userId} />
      {failed && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-xl border border-destructive/30 p-3 text-sm"
        >
          <span>{t.errors.loadData}</span>
          <Button variant="ghost" onClick={() => setRevision((v) => v + 1)}>
            {t.test.tryAgain}
          </Button>
        </div>
      )}
      <section className="overflow-hidden rounded-3xl border border-brand/15 bg-gradient-to-br from-brand/10 via-card to-emerald-500/5 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-brand">{t.review.todayTitle}</p>
            <p className="mt-2 text-4xl font-bold tabular-nums">{count ?? '—'}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {count === 0 ? t.review.noReviews : t.review.reviewsReady}
            </p>
          </div>
          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-background/75 text-brand">
            <Target className="size-9" strokeWidth={1.7} />
          </div>
        </div>
        <Link
          to={count && count > 0 ? '/app/review' : '/app/practice'}
          className={`mt-5 ${action}`}
        >
          {count && count > 0 ? t.review.startReview : copy.practice}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </section>
      <div className="grid gap-5 sm:grid-cols-2">
        <section className="rounded-3xl border border-border/60 bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-bold">{copy.goal}</h2>
            <span className="text-lg font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
              {data?.completed == null ? '—' : done} / {goal}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label={copy.goal}
            aria-valuemin={0}
            aria-valuemax={goal}
            aria-valuenow={data?.completed == null ? undefined : Math.min(done, goal)}
            className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-emerald-500 transition-[width] motion-reduce:transition-none"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p
            aria-live="polite"
            className={`mt-3 text-sm leading-5 ${done >= goal ? 'font-semibold text-emerald-700 dark:text-emerald-300' : 'text-muted-foreground'}`}
          >
            {done >= goal ? (
              <>
                <Check className="mr-1 inline size-4" />
                {copy.goalDone}
              </>
            ) : (
              copy.goalHint
            )}
          </p>
          <div role="group" aria-label={copy.goal} className="mt-4 grid grid-cols-3 gap-2">
            {[5, 10, 20].map((value) => (
              <button
                key={value}
                aria-pressed={goal === value}
                onClick={() => {
                  setGoal(value);
                  try {
                    localStorage.setItem(`movanua:daily-goal:${userId}`, String(value));
                  } catch {
                    /* Private mode still allows the session goal. */
                  }
                }}
                className={`min-h-11 rounded-xl border text-sm font-semibold focus-visible:outline-2 focus-visible:outline-brand ${goal === value ? 'border-brand/40 bg-brand/10 text-brand' : 'border-border/60 hover:bg-muted'}`}
              >
                {value}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-4 text-muted-foreground">{copy.goalDevice}</p>
        </section>
        <section className="rounded-3xl border border-emerald-600/15 bg-emerald-500/5 p-5">
          <Link
            to="/app/zoo"
            className="flex min-h-11 items-center justify-between gap-2 font-bold"
          >
            <span className="flex items-center gap-2">
              <PawPrint className="size-5 text-emerald-600" />
              {zooCopy.title}
            </span>
            <ArrowRight className="size-4" />
          </Link>
          {!data ? (
            <p className="mt-3 text-sm text-muted-foreground">{t.common.loading}</p>
          ) : data.zoo ? (
            <>
              {data.zoo.pets.length === 0 ? (
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{zooCopy.empty}</p>
              ) : (
                <ul className="mt-2 divide-y divide-emerald-600/10">
                  {[...data.zoo.pets]
                    .sort((a, b) => Number(a.status === 'happy') - Number(b.status === 'happy'))
                    .map((pet) => (
                      <li key={pet.id}>
                        <Link
                          to={`/app/zoo/${pet.id}`}
                          className="flex min-h-12 items-center justify-between gap-3 py-2 text-sm"
                        >
                          <span className="min-w-0 truncate font-medium">{pet.name}</span>
                          <span
                            className={`shrink-0 text-xs ${pet.status === 'happy' ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}`}
                          >
                            {zooCopy[pet.status]}
                          </span>
                        </Link>
                      </li>
                    ))}
                </ul>
              )}
            </>
          ) : (
            <p className="mt-3 text-sm">{t.errors.loadData}</p>
          )}
        </section>
      </div>
      <section>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-bold">
            <Trees className="size-5 text-emerald-600" />
            {treeCopy.title}
          </h2>
          <Link to="/app/tree" className="flex min-h-11 items-center px-2 text-sm text-brand">
            {treeCopy.reset} →
          </Link>
        </div>
        {!data ? (
          <p>{t.common.loading}</p>
        ) : !data.review ? (
          <p className="text-sm text-muted-foreground">{t.errors.loadData}</p>
        ) : data.review.languages.length === 0 ? (
          <Link
            to="/app/library"
            className="block rounded-2xl border border-dashed p-5 text-sm text-muted-foreground"
          >
            {treeCopy.empty} →
          </Link>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {data.review.languages.map((item) => {
              const stage = stageIndex(item.leafCount),
                next = stages[stage + 1];
              return (
                <Link
                  key={item.learningKey}
                  to={`/app/tree?language=${encodeURIComponent(item.learningKey)}`}
                  className="rounded-2xl border border-emerald-500/15 bg-card p-4 transition-colors hover:bg-emerald-500/5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold">
                      {getPairLanguageName(
                        item.representativePair,
                        'source',
                        data.languages,
                        language,
                        t.languagePairs.language1,
                      )}
                    </span>
                    <Leaf className="size-5 text-emerald-600" />
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {treeCopy.stages[stage]} · {item.leafCount} {treeCopy.words}
                  </p>
                  {next && (
                    <>
                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full bg-emerald-500"
                          style={{ width: `${(item.leafCount / next) * 100}%` }}
                        />
                      </div>
                      <p className="mt-1 text-end text-[11px] text-muted-foreground">
                        {item.leafCount} / {next}
                      </p>
                    </>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </section>
      <Link
        to="/app/quick-add"
        className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-brand/20 text-sm font-semibold text-brand hover:bg-brand/5"
      >
        <Plus className="size-4" />
        {t.vocabulary.quickAdd}
      </Link>
      <MissionsCard />
    </main>
  );
}
