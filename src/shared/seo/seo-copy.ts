import { extraSeoCopy } from './seo-copy-extra';

import type { AppLanguage } from '@/shared/i18n/translations';

export type SeoCopy = {
  home: { title: string; description: string };
  login: { title: string; description: string };
  register: { title: string; description: string };
  forgotPassword: { title: string; description: string };
  resetPassword: { title: string; description: string };
  app: { title: string; description: string };
};

const baseSeoCopy: Partial<Record<AppLanguage, SeoCopy>> & { en: SeoCopy } = {
  en: {
    home: {
      title: 'MovaNua — Learn Vocabulary with AI Flashcards and Tests',
      description:
        'Build your personal dictionary with MovaNua. Add words with AI, organize them by topic, and practise with flashcards, dictation and vocabulary tests.',
    },
    login: {
      title: 'Sign in | MovaNua',
      description: 'Sign in to MovaNua and continue learning your vocabulary.',
    },
    register: {
      title: 'Create account | MovaNua',
      description: 'Create a MovaNua account and start learning vocabulary with flashcards and tests.',
    },
    forgotPassword: {
      title: 'Reset password | MovaNua',
      description: 'Request a password reset link for your MovaNua account.',
    },
    resetPassword: {
      title: 'Create new password | MovaNua',
      description: 'Create a new password for your MovaNua account.',
    },
    app: {
      title: 'MovaNua App',
      description: 'Your private MovaNua learning workspace.',
    },
  },
  ru: {
    home: {
      title: 'MovaNua — учите слова с карточками и тестами',
      description:
        'Учите слова с собственными карточками, тестами и отслеживанием прогресса. Создавайте языковые пары, темы и коллекции слов в MovaNua.',
    },
    login: {
      title: 'Войти | MovaNua',
      description: 'Войдите в MovaNua и продолжайте изучать слова.',
    },
    register: {
      title: 'Создать аккаунт | MovaNua',
      description: 'Создайте аккаунт MovaNua и начните учить слова с карточками и тестами.',
    },
    forgotPassword: {
      title: 'Восстановить пароль | MovaNua',
      description: 'Получите ссылку для восстановления пароля аккаунта MovaNua.',
    },
    resetPassword: {
      title: 'Новый пароль | MovaNua',
      description: 'Создайте новый пароль для аккаунта MovaNua.',
    },
    app: {
      title: 'Приложение MovaNua',
      description: 'Ваше личное пространство для изучения слов в MovaNua.',
    },
  },
  uk: {
    home: {
      title: 'MovaNua — вивчайте слова з картками й тестами',
      description:
        'Вивчайте слова з власними картками, тестами та відстеженням прогресу. Створюйте мовні пари, теми й колекції слів у MovaNua.',
    },
    login: {
      title: 'Увійти | MovaNua',
      description: 'Увійдіть у MovaNua і продовжуйте вивчати слова.',
    },
    register: {
      title: 'Створити акаунт | MovaNua',
      description: 'Створіть акаунт MovaNua і почніть вивчати слова з картками та тестами.',
    },
    forgotPassword: {
      title: 'Відновити пароль | MovaNua',
      description: 'Отримайте посилання для відновлення пароля акаунта MovaNua.',
    },
    resetPassword: {
      title: 'Новий пароль | MovaNua',
      description: 'Створіть новий пароль для акаунта MovaNua.',
    },
    app: {
      title: 'Застосунок MovaNua',
      description: 'Ваш приватний простір для вивчення слів у MovaNua.',
    },
  },
  de: {
    home: {
      title: 'MovaNua — Vokabeln mit Karteikarten und Tests lernen',
      description:
        'Lerne Vokabeln mit eigenen Karteikarten, Tests und Fortschrittsanzeige. Erstelle Sprachpaare, Themen und Wortsammlungen mit MovaNua.',
    },
    login: {
      title: 'Anmelden | MovaNua',
      description: 'Melde dich bei MovaNua an und lerne weiter Vokabeln.',
    },
    register: {
      title: 'Konto erstellen | MovaNua',
      description: 'Erstelle ein MovaNua-Konto und lerne Vokabeln mit Karteikarten und Tests.',
    },
    forgotPassword: {
      title: 'Passwort zurücksetzen | MovaNua',
      description: 'Fordere einen Link zum Zurücksetzen deines MovaNua-Passworts an.',
    },
    resetPassword: {
      title: 'Neues Passwort | MovaNua',
      description: 'Erstelle ein neues Passwort für dein MovaNua-Konto.',
    },
    app: {
      title: 'MovaNua App',
      description: 'Dein privater Lernbereich in MovaNua.',
    },
  },
  es: {
    home: {
      title: 'MovaNua — aprende vocabulario con tarjetas y tests',
      description:
        'Aprende vocabulario con tarjetas personalizadas, tests y seguimiento del progreso. Crea pares de idiomas, temas y colecciones de palabras con MovaNua.',
    },
    login: {
      title: 'Iniciar sesión | MovaNua',
      description: 'Inicia sesión en MovaNua y continúa aprendiendo vocabulario.',
    },
    register: {
      title: 'Crear cuenta | MovaNua',
      description: 'Crea una cuenta de MovaNua y empieza a aprender vocabulario con tarjetas y tests.',
    },
    forgotPassword: {
      title: 'Restablecer contraseña | MovaNua',
      description: 'Solicita un enlace para restablecer la contraseña de tu cuenta de MovaNua.',
    },
    resetPassword: {
      title: 'Nueva contraseña | MovaNua',
      description: 'Crea una nueva contraseña para tu cuenta de MovaNua.',
    },
    app: {
      title: 'Aplicación MovaNua',
      description: 'Tu espacio privado de aprendizaje en MovaNua.',
    },
  },
};

export const seoCopy: Partial<Record<AppLanguage, SeoCopy>> & { en: SeoCopy } = {
  ...baseSeoCopy,
  ...extraSeoCopy,
};
