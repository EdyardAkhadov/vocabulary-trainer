import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Flame, Coins, Check } from 'lucide-react';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { getMissionCopy } from '@/shared/i18n/missions';
import { claimMission, getMissions, type Missions, type Mission } from './api';
export function MissionsCard() {
  const { language, t } = useAppLanguage(),
    copy = getMissionCopy(language);
  const [data, setData] = useState<Missions | null>(null),
    [error, setError] = useState(false),
    [busy, setBusy] = useState(false),
    [revision, setRevision] = useState(0);
  const lock = useRef(false);
  useEffect(() => {
    let live = true,
      loading = false;
    async function refresh() {
      if (loading || lock.current) return;
      loading = true;
      try {
        const result = await getMissions();
        if (live) {
          setData(result);
          setError(false);
        }
      } catch {
        if (live) setError(true);
      } finally {
        loading = false;
      }
    }
    const visible = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    void refresh();
    window.addEventListener('focus', visible);
    document.addEventListener('visibilitychange', visible);
    const timer = window.setInterval(visible, 60000);
    return () => {
      live = false;
      clearInterval(timer);
      window.removeEventListener('focus', visible);
      document.removeEventListener('visibilitychange', visible);
    };
  }, [revision]);
  async function claim(id: Mission['id']) {
    if (lock.current || !data) return;
    lock.current = true;
    setBusy(true);
    try {
      setData(await claimMission(id, data.day));
      setError(false);
      window.dispatchEvent(new Event('focus'));
    } catch {
      setError(true);
      setRevision((v) => v + 1);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <section className="rounded-3xl border border-brand/15 bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold">{copy.title}</h2>
        <span className="flex items-center gap-1 rounded-full bg-orange-500/10 px-3 py-1 text-sm font-semibold">
          <Flame className="size-4 text-orange-600" />
          {copy.streak.replace('{n}', String(data?.streak ?? '—'))}
        </span>
      </div>
      {error && (
        <div role="alert" className="mt-2 text-sm">
          {t.errors.loadData}
          <Button variant="ghost" onClick={() => setRevision((v) => v + 1)}>
            {t.test.tryAgain}
          </Button>
        </div>
      )}
      {!data && !error && (
        <p className="py-4 text-sm" role="status">
          {t.common.loading}
        </p>
      )}
      <div className="mt-3 space-y-3">
        {data?.quests.map((q) => (
          <div key={q.id} className="rounded-2xl bg-brand/5 p-3">
            <div className="flex items-center gap-3">
              <Link
                to={q.id === 'words' ? '/app/quick-add' : '/app/practice'}
                className="min-w-0 flex-1 py-2 text-sm font-medium hover:underline"
              >
                {copy[q.id]}
              </Link>
              <span className="flex shrink-0 items-center gap-1 text-sm font-semibold">
                <Coins className="size-4 text-amber-600" />+{q.points}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div
                className="h-2 flex-1 overflow-hidden rounded-full bg-brand/10"
                role="progressbar"
                aria-label={copy[q.id]}
                aria-valuemin={0}
                aria-valuemax={q.target}
                aria-valuenow={q.count}
              >
                <div
                  className="h-full bg-emerald-500"
                  style={{ width: `${(q.count / q.target) * 100}%` }}
                />
              </div>
              <span className="text-xs tabular-nums">
                {q.count}/{q.target}
              </span>
              {q.claimed ? (
                <span className="flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-300">
                  <Check className="size-4" />
                  {copy.claimed}
                </span>
              ) : (
                q.count >= q.target && (
                  <Button disabled={busy} onClick={() => void claim(q.id)}>
                    {copy.claim}
                  </Button>
                )
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">{copy.hint}</p>
    </section>
  );
}
