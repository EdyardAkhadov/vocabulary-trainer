import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  BookOpen,
  Check,
  ArrowRight,
  Utensils,
  House,
  MessagesSquare,
  Users,
  Shirt,
  PawPrint,
  MapPin,
  Plane,
  CalendarDays,
  CloudSun,
  Shapes,
  Footprints,
  GraduationCap,
  Accessibility,
} from 'lucide-react';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getLanguagePairs, type LanguagePair } from '@/entities/language-pair/api';
import { getLanguages, type Language } from '@/entities/language/api';
import { getTopics, type Topic } from '@/entities/topic/api';
import { getCatalogCopy, getCatalogPackTitle, getCatalogLevelCopy } from '@/shared/i18n/catalog';
import { getLanguageName } from '@/shared/i18n/language-names';
import { wordFormTranslations, type PartOfSpeechValue } from '@/shared/i18n/word-form-translations';
import { HighlightedWordText } from '@/shared/text/HighlightedWordText';
import {
  listCatalog,
  getCatalogTranslationLanguages,
  getCatalogWords,
  importCatalog,
  type CatalogPack,
  type CatalogWord,
  type ImportResult,
} from '@/features/catalog/api';

const catalogIcons: Record<string, typeof BookOpen> = {
  everyday: MessagesSquare,
  food: Utensils,
  home: House,
  people: Users,
  body: Accessibility,
  clothes: Shirt,
  animals: PawPrint,
  town: MapPin,
  travel: Plane,
  time: CalendarDays,
  weather: CloudSun,
  descriptions: Shapes,
  actions1: Footprints,
  actions2: Footprints,
  study: GraduationCap,
  a2_booking: Plane,
  a2_shopping: Shirt,
  a2_health: Accessibility,
  a2_worklife: Users,
  a2_studyplans: GraduationCap,
  a2_feelings: MessagesSquare,
  a2_household: House,
  a2_technology: Shapes,
  a2_experiences: CalendarDays,
  a2_outdoors: CloudSun,
};

