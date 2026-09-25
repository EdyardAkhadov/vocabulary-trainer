import {getTreeCopy} from '@/shared/i18n/knowledge-tree';
import { getZooCopy } from '@/shared/i18n/zoo';
import { getRewardsCopy } from '@/shared/i18n/rewards';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';

import { useAuth } from '@/app/providers/AuthProvider';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import {
  deleteLanguagePair,
  getLanguagePairs,
  type LanguagePair,
} from '@/entities/language-pair/api';
import { getLanguages, type Language } from '@/entities/language/api';
import { colorKeyFromString, getPairColorStyles } from '@/entities/language-pair/colors';
import { getPairLanguageName } from '@/entities/language-pair/display';
import { getDailyReviewOverview, type DailyReviewOverview } from '@/entities/srs/api';
import { CreateLanguagePairForm } from '@/features/language-pair/create/CreateLanguagePairForm';
import { EditLanguagePairForm } from '@/features/language-pair/edit/EditLanguagePairForm';
import { LanguagePairList } from '@/widgets/language-pairs/LanguagePairList';

export function LanguagePairsPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { language, t } = useAppLanguage();

  const [languages, setLanguages] = useState<Language[] | null>(null);
  const [languagePairs, setLanguagePairs] = useState<LanguagePair[] | null>(null);
  const [editingPair, setEditingPair] = useState<LanguagePair | null>(null);
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [reviewOverview, setReviewOverview] = useState<DailyReviewOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const editFormAnchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!editingPair) return;
    const frame = window.requestAnimationFrame(() => {
      editFormAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [editingPair]);

  useEffect(() => {
    if (!user) {
      return;
    }

    async function loadData() {
      try {
        const [languagesData, pairsData, reviewData] = await Promise.all([
          getLanguages(),
          getLanguagePairs(),
          getDailyReviewOverview().catch((reviewError) => {
            console.error('Failed to load daily review overview:', reviewError);
            return null;
          }),
        ]);
        setLanguages(languagesData);
        setLanguagePairs(pairsData);
        setReviewOverview(reviewData);
      } catch (err) {
        setError(err instanceof Error ? err.message : t.errors.loadData);
      }
    }

    void loadData();
  }, [user, t.errors.loadData]);

  if (isAuthLoading) {
    return <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8">{t.common.loading}</div>;
  }

  if (!user) {
    return <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8">{t.common.notAuthenticated}</div>;
  }

  if (languages === null || languagePairs === null) {
    return <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8">{t.common.loading}</div>;
  }

  const hasPairs = languagePairs.length > 0;
  const showCreateForm = !hasPairs || isCreateFormOpen;

  function handleLanguagePairCreated(languagePair: LanguagePair) {
    setLanguagePairs((current) => (current ? [languagePair, ...current] : [languagePair]));
    setIsCreateFormOpen(false);
  }

  function handleLanguagePairUpdated(updatedPair: LanguagePair) {
    setLanguagePairs((current) =>
      current ? current.map((pair) => (pair.id === updatedPair.id ? updatedPair : pair)) : [updatedPair],
    );
    setEditingPair(null);
  }

  async function handleLanguagePairDelete(languagePair: LanguagePair) {
    const confirmed = window.confirm(
      `${t.confirmations.deletePairTitle}\n\n${languagePair.name}\n\n${t.confirmations.deletePair}`,
    );

    if (!confirmed) {
      return;
    }

    setError(null);

    try {
      await deleteLanguagePair(languagePair.id);
      setLanguagePairs((current) =>
        current ? current.filter((pair) => pair.id !== languagePair.id) : [],
      );

      if (editingPair?.id === languagePair.id) {
        setEditingPair(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.deletePair);
    }
  }

  return (
    <main className="bg-background py-6 sm:py-8">
        <div className="mx-auto mb-3 w-full max-w-5xl px-4"><Link to="/app/rewards" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-brand/20 px-3 text-sm font-semibold text-brand">★ {getRewardsCopy(language).title}</Link><Link to="/app/zoo" className="ml-2 inline-flex min-h-11 items-center rounded-lg border border-green-600/20 px-3 text-sm font-semibold text-green-700">{getZooCopy(language).title}</Link><Link to="/app/tree" className="ml-2 inline-flex min-h-11 items-center rounded-lg border border-brand/20 px-3 text-sm font-semibold text-brand">{getTreeCopy(language).title} →</Link></div>
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t.languagePairs.pageTitle}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{t.languagePairs.pageDescription}</p>
          </div>

          {hasPairs && !isCreateFormOpen && (
            <Button
              type="button"
              className="min-h-11 w-full bg-brand text-brand-foreground hover:bg-brand/90 sm:w-auto"
              onClick={() => {
                setEditingPair(null);
                setIsCreateFormOpen(true);
              }}
            >
              + {t.languagePairs.addPairButton}
            </Button>
          )}
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        {hasPairs && reviewOverview && (
          <section className="mb-6 rounded-2xl border bg-card p-4 shadow-sm sm:mb-8 sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-brand">{t.review.todayTitle}</p>
                <p className="mt-1 text-3xl font-bold tracking-tight">{reviewOverview.totalToday}</p>
                <p className="mt-1 text-sm text-muted-foreground">{t.review.reviewsReady}</p>
              </div>

              {reviewOverview.totalToday > 0 ? (
                <Link
                  to="/app/review"
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90 sm:w-auto"
                >
                  {t.review.startReview}
                </Link>
              ) : (
                <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                  ✓ {t.review.noReviews}
                </div>
              )}
            </div>

            {reviewOverview.languages.length > 0 && (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {reviewOverview.languages.map((item) => {
                  const color = getPairColorStyles(colorKeyFromString(item.learningKey));
                  const learningLanguageName = getPairLanguageName(
                    item.representativePair,
                    'source',
                    languages,
                    language,
                    t.languagePairs.language1,
                  );

                  return (
                    <Link
                      key={item.learningKey}
                      to={`/app/review?language=${encodeURIComponent(item.learningKey)}`}
                      className="flex min-h-14 items-center justify-between gap-3 rounded-xl border bg-background/70 px-3 py-2.5 transition-colors hover:bg-muted"
                    >
                      <span className={`min-w-0 truncate font-semibold ${color.text}`}>{learningLanguageName}</span>
                      <span className="shrink-0 rounded-full border bg-card px-2.5 py-1 text-xs font-bold">
                        {item.todayCount}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {showCreateForm && (
          <div className={hasPairs ? 'mb-6' : ''}>
            <CreateLanguagePairForm
              languages={languages}
              onCreated={handleLanguagePairCreated}
              onError={setError}
              onCancel={hasPairs ? () => setIsCreateFormOpen(false) : undefined}
            />
          </div>
        )}

        {hasPairs && (
          <LanguagePairList
            languagePairs={languagePairs}
            languages={languages}
            onEdit={(pair) => {
              setIsCreateFormOpen(false);
              setEditingPair(pair);
            }}
            onDelete={handleLanguagePairDelete}
          />
        )}

        {editingPair && (
          <div ref={editFormAnchorRef} className="scroll-mt-20">
            <EditLanguagePairForm
              key={editingPair.id}
              languagePair={editingPair}
              languages={languages}
              onUpdated={handleLanguagePairUpdated}
              onCancel={() => setEditingPair(null)}
              onError={setError}
            />
          </div>
        )}
      </div>
    </main>
  );
}
