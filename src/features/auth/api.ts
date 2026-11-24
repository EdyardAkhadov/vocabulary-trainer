import { PASSWORD_RESET_PATH, supabase } from '@/lib/supabase';
import type { AppLanguage } from '@/shared/i18n/translations';
import { LEGAL_VERSION } from '@/shared/legal/content';

export async function signUp(
  email: string,
  password: string,
  nickname: string,
  appLanguage: AppLanguage,
) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        nickname: nickname.trim(),
        app_language: appLanguage,
        legal_accepted_at: new Date().toISOString(),
        terms_version: LEGAL_VERSION,
        privacy_version: LEGAL_VERSION,
      },
    },
  });

  if (error) {
    throw error;
  }

  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw error;
  }

  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
}
export async function updateEmail(email: string) {
  const { data, error } = await supabase.auth.updateUser({
    email: email.trim(),
  });

  if (error) {
    throw error;
  }

  return data;
}

export async function updatePassword(currentPassword: string, newPassword: string) {
  const { data, error } = await supabase.auth.updateUser({
    password: newPassword,
    current_password: currentPassword,
  });

  if (error) {
    throw error;
  }

  return data;
}

export async function requestPasswordReset(email: string) {
  const redirectTo = `${window.location.origin}${PASSWORD_RESET_PATH}`;

  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo,
  });

  if (error) {
    throw error;
  }
}
