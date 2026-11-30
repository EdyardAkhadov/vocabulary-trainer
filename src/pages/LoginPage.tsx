import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router';

import { useAuth } from '@/app/providers/AuthProvider';
import { Button } from '@/components/ui/button';
import { PublicMobileMenu } from '@/features/legal/PublicMobileMenu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signIn } from '@/features/auth/api';
import { detectBrowserLanguage } from '@/shared/i18n/detect-language';
import { translations, type AppLanguage } from '@/shared/i18n/translations';

export function LoginPage() {
  const { user, isLoading } = useAuth();

  const [language] = useState<AppLanguage>(detectBrowserLanguage);
  const t = translations[language];

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const [email, setEmail] = useState('');

  const [password, setPassword] = useState('');

  const [error, setError] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isLoading) {
    return (
      <main className="flex min-h-dvh items-center justify-center">
        <p className="text-sm text-muted-foreground">{t.common.loading}</p>
      </main>
    );
  }

  if (user) {
    return <Navigate to="/app" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError(null);

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setError(t.validation.emailPasswordRequired);
      return;
    }

    try {
      setIsSubmitting(true);

      await signIn(trimmedEmail, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.signIn);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted/30 px-4 py-6 sm:p-6">
      <PublicMobileMenu className="fixed right-4 top-4 z-50" languageOverride={language} />
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <img src="/vocab_logo.png" alt="MovaNua" className="h-12 w-auto sm:h-14" />
        </div>

        <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-8">
          <div className="text-center">
            <h1 className="text-2xl font-semibold">{t.auth.welcomeBack}</h1>

            <p className="mt-2 text-sm text-muted-foreground">{t.auth.signInDescription}</p>
          </div>

          {error && (
            <div className="mt-6 rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="login-email">{t.auth.email}</Label>

              <Input
                id="login-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-4">
                <Label htmlFor="login-password">{t.auth.password}</Label>

                <Link
                  to="/forgot-password"
                  className="text-sm text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
                >
                  {t.auth.forgotPassword}
                </Link>
              </div>

              <Input
                id="login-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                disabled={isSubmitting}
              />
            </div>

            <Button type="submit" className="min-h-11 w-full" disabled={isSubmitting}>
              {isSubmitting ? t.auth.signingIn : t.auth.signIn}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t.auth.noAccount}{' '}
            <Link
              to="/register"
              className="font-medium text-foreground underline underline-offset-4"
            >
              {t.auth.signUp}
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