function Choice({
  id,
  label,
  value,
  items,
  onChange,
  disabled,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  items: { value: string; label: string }[];
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <Select
        modal={false}
        items={items}
        value={value || null}
        onValueChange={(v) => v && onChange(v)}
        disabled={disabled}
      >
        <SelectTrigger id={id} className="min-h-11 w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {items.map((i) => (
            <SelectItem key={i.value} value={i.value}>
              {i.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
export function CatalogPage() {
  const { language, t } = useAppLanguage();
  const copy = getCatalogCopy(language);
  const levelCopy = getCatalogLevelCopy(language);
  const [params, setParams] = useSearchParams();
  const packId = params.get('pack');
  const selectedLevel = params.get('level') === 'A2' ? 'A2' : 'A1';
  const [selectedTarget, setTarget] = useState<string | null>(null);
  const [availableTargets, setAvailableTargets] = useState<string[] | null>(null);
  // Follow interface locale only until the user explicitly chooses a translation.
  const preferredTarget = selectedTarget ?? language;
  const target = availableTargets?.includes(preferredTarget) ? preferredTarget : '';
  const [boot, setBoot] = useState<{
    target: string;
    packs: CatalogPack[];
    pairs: LanguagePair[];
    languages: Language[];
  } | null>(null);
  const [detail, setDetail] = useState<{ key: string; words: CatalogWord[] } | null>(null);
  const [topicData, setTopicData] = useState<{ pair: string; topics: Topic[] } | null>(null);
  const [pairId, setPairId] = useState('');
  const [topicId, setTopicId] = useState('new');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [savedResult, setResult] = useState<(ImportResult & { context: string }) | null>(null);
  const request = useRef<{ key: string; id: string } | null>(null);
  const lock = useRef(false);
  const detailKey = `${packId}:${target}`;
  const result = savedResult?.context === detailKey ? savedResult : null;
  useEffect(() => {
    let live = true;
    getCatalogTranslationLanguages()
      .then((codes) => {
        if (live) setAvailableTargets(codes);
      })
      .catch(() => {
        if (live) setError(t.errors.loadData);
      });
    return () => {
      live = false;
    };
  }, [revision, t.errors.loadData]);
  useEffect(() => {
    let live = true;
    if (!target) return;
    Promise.all([listCatalog(target), getLanguagePairs(), getLanguages()])
      .then(([packs, pairs, languages]) => {
        if (live) setBoot({ target, packs, pairs, languages });
      })
      .catch(() => {
        if (live) setError(t.errors.loadData);
      });
    return () => {
      live = false;
    };
  }, [target, revision, t.errors.loadData]);
  useEffect(() => {
    if (!packId || !target) return;
    let live = true;
    getCatalogWords(packId, target)
      .then((words) => {
        if (live) setDetail({ key: detailKey, words });
      })
      .catch(() => {
        if (live) setError(t.errors.loadData);
      });
    return () => {
      live = false;
    };
  }, [packId, target, detailKey, revision, t.errors.loadData]);
  useEffect(() => {
    if (!pairId) return;
    let live = true;
    getTopics(pairId)
      .then((topics) => {
        if (live) setTopicData({ pair: pairId, topics });
      })
      .catch(() => {
        if (live) setError(t.errors.loadData);
      });
    return () => {
      live = false;
    };
  }, [pairId, revision, t.errors.loadData]);
  const packs = boot?.target === target ? boot.packs : null;
  const visiblePacks = packs?.filter((p) => p.level === selectedLevel);
  const pack = packs?.find((p) => p.id === packId);
  const title = (p: CatalogPack) => getCatalogPackTitle(p.title_key, language, p.slug);
  const pairs =
    boot?.pairs.filter((p) => {
      const code = (id: string | null) =>
        boot.languages.find((l) => l.id === id)?.code.split('-')[0];
      return (
        code(p.source_language_id) === pack?.source_code && code(p.target_language_id) === target
      );
    }) ?? [];
  const words = detail?.key === detailKey ? detail.words : null;
  const topics = topicData?.pair === pairId ? topicData.topics : null;
  const canImport =
    !!pack &&
    !!words?.length &&
    words.length === pack.word_count &&
    pairs.some((p) => p.id === pairId) &&
    !!topics &&
    (topicId === 'new' ? !!name.trim() : topics.some((t) => t.id === topicId));
  function clearSelection() {
    setResult(null);
    setError('');
    setPairId('');
    setTopicId('new');
    request.current = null;
  }
  async function add() {
    if (!canImport || !pack || lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    const input = {
      pack: pack.id,
      pair: pairId,
      topic: topicId === 'new' ? null : topicId,
      name: name.trim(),
      target,
    };
    const key = JSON.stringify(input);
    if (request.current?.key !== key) request.current = { key, id: crypto.randomUUID() };
    try {
      setResult({
        ...(await importCatalog({ ...input, request: request.current.id })),
        context: detailKey,
      });
    } catch {
      setError(t.errors.saveProgress);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-4 pb-8 sm:px-6 sm:py-8">
      <Link
        to="/app/library"
        className="inline-flex min-h-11 items-center text-sm font-medium text-brand"
      >
        ← {t.common.back}
      </Link>
      <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold">
        <BookOpen aria-hidden="true" className="size-6 text-brand" />
        {copy.title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{levelCopy.intro}</p>
      <div className="mt-5">
        <Choice
          id="catalog-target"
          label={copy.translation}
          placeholder={copy.chooseTranslation}
          value={target}
          items={(availableTargets ?? []).map((code) => ({
            value: code,
            label: getLanguageName(code, language),
          }))}
          disabled={busy || !availableTargets?.length}
          onChange={(value) => {
            setTarget(value);
            clearSelection();
          }}
        />
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{copy.availability}</p>
      </div>
      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive"
        >
          {error}
          <Button
            variant="ghost"
            disabled={busy}
            className="ml-2"
            onClick={() => {
              setError('');
              setRevision((v) => v + 1);
            }}
          >
            {t.test.tryAgain}
          </Button>
        </div>
      )}
      {(!availableTargets || (target && !packs)) && !error && (
        <p role="status" className="py-6">
          {t.common.loading}
        </p>
      )}
      {availableTargets?.length === 0 && !error && <p className="mt-4 text-sm">{copy.empty}</p>}
      {!packId && (
        <fieldset className="mt-4">
          <legend className="mb-2 text-sm font-medium">{levelCopy.level}</legend>
          <div className="grid grid-cols-2 gap-2">
            {(['A1', 'A2'] as const).map((level) => (
              <button
                type="button"
                key={level}
                aria-pressed={selectedLevel === level}
                className={`min-h-11 rounded-xl px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-brand ${selectedLevel === level ? 'bg-brand/10 text-brand ring-1 ring-inset ring-brand/40' : 'bg-muted/40 text-muted-foreground hover:bg-brand/5'}`}
                onClick={() => {
                  clearSelection();
                  setParams({ level });
                }}
              >
                {level}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {packs && !packId && (
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {!visiblePacks?.length && <p>{copy.empty}</p>}
          {visiblePacks?.map((p) => {
            const Icon = catalogIcons[p.title_key] ?? BookOpen;
            return (
              <button
                key={p.id}
                type="button"
                className="group rounded-2xl bg-brand/5 p-4 text-start transition-colors hover:bg-brand/10 focus-visible:outline-2 focus-visible:outline-brand"
                onClick={() => {
                  clearSelection();
                  setName(title(p));
                  setParams({ pack: p.id, level: p.level });
                }}
              >
                <Icon aria-hidden="true" className="mb-3 size-7 text-brand" />
                <span className="block text-xs font-medium text-brand">
                  {getLanguageName(p.source_code, language)} · {p.level}
                </span>
                <span className="mt-1 block text-lg font-semibold">{title(p)}</span>
                <span className="mt-2 block text-sm text-muted-foreground">
                  {t.words.title}: {p.word_count}
                </span>
                <span className="mt-4 flex items-center gap-2 text-sm font-medium text-brand">
                  {copy.preview}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </span>
              </button>
            );
          })}
        </div>
      )}
      {packs && packId && !pack && (
        <p className="mt-5">
          {copy.empty}
          <Button variant="ghost" onClick={() => setParams({ level: selectedLevel })}>
            {t.common.back}
          </Button>
        </p>
      )}
      {pack && (
        <section className="mt-5 space-y-4">
          <Button
            variant="ghost"
            disabled={busy}
            onClick={() => {
              clearSelection();
              setParams({ level: selectedLevel });
            }}
          >
            ← {copy.title}
          </Button>
          <div>
            <h2 className="text-xl font-bold">{title(pack)}</h2>
            <p className="mt-1 text-sm text-brand">
              {getLanguageName(pack.source_code, language)} · {pack.level} · {t.words.title}:{' '}
              {pack.word_count}
            </p>
          </div>
          <p className="rounded-xl bg-brand/5 p-3 text-sm leading-relaxed">{copy.notice}</p>
          {result ? (
            <div role="status" className="rounded-2xl bg-emerald-500/10 p-4">
              <h3 className="flex items-center gap-2 font-semibold">
                <Check aria-hidden="true" className="size-5" />
                {copy.success}
              </h3>
              <p className="mt-2 text-sm">
                {copy.added}: {result.added} · {copy.skipped}: {result.skipped}
              </p>
              <Link
                className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-brand px-4 text-sm font-semibold text-brand-foreground"
                to={`/app/pair/${result.pair_id}/topic/${result.topic_id}`}
              >
                {copy.open} →
              </Link>
            </div>
          ) : !pairs.length ? (
            <div className="rounded-xl bg-muted/40 p-4">
              <p className="text-sm">{copy.noPair}</p>
              <Link
                to="/app/library"
                className="mt-2 inline-flex min-h-11 items-center font-medium text-brand"
              >
                {t.languagePairs.createTitle} →
              </Link>
            </div>
          ) : (
            <form
              className="space-y-4 rounded-2xl bg-muted/30 p-4"
              onSubmit={(e) => {
                e.preventDefault();
                void add();
              }}
            >
              <Choice
                id="catalog-pair"
                label={t.languagePairs.pageTitle}
                value={pairId}
                items={pairs.map((p) => ({ value: p.id, label: p.name }))}
                disabled={busy}
                onChange={(value) => {
                  setPairId(value);
                  setTopicId('new');
                  setName(title(pack));
                  setError('');
                  request.current = null;
                }}
              />
              {pairId && (
                <Choice
                  id="catalog-topic"
                  label={copy.destination}
                  value={topicId}
                  items={[
                    { value: 'new', label: copy.newTopic },
                    ...(topics ?? []).map((t) => ({ value: t.id, label: t.name })),
                  ]}
                  disabled={busy || !topics}
                  onChange={setTopicId}
                />
              )}
              {pairId && topicId === 'new' && (
                <div className="space-y-2">
                  <label htmlFor="catalog-name" className="text-sm font-medium">
                    {t.topics.topicName}
                  </label>
                  <Input
                    id="catalog-name"
                    value={name}
                    maxLength={100}
                    disabled={busy}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              )}
              <Button
                type="submit"
                disabled={!canImport || busy}
                className="min-h-12 h-auto w-full whitespace-normal"
              >
                {busy ? t.common.loading : copy.import}
              </Button>
            </form>
          )}
          <h3 className="font-semibold">{copy.preview}</h3>
          {!words && !error && <p role="status">{t.common.loading}</p>}
          <ol className="space-y-2">
            {words?.map((w) => (
              <li key={w.id} className="rounded-2xl bg-muted/30 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <strong lang="en">{w.source_text}</strong>
                  <span className="text-xs text-muted-foreground">
                    {wordFormTranslations[language].partOfSpeech[
                      w.part_of_speech as PartOfSpeechValue
                    ] ?? w.part_of_speech}
                  </span>
                </div>
                <p className="mt-1 text-sm" lang={target} dir="auto">
                  {w.target_text}
                </p>
                <details className="mt-2">
                  <summary className="cursor-pointer py-2 text-xs font-medium text-brand">
                    {t.words.meaning} · {wordFormTranslations[language].transcription}
                  </summary>
                  <p className="text-xs text-muted-foreground" lang="en">
                    {w.transcription} · {getLanguageName('en-GB', language)}
                  </p>
                  <p className="mt-2 text-sm" lang="en">
                    {w.meaning}
                  </p>
                  <p className="mt-2 text-sm" lang="en">
                    <HighlightedWordText
                      text={w.example_text}
                      word={w.source_text}
                      languageCode="en"
                    />
                  </p>
                  {w.example_translation && (
                    <p className="mt-1 text-xs text-muted-foreground" lang={target} dir="auto">
                      {w.example_translation}
                    </p>
                  )}
                </details>
              </li>
            ))}
          </ol>
        </section>
      )}
    </main>
  );
}
