import { useEffect, useRef, useState } from 'react';
import { BookOpen, Check, Coins, Flame, GraduationCap, PawPrint, Trophy } from 'lucide-react';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { getAchievementCopy } from '@/shared/i18n/achievements';
import { getMissionCopy } from '@/shared/i18n/missions';
import { getAchievements, claimAchievement, type Achievement } from './api';
const icons = { words: BookOpen, tests: GraduationCap, streak: Flame, pets: PawPrint };
export function AchievementsCard() {
  const { language, t } = useAppLanguage(),
    copy = getAchievementCopy(language),
    actions = getMissionCopy(language);
  const [items, setItems] = useState<Achievement[] | null>(null),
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
    let live = true;
    getAchievements()
      .then((data) => {
        if (live) {
          setItems(data);
          setFailed(false);
        }
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, [revision]);
  async function claim(id: string) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setFailed(false);
    try {
      const data = await claimAchievement(id);
      if (mounted.current) setItems(data);
    } catch {
      if (mounted.current) setFailed(true);
    } finally {
      lock.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  const earned = items?.filter((i) => i.count >= i.target).length;
  return (
    <section className="rounded-3xl border border-brand/15 bg-card p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-bold">
          <Trophy className="size-5 text-amber-600" />
          {copy.title}
        </h2>
        <span className="text-sm tabular-nums text-muted-foreground">
          {items ? `${earned} / ${items.length}` : '—'}
        </span>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{copy.hint}</p>
      {failed && (
        <div role="alert" className="mt-3 text-sm">
          {t.errors.loadData}
          <Button variant="ghost" disabled={busy} onClick={() => setRevision((v) => v + 1)}>
            {t.test.tryAgain}
          </Button>
        </div>
      )}
      {!items && !failed && (
        <p className="py-4 text-sm" role="status">
          {t.common.loading}
        </p>
      )}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {items?.map((item) => {
          const Icon = icons[item.kind],
            unlocked = item.count >= item.target;
          return (
            <article
              key={item.id}
              className={`flex min-w-0 flex-col rounded-2xl border p-3 ${unlocked ? 'border-emerald-500/25 bg-emerald-500/5' : 'border-border/60 bg-muted/20'}`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${unlocked ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-brand/10 text-brand'}`}
                >
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{copy[item.kind]}</p>
                  <p className="text-xl font-bold tabular-nums">{item.target}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <div
                  role="progressbar"
                  aria-label={`${copy[item.kind]}: ${item.target}`}
                  aria-valuemin={0}
                  aria-valuemax={item.target}
                  aria-valuenow={item.count}
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-brand/10"
                >
                  <div
                    className={`h-full ${unlocked ? 'bg-emerald-500' : 'bg-brand'}`}
                    style={{ width: `${(100 * item.count) / item.target}%` }}
                  />
                </div>
                <span className="text-xs tabular-nums">
                  {item.count}/{item.target}
                </span>
              </div>
              <div className="mt-2 flex min-h-11 items-center justify-between gap-2">
                <span className="flex items-center gap-1 text-sm font-semibold">
                  <Coins className="size-4 text-amber-600" />+{item.points}
                </span>
                {item.claimed ? (
                  <span className="flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-300">
                    <Check className="size-4" />
                    {actions.claimed}
                  </span>
                ) : unlocked ? (
                  <Button disabled={busy} onClick={() => void claim(item.id)}>
                    {actions.claim}
                  </Button>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
