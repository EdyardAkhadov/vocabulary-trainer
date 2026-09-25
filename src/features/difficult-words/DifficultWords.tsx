import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ChevronDown, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { getDifficultCopy } from '@/shared/i18n/difficult';
import { getDifficultPage, type DifficultWord } from './api';
export function DifficultWords() {
  const { language, t } = useAppLanguage(),
    copy = getDifficultCopy(language);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<DifficultWord[] | null>(null),
    [more, setMore] = useState(false),
    [visible, setVisible] = useState(10),
    [failed, setFailed] = useState(false),
    [busy, setBusy] = useState(false),
    [revision, setRevision] = useState(0);
  const lock = useRef(false),
    mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    let live = true;
    getDifficultPage()
      .then((page) => {
        if (live) {
          setItems(page);
          setMore(page.length === 200);
          setFailed(false);
        }
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, [revision, open]);
  async function loadMore() {
    if (lock.current || !items) return;
    if (visible < items.length) {
      setVisible((n) => n + 10);
      return;
    }
    lock.current = true;
    setBusy(true);
    try {
      const page = await getDifficultPage(null, items.at(-1)?.id ?? null);
      if (mounted.current) {
        setItems((current) => [...(current ?? []), ...page]);
        setMore(page.length === 200);
        setVisible((n) => n + 10);
        setFailed(false);
      }
    } catch {
      if (mounted.current) setFailed(true);
    } finally {
      lock.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  return (
    <section
      id="difficult-words"
      className="scroll-mt-24 rounded-3xl border border-brand/15 bg-card p-4 sm:p-5"
    >
      <h2>
        <button
          type="button"
          className="flex min-h-11 w-full items-center gap-2 text-start font-bold"
          aria-expanded={open}
          aria-controls="difficult-word-list"
          onClick={() => setOpen((value) => !value)}
        >
          <RotateCcw className="size-5 text-brand" />
          <span className="flex-1">{copy.title}</span>
          <ChevronDown
            aria-hidden="true"
            className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </button>
      </h2>
      {open && (
        <div id="difficult-word-list">
          <p className="mt-2 text-xs leading-5 text-muted-foreground">{copy.hint}</p>
          {failed && (
            <div role="alert" className="mt-2 text-sm">
              {t.errors.loadData}
              <Button variant="ghost" disabled={busy} onClick={() => setRevision((n) => n + 1)}>
                {t.test.tryAgain}
              </Button>
            </div>
          )}
          {!items && !failed && <p className="mt-3 text-sm">{t.common.loading}</p>}
          {items?.length === 0 && (
            <p className="mt-4 rounded-xl bg-emerald-500/5 p-3 text-sm">{copy.empty}</p>
          )}
          <ul className="mt-3 space-y-2">
            {items?.slice(0, visible).map((word) => (
              <li key={word.id} className="rounded-2xl border border-border/60 p-3">
                <Link
                  to={`/app/word/${word.id}`}
                  className="block min-w-0 break-words font-semibold text-brand hover:underline"
                >
                  {word.source_text}
                </Link>
                <p className="mt-1 break-words text-sm">{word.target_text}</p>
                <p className="mt-1 break-words text-xs text-muted-foreground">
                  {word.pair_name} · {word.topic_name}
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">
                    {copy.progress}: {word.correct_run}/3
                  </span>
                  <Link
                    to={`/app/pair/${word.pair_id}/topic/${word.topic_id}/test?scope=difficult`}
                    className="inline-flex min-h-11 items-center rounded-xl border border-brand/20 bg-brand/5 px-3 text-sm font-semibold text-brand"
                  >
                    {copy.practice}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
          {items && (visible < items.length || more) && (
            <Button
              variant="outline"
              className="mt-3 w-full"
              disabled={busy}
              onClick={() => void loadMore()}
            >
              {copy.more}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
