/**
 * Authentification de l'administration : connexion avec un compte Google.
 * - Aucun mot de passe n'est écrit dans le code ni enregistré dans la base.
 * - Accès : administrateurs principaux (OWNER_EMAILS dans src/firebase.ts)
 *   et membres ajoutés dans la page « Utilisateurs » (collection `staff`, id = email).
 * - Les règles firestore.rules appliquent les mêmes droits côté serveur.
 */
import { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { auth, getUserRole } from '../firebase';

export interface Session { user: User; role: 'admin' | 'editor'; permissions: string[] }

const MESSAGES: Record<string, string> = {
  'auth/popup-closed-by-user': 'Connexion annulée.',
  'auth/cancelled-popup-request': 'Connexion annulée.',
  'auth/popup-blocked': 'La fenêtre de connexion a été bloquée par le navigateur. Autorisez les fenêtres pop-up pour ce site, puis réessayez.',
  'auth/unauthorized-domain': 'Ce domaine n’est pas autorisé dans Firebase (Authentication → Paramètres → Domaines autorisés).',
  'auth/network-request-failed': 'Connexion impossible : vérifiez votre accès à Internet.',
};

export const loginWithGoogle = async (): Promise<Session> => {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  let user: User;
  try {
    user = (await signInWithPopup(auth, provider)).user;
  } catch (e: any) {
    throw new Error(MESSAGES[e?.code] || e?.message || 'Connexion impossible.');
  }
  const r = await getUserRole(user);
  if (!r) {
    const email = user.email;
    await signOut(auth);
    throw new Error(`Le compte ${email} n’a pas accès à l’administration. Demandez à un administrateur de vous ajouter dans « Utilisateurs ».`);
  }
  return { user, role: r.role, permissions: r.permissions || [] };
};

export const logout = () => signOut(auth);

export const watchSession = (cb: (s: Session | null) => void) =>
  onAuthStateChanged(auth, async (user) => {
    if (!user) return cb(null);
    const r = await getUserRole(user);
    cb(r ? { user, role: r.role, permissions: r.permissions || [] } : null);
  });
