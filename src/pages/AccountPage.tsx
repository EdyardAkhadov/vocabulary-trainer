import { ActivityCalendar } from '@/features/activity/ActivityCalendar';
import { AchievementsCard } from '@/features/achievements/AchievementsCard';
import { getZoo, type Pet } from '@/entities/zoo/api';
import { AnimalIllustration } from '@/entities/zoo/AnimalIllustration';
import { getPetAvatar, setPetAvatar, type PetAvatar } from '@/features/profile/pet-avatar';
import { getMissionCopy } from '@/shared/i18n/missions';
import { MissionsCard } from '@/features/missions/MissionsCard';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Camera, Check, Leaf, PawPrint, Pencil, Target, Trophy, UserRound } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useProfile } from '@/app/providers/ProfileProvider';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { updateProfile } from '@/entities/profile/api';
import { getLearningStats, type LearningStats } from '@/entities/study-progress/stats';
import { getTodayReviewed, readGoal } from '@/features/home/daily-goal';
import { getAvatar, uploadAvatar, removeAvatar } from '@/features/profile/avatar';
import { ProfileTabs } from '@/features/profile/ProfileTabs';
import { getProfileCopy } from '@/shared/i18n/profile';
import { getHomeCopy } from '@/shared/i18n/home';
import { getTreeCopy } from '@/shared/i18n/knowledge-tree';
import { getZooCopy } from '@/shared/i18n/zoo';
import { getRewardsCopy } from '@/shared/i18n/rewards';
export function AccountPage() {
  const { user } = useAuth();
  return user ? <PersonalProfile key={user.id} userId={user.id} /> : null;
}
function PersonalProfile({ userId }: { userId: string }) {
  const { profile, setProfile } = useProfile();
  const { language, t } = useAppLanguage();
  const copy = getProfileCopy(language),
    home = getHomeCopy(language);
  const petCopy = getMissionCopy(language);
  const [petAvatar, setSelectedPet] = useState<PetAvatar | null>(null);
  const [pets, setPets] = useState<Pet[]>([]);
  const [picker, setPicker] = useState(false);
  const [avatarReady, setAvatarReady] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(null),
    [stats, setStats] = useState<LearningStats | null>(null),
    [today, setToday] = useState<number | null>(null);
  const [error, setError] = useState(''),
    [revision, setRevision] = useState(0),
    [busy, setBusy] = useState(false),
    [editing, setEditing] = useState(false),
    [name, setName] = useState('');
  const [goal, setGoal] = useState(() => readGoal(userId));
  const input = useRef<HTMLInputElement>(null),
    lock = useRef(false);
  useEffect(() => {
    let live = true;
    Promise.allSettled([
      getAvatar(userId),
      getLearningStats(),
      getTodayReviewed(userId),
      getPetAvatar(),
      getZoo(),
    ]).then(([photo, learning, daily, chosenPet, zoo]) => {
      if (!live) return;
      setAvatarReady(chosenPet.status === 'fulfilled' && zoo.status === 'fulfilled');
      if (chosenPet.status === 'fulfilled') setSelectedPet(chosenPet.value);
      if (zoo.status === 'fulfilled') setPets(zoo.value.pets);
      if (photo.status === 'fulfilled') setAvatar(photo.value);
      if (learning.status === 'fulfilled') setStats(learning.value);
      if (daily.status === 'fulfilled') setToday(daily.value);
      setError(
        [photo, learning, daily, chosenPet, zoo].some((r) => r.status === 'rejected')
          ? t.errors.loadData
          : '',
      );
    });
    return () => {
      live = false;
    };
  }, [userId, revision, t.errors.loadData]);
  async function photo(file?: File) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      if (file) {
        setAvatar(await uploadAvatar(userId, file));
        await setPetAvatar(null);
        setSelectedPet(null);
      } else {
        await removeAvatar(userId);
        setAvatar(null);
      }
    } catch {
      setError(copy.photoError);
    } finally {
      setBusy(false);
      lock.current = false;
    }
  }
  async function choosePet(pet: PetAvatar | null) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      await setPetAvatar(pet?.id ?? null);
      setSelectedPet(pet);
      setPicker(false);
    } catch {
      setError(t.errors.saveProgress);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function saveName() {
    if (lock.current) return;
    if (name.trim().length < 2) {
      setError(t.account.nicknameTooShort);
      return;
    }
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      setProfile(await updateProfile(userId, { nickname: name }));
      setEditing(false);
    } catch {
      setError(t.errors.saveProgress);
    } finally {
      setBusy(false);
      lock.current = false;
    }
  }
  return (
    <main
      className="mx-auto w-full max-w-3xl space-y-5 px-4 py-5 sm:px-6 sm:py-8"
      dir={language === 'ar' ? 'rtl' : undefined}
    >
      <ProfileTabs />
      {error && (
        <div role="alert" className="rounded-xl border border-destructive/30 p-3 text-sm">
          {error}
          <Button variant="ghost" onClick={() => setRevision((v) => v + 1)}>
            {t.test.tryAgain}
          </Button>
        </div>
      )}
      <section className="relative overflow-hidden rounded-3xl border border-brand/10 bg-gradient-to-br from-brand/15 via-card to-emerald-500/10 p-6 text-center">
        <div className="relative mx-auto w-fit">
          <div className="flex size-28 items-center justify-center overflow-hidden rounded-full border-4 border-background bg-brand/10 shadow-sm">
            {petAvatar ? (
              <span role="img" aria-label={petAvatar.name} className="size-full">
                <AnimalIllustration art={petAvatar.art} portrait />
              </span>
            ) : avatar ? (
              <img
                src={avatar}
                alt={profile?.nickname ?? home.profile}
                className="size-full object-cover"
                onError={() => setAvatar(null)}
              />
            ) : (
              <UserRound className="size-12 text-brand" strokeWidth={1.5} />
            )}
          </div>
          <button
            type="button"
            aria-label={copy.photo}
            disabled={busy}
            onClick={() => input.current?.click()}
            className="absolute -bottom-1 -right-1 flex size-11 items-center justify-center rounded-full border-4 border-background bg-brand text-brand-foreground disabled:opacity-50"
          >
            <Camera className="size-4" />
          </button>
        </div>
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label={copy.photo}
          disabled={busy}
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void photo(file);
          }}
        />
        {editing ? (
          <form
            className="mx-auto mt-4 max-w-sm space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              void saveName();
            }}
          >
            <Input
              aria-label={t.account.nickname}
              value={name}
              onChange={(e) => setName(e.target.value)}
              minLength={2}
              maxLength={60}
              required
              autoComplete="nickname"
              disabled={busy}
            />
            <div className="flex justify-center gap-2">
              <Button disabled={busy}>{t.common.saveChanges}</Button>
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={() => setEditing(false)}
              >
                {t.common.cancel}
              </Button>
            </div>
          </form>
        ) : (
          <div className="mt-4 flex items-center justify-center gap-1">
            <h1 className="min-w-0 break-words text-2xl font-bold">
              {profile?.nickname ?? t.common.loading}
            </h1>
            <button
              aria-label={copy.editName}
              disabled={!profile || busy}
              onClick={() => {
                setName(profile?.nickname ?? '');
                setEditing(true);
              }}
              className="flex size-11 shrink-0 items-center justify-center rounded-full text-brand hover:bg-brand/10"
            >
              <Pencil className="size-4" />
            </button>
          </div>
        )}
        <p className="mt-1 text-sm text-muted-foreground">{copy.subtitle}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-1">
          <Button variant="ghost" disabled={busy} onClick={() => input.current?.click()}>
            {busy ? t.account.saving : copy.photo}
          </Button>
          {avatar && (
            <Button variant="ghost" disabled={busy} onClick={() => void photo()}>
              {copy.removePhoto}
            </Button>
          )}
        </div>
        <Button
          variant="outline"
          className="my-3"
          disabled={busy || !avatarReady}
          aria-expanded={picker}
          onClick={() => setPicker((v) => !v)}
        >
          <PawPrint className="size-4" />
          {petCopy.animal}
        </Button>
        {petAvatar && (
          <Button variant="ghost" disabled={busy} onClick={() => void choosePet(null)}>
            {petCopy.photo}
          </Button>
        )}
        {picker && (
          <div className="mb-4 rounded-2xl bg-background/70 p-3">
            {pets.length === 0 ? (
              <Link to="/app/zoo" className="text-sm text-brand">
                {petCopy.empty} →
              </Link>
            ) : (
              <div role="group" aria-label={petCopy.animal} className="grid grid-cols-3 gap-2">
                {pets.map((pet) => (
                  <button
                    key={pet.id}
                    type="button"
                    disabled={busy}
                    aria-pressed={petAvatar?.id === pet.id}
                    onClick={() => void choosePet(pet)}
                    className={`min-w-0 rounded-2xl border p-2 ${petAvatar?.id === pet.id ? 'border-brand bg-brand/10' : 'border-transparent hover:bg-brand/5'}`}
                  >
                    <span className="mx-auto block max-w-20 overflow-hidden rounded-full">
                      <AnimalIllustration art={pet.art} portrait />
                    </span>
                    <span className="mt-1 block break-words text-xs font-medium">{pet.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <p className="mx-auto max-w-xs text-[11px] leading-4 text-muted-foreground">
          {copy.photoHint}
        </p>
      </section>
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-bold">{home.title}</h2>
          <Link to="/app/progress" className="flex min-h-11 items-center text-sm text-brand">
            {t.account.openProgress} →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: t.progress.words, value: stats?.words },
            { label: t.progress.wordsStudied, value: stats?.studiedWords },
            { label: t.progress.accuracy, value: stats ? `${stats.accuracy}%` : undefined },
            { label: t.progress.answers, value: stats?.answers },
          ].map((item, i) => (
            <div
              key={item.label}
              className={`rounded-2xl border p-4 ${i % 2 ? 'border-emerald-500/15 bg-emerald-500/5' : 'border-brand/15 bg-brand/5'}`}
            >
              <p className="text-3xl font-bold tabular-nums">{item.value ?? '—'}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.label}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-3xl border border-border/60 bg-card p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-bold">
            <Target className="size-5 text-brand" />
            {home.goal}
          </h2>
          <span className="font-bold text-emerald-700 dark:text-emerald-300">
            {today ?? '—'} / {goal}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={home.goal}
          aria-valuemin={0}
          aria-valuemax={goal}
          aria-valuenow={today === null ? undefined : Math.min(today, goal)}
          className="mt-4 h-2.5 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-emerald-500"
            style={{ width: `${Math.min(100, ((today ?? 0) / goal) * 100)}%` }}
          />
        </div>
        <p className="mt-3 text-sm leading-5 text-muted-foreground">
          {today !== null && today >= goal ? (
            <>
              <Check className="inline size-4 text-emerald-600" /> {home.goalDone}
            </>
          ) : (
            home.goalHint
          )}
        </p>
        <div role="group" aria-label={home.goal} className="mt-4 grid grid-cols-3 gap-2">
          {[5, 10, 20].map((value) => (
            <button
              key={value}
              aria-pressed={goal === value}
              onClick={() => {
                setGoal(value);
                try {
                  localStorage.setItem(`movanua:daily-goal:${userId}`, String(value));
                } catch {
                  /* Session preference still works. */
                }
              }}
              className={`min-h-12 rounded-xl border text-sm font-bold ${goal === value ? 'border-brand/40 bg-brand/10 text-brand' : 'border-border/60 hover:bg-muted'}`}
            >
              {value}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">{home.goalDevice}</p>
      </section>
      <ActivityCalendar />
      <MissionsCard />
      <AchievementsCard />
      <section>
        <h2 className="mb-3 font-bold">{copy.world}</h2>
        <div className="space-y-2">
          {[
            { to: '/app/tree', label: getTreeCopy(language).title, Icon: Leaf },
            { to: '/app/zoo', label: getZooCopy(language).title, Icon: PawPrint },
            { to: '/app/rewards', label: getRewardsCopy(language).title, Icon: Trophy },
          ].map(({ to, label, Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex min-h-14 items-center gap-3 rounded-2xl border border-brand/10 bg-card px-4 font-semibold hover:bg-brand/5"
            >
              <Icon className="size-5 text-brand" />
              <span className="flex-1">{label}</span>
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
