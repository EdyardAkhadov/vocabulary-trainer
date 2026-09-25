import { useAuth } from '@/app/providers/AuthProvider';
import { useRecentTopics } from '@/features/home/useRecentTopics';
import { TopicRecommendation } from '@/features/home/TopicRecommendation';
import { getPairTestCopy } from '@/shared/i18n/pair-tests';
import { DifficultWords } from '@/features/difficult-words/DifficultWords';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { BookOpen, Layers, Play, RotateCcw } from 'lucide-react';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { getLanguagePairs, type LanguagePair } from '@/entities/language-pair/api';
import { getTopics, type Topic } from '@/entities/topic/api';
import { getHomeCopy } from '@/shared/i18n/home';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
export function PracticePage() {
  const { user } = useAuth();
  const { items: recentTopics } = useRecentTopics(user?.id);
  const recent = recentTopics[0];
  const { language, t } = useAppLanguage(),
    copy = getHomeCopy(language);
  const [pairs, setPairs] = useState<LanguagePair[] | null>(null),
    [chosen, setChosen] = useState(''),
    [query, setQuery] = useState('');
  const [result, setResult] = useState<{ pair: string; topics: Topic[] } | null>(null),
    [error, setError] = useState(false),
    [revision, setRevision] = useState(0);
  const pair =
    chosen ||
    (pairs?.some((p) => p.id === recent?.pairId) ? recent?.pairId : '') ||
    pairs?.[0]?.id ||
    '';
  useEffect(() => {
    let live = true;
    getLanguagePairs()
      .then((value) => {
        if (live) {
          setPairs(value);
          setError(false);
        }
      })
      .catch(() => {
        if (live) setError(true);
      });
    return () => {
      live = false;
    };
  }, [revision]);
  useEffect(() => {
    if (!pair) return;
    let live = true;
    getTopics(pair)
      .then((topics) => {
        if (live) {
          setResult({ pair, topics });
          setError(false);
        }
      })
      .catch(() => {
        if (live) setError(true);
      });
    return () => {
      live = false;
    };
  }, [pair, revision]);
  const topics = result?.pair === pair ? result.topics : null;
  const filtered = topics?.filter((topic) =>
    topic.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  );
  return (
    <main
      className="mx-auto w-full max-w-3xl space-y-5 px-4 py-5 sm:px-6 sm:py-8"
      dir={language === 'ar' ? 'rtl' : undefined}
    >
      <header>
        <h1 className="text-2xl font-bold">{copy.practice}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{copy.chooseTopic}</p>
      </header>
      {recent && <TopicRecommendation topic={recent} />}
      <Link
        to="/app/review"
        className="flex min-h-16 items-center gap-3 rounded-2xl border border-brand/15 bg-brand/5 p-4 font-semibold text-brand"
      >
        <RotateCcw className="size-5" />
        <span className="flex-1">{t.review.todayTitle}</span>
        <span aria-hidden="true">→</span>
      </Link>
      <DifficultWords />
      {error && (
        <div role="alert" className="rounded-xl border border-destructive/30 p-3 text-sm">
          {t.errors.loadData}
          <Button variant="ghost" onClick={() => setRevision((v) => v + 1)}>
            {t.test.tryAgain}
          </Button>
        </div>
      )}
      {!pairs && !error && <p>{t.common.loading}</p>}
      {pairs && pairs.length > 0 && (
        <>
          <Select
            value={pair}
            items={pairs.map((p) => ({ value: p.id, label: p.name }))}
            onValueChange={(value) => {
              if (value) {
                setChosen(value);
                setQuery('');
              }
            }}
          >
            <SelectTrigger aria-label={t.languagePairs.pageTitle} className="min-h-12 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pairs.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Link
            to={`/app/pair/${pair}/test`}
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-center font-semibold text-brand-foreground"
          >
            <Play className="size-4 shrink-0" />
            {getPairTestCopy(language).title}
          </Link>
          <Input
            aria-label={copy.searchTopics}
            placeholder={copy.searchTopics}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-h-11"
          />
          {!topics && !error && <p>{t.common.loading}</p>}
          {filtered && filtered.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {filtered.map((topic) => (
                <section key={topic.id} className="rounded-2xl border border-border/60 bg-card p-4">
                  <h2 className="mb-4 flex items-start gap-2 break-words font-semibold">
                    <BookOpen className="mt-0.5 size-4 shrink-0 text-brand" />
                    {topic.name}
                  </h2>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to={`/app/pair/${pair}/topic/${topic.id}/test`}
                      className="flex min-h-12 items-center justify-center gap-1 rounded-xl bg-brand px-2 text-center text-sm font-semibold text-brand-foreground"
                    >
                      <Play className="size-4 shrink-0" />
                      {t.study.takeTest}
                    </Link>
                    <Link
                      to={`/app/pair/${pair}/topic/${topic.id}/cards`}
                      className="flex min-h-12 items-center justify-center gap-1 rounded-xl border border-brand/20 px-2 text-center text-sm font-semibold text-brand"
                    >
                      <Layers className="size-4 shrink-0" />
                      {t.study.studyCards}
                    </Link>
                  </div>
                </section>
              ))}
            </div>
          )}
          {filtered?.length === 0 && (
            <p className="rounded-2xl border border-dashed p-5 text-sm text-muted-foreground">
              {query ? t.topics.noTopics : copy.emptyTopics}
            </p>
          )}
        </>
      )}
      {pairs?.length === 0 && (
        <p className="rounded-2xl border border-dashed p-5 text-sm text-muted-foreground">
          {copy.emptyTopics}
        </p>
      )}
      <Link
        to={pair ? `/app/pair/${pair}` : '/app/library'}
        className="inline-flex min-h-11 items-center text-sm font-semibold text-brand"
      >
        {copy.library} →
      </Link>
    </main>
  );
}
