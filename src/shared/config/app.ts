export const SITE_NAME = 'MovaNua';
export const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL?.trim() ?? '';
export const SITE_URL = import.meta.env.VITE_SITE_URL?.trim().replace(/\/$/, '') || 'https://movanua.com';
export const SOCIAL_IMAGE_URL = import.meta.env.VITE_SOCIAL_IMAGE_URL?.trim() || `${SITE_URL}/vocab_favicon.png`;
