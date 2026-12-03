import { SITE } from '../content/site';

/**
 * Enregistre une demande (Firestore) mais abandonne si la base ne répond pas à temps.
 * Sans ce délai, l'envoi peut rester bloqué indéfiniment quand la base est indisponible.
 */
export const withTimeout = <T,>(p: Promise<T>, ms = 8000): Promise<T> =>
  Promise.race([p, new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);

/** Lien WhatsApp vers le secrétariat, avec le message du parent déjà rédigé. */
export const whatsappWithText = (text: string) => `${SITE.whatsappHref}?text=${encodeURIComponent(text)}`;
