import { useEffect, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { getActivityCopy } from '@/shared/i18n/activity';
import { getAchievementCopy } from '@/shared/i18n/achievements';
import { getActivity, type Activity } from './api';
import { calendarDate, weekSummary } from './model';
export function ActivityCalendar() {
  const { language, t } = useAppLanguage(),
    copy = getActivityCopy(language),
    labels = getAchievementCopy(language);
  const [data, setData] = useState<Activity | null>(null),
    [failed, setFailed] = useState(false),
    [revision, setRevision] = useState(0),
    [week, setWeek] = useState(3),
    [selection, setSelection] = useState<string | null>(null);
  useEffect(() => {
    let live = true,
      loading = false,
      day = '';
    async function refresh() {
      if (loading) return;
      loading = true;
      try {
        const value = await getActivity();
        if (live) {
          setData(value);
          setFailed(false);
          day = value.today;
        }
      } catch {
        if (live) setFailed(true);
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
    const timer = window.setInterval(() => {
      if (day && day !== new Date().toISOString().slice(0, 10)) visible();
    }, 60000);
    return () => {
      live = false;
      window.removeEventListener('focus', visible);
      document.removeEventListener('visibilitychange', visible);
      clearInterval(timer);
    };
  }, [revision]);
  const days = data?.days.slice(week * 7, week * 7 + 7) ?? [],
    summary = weekSummary(days);
  const selected =
    days.find((d) => d.date === selection) ??
    days.find((d) => d.date === data?.today) ??
    days.filter((d) => d.date <= (data?.today ?? '')).at(-1);
  const format = (date: string, options: Intl.DateTimeFormatOptions) =>
    calendarDate(date, language, options);
  return (
    <section className="rounded-3xl border border-brand/15 bg-card p-4 sm:p-5">
      <h2 className="flex items-center gap-2 font-bold">
        <CalendarDays className="size-5 text-brand" />
        {copy.title}
      </h2>
      {failed && (
        <div role="alert" className="mt-2 text-sm">
          {t.errors.loadData}
          <Button variant="ghost" onClick={() => setRevision((v) => v + 1)}>
            {t.test.tryAgain}
          </Button>
        </div>
      )}
      {!data && !failed && (
        <p className="py-4 text-sm" role="status">
          {t.common.loading}
        </p>
      )}
      {data && (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              { label: copy.current, value: data.currentStreak },
              { label: labels.streak, value: data.bestStreak },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-orange-500/5 p-3">
                <span className="flex items-center gap-2 text-2xl font-bold tabular-nums">
                  <Flame className="size-5 text-orange-600" />
                  {s.value}
                </span>
                <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="my-3 flex items-center justify-between gap-1">
            <button
              type="button"
              disabled={week === 0}
              aria-label={copy.previous}
              className="flex size-11 shrink-0 items-center justify-center rounded-xl text-brand hover:bg-brand/10 disabled:opacity-30"
              onClick={() => {
                setWeek((w) => Math.max(0, w - 1));
                setSelection(null);
              }}
            >
              <ChevronLeft className="size-5 rtl:rotate-180" />
            </button>
            <p className="text-center text-sm font-semibold" aria-live="polite">
              {days.length > 0 &&
                `${format(days[0].date, { day: 'numeric', month: 'short' })} — ${format(days[6].date, { day: 'numeric', month: 'short', year: 'numeric' })}`}
            </p>
            <button
              type="button"
              disabled={week === 3}
              aria-label={copy.next}
              className="flex size-11 shrink-0 items-center justify-center rounded-xl text-brand hover:bg-brand/10 disabled:opacity-30"
              onClick={() => {
                setWeek((w) => Math.min(3, w + 1));
                setSelection(null);
              }}
            >
              <ChevronRight className="size-5 rtl:rotate-180" />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1" role="group" aria-label={copy.title}>
            {days.map((d) => {
              const active = d.words + d.tests > 0,
                future = d.date > data.today,
                current = d.date === data.today;
              return (
                <button
                  type="button"
                  key={d.date}
                  disabled={future}
                  aria-pressed={selected?.date === d.date}
                  aria-current={current ? 'date' : undefined}
                  aria-label={`${format(d.date, { dateStyle: 'full' })}. ${labels.words}: ${d.words}. ${labels.tests}: ${d.tests}${current ? `. ${copy.today}` : ''}`}
                  onClick={() => setSelection(d.date)}
                  className={`flex min-w-0 flex-col items-center rounded-xl border px-0.5 py-2 disabled:opacity-30 ${selected?.date === d.date ? 'border-brand ring-1 ring-brand/30' : 'border-transparent'} ${active ? 'bg-emerald-500/10' : 'bg-muted/40'}`}
                >
                  <span className="max-w-full truncate text-[10px] text-muted-foreground">
                    {format(d.date, { weekday: 'narrow' })}
                  </span>
                  <span
                    className={`mt-1 text-sm font-semibold tabular-nums ${current ? 'text-brand' : ''}`}
                  >
                    {format(d.date, { day: 'numeric' })}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`mt-1 size-1.5 rounded-full ${active ? 'bg-emerald-600' : 'bg-muted-foreground/20'}`}
                  />
                </button>
              );
            })}
          </div>
          {selected && (
            <div className="mt-3 rounded-xl bg-brand/5 p-3 text-xs leading-5" aria-live="polite">
              <p className="font-semibold">
                {format(selected.date, { day: 'numeric', month: 'long' })}
                {selected.date === data.today ? ` · ${copy.today}` : ''}
              </p>
              <p>
                {labels.words}: {selected.words} · {labels.tests}: {selected.tests}
              </p>
            </div>
          )}
          <dl className="mt-4 grid grid-cols-3 gap-2">
            {[
              { label: copy.active, value: summary.active },
              { label: labels.words, value: summary.words },
              { label: labels.tests, value: summary.tests },
            ].map((s) => (
              <div key={s.label} className="min-w-0 text-center">
                <dt className="text-[11px] leading-4 text-muted-foreground">{s.label}</dt>
                <dd className="mt-1 text-xl font-bold tabular-nums">{s.value}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <p className="mt-3 text-xs leading-5 text-muted-foreground">{copy.hint}</p>
    </section>
  );
}
