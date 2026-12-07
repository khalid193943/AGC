import { initializeApp } from 'firebase/app';
import { getAuth, User } from 'firebase/auth';
import { getFirestore, initializeFirestore, doc, getDocFromServer, getDoc, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase SDK
const app = initializeApp(firebaseConfig);

// Use the named database if provided in the config
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  experimentalAutoDetectLongPolling: true
}, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);

/**
 * Administrateurs principaux : accès permanent, avec leur compte Google (email vérifié).
 * Les autres membres de l'équipe sont ajoutés depuis l'admin (page « Utilisateurs », collection `staff`).
 * À garder identique à la liste `isOwner()` de firestore.rules.
 */
export const OWNER_EMAILS = ['khalid.lagouiti@gmail.com'];

/**
 * Rôle d'un utilisateur connecté : admin, éditeur, ou aucun accès (null).
 * Aucun mot de passe n'est stocké dans le code ni dans la base.
 */
export async function getUserRole(user: User | null): Promise<{ role: 'admin' | 'editor'; permissions?: string[] } | null> {
  if (!user || !user.email || !user.emailVerified) return null;
  const email = user.email.toLowerCase();
  if (OWNER_EMAILS.includes(email)) return { role: 'admin', permissions: [] };
  try {
    const snap = await getDoc(doc(db, 'staff', email));
    if (snap.exists()) {
      const data = snap.data();
      if (data.role === 'admin' || data.role === 'editor') return { role: data.role, permissions: data.permissions || [] };
    }
    return null;
  } catch (err: any) {
    console.warn('Rôle introuvable (Firestore indisponible ?)', err);
    return null;
  }
}

/**
 * Check if a user has admin privileges.
 */
export async function checkAdminStatus(user: User | null): Promise<boolean> {
  const result = await getUserRole(user);
  return result !== null && (result.role === 'admin' || result.role === 'editor');
}

// Operation types for error handling
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

/**
 * Standard error handler for Firestore operations to provide diagnostic info.
 */
export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Standard error handler for Storage operations.
 */
export function getStorageErrorMessage(error: any): string {
  if (!error || !error.code) return "Une erreur inconnue est survenue.";
  
  switch (error.code) {
    case 'storage/unauthorized':
      return "Vous n'avez pas l'autorisation d'effectuer cette action.";
    case 'storage/canceled':
      return "L'upload a été annulé.";
    case 'storage/quota-exceeded':
      return "Le quota de stockage est dépassé. Veuillez contacter l'administrateur.";
    case 'storage/unauthenticated':
      return "Veuillez vous reconnecter pour continuer.";
    case 'storage/retry-limit-exceeded':
      return "Le délai d'attente est dépassé. Vérifiez votre connexion internet.";
    case 'storage/invalid-checksum':
      return "Le fichier est corrompu ou a été modifié pendant l'envoi. Veuillez réessayer.";
    case 'storage/cannot-slice-blob':
      return "Impossible de lire le fichier. Il est peut-être corrompu ou inaccessible.";
    case 'storage/server-file-wrong-size':
      return "Le fichier reçu par le serveur a une taille incorrecte. Veuillez réessayer.";
    default:
      return "Erreur lors de l'upload. Vérifiez votre connexion internet ou la validité du fichier.";
  }
}


