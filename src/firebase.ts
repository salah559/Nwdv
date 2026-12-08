import { getAnalytics, isSupported as isAnalyticsSupported, type Analytics } from 'firebase/analytics';
import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { Lang, ProjectCaseStudy } from './data/novawebData';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

export const BOOTSTRAPPED_ADMIN_EMAIL = (
  import.meta.env.VITE_ADMIN_EMAIL || 'bouazzasalah120120@gmail.com'
)
  .trim()
  .toLowerCase();

export const app = initializeApp(firebaseConfig);

const databaseId = import.meta.env.VITE_FIREBASE_DATABASE_ID?.trim();
export const db = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
export const auth = getAuth(app);

export let analytics: Analytics | null = null;
if (typeof window !== 'undefined' && firebaseConfig.measurementId) {
  isAnalyticsSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      // Analytics unsupported in restricted browser environments
    });
}

setPersistence(auth, browserLocalPersistence).catch(() => {
  // Fallback gracefully if third-party storage is restricted in embedded preview
});

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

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
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export type InquiryStatus = 'new' | 'in_review' | 'contacted' | 'completed' | 'archived';

export interface ProjectInquiryInput {
  name: string;
  contactInfo: string;
  packageName: string;
  message: string;
  lang: Lang;
}

export interface ProjectInquiryRecord extends ProjectInquiryInput {
  id: string;
  status: InquiryStatus;
  adminNote: string;
  source: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface AdminUserRecord {
  id: string;
  email: string;
  role: 'admin';
  addedBy: string;
  createdAt: Timestamp | null;
}

export interface PortfolioProjectInput {
  title: string;
  category: string;
  description: string;
  image: string;
  gallery: string[];
  liveUrl: string;
  domainLabel: string;
  year: string;
  deliverables: string[];
  stack: string[];
  featuredOnHome: boolean;
  published: boolean;
  sortOrder: number;
}

export interface PortfolioProjectRecord extends ProjectCaseStudy {
  featuredOnHome: boolean;
  published: boolean;
  sortOrder: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export async function submitProjectInquiry(input: ProjectInquiryInput): Promise<string> {
  const path = 'inquiries';
  const payload = {
    name: input.name.trim().slice(0, 120),
    contactInfo: input.contactInfo.trim().slice(0, 160),
    packageName: (input.packageName.trim() || 'Novaweb Custom').slice(0, 120),
    message: input.message.trim().slice(0, 2500),
    lang: input.lang,
    status: 'new' as const,
    adminNote: '',
    source: 'website_request_page',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, path), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function signInWithGoogleAdmin(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export async function checkIsUserAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified || !user.email) return false;
  const emailLower = user.email.trim().toLowerCase();
  if (emailLower === BOOTSTRAPPED_ADMIN_EMAIL) {
    return true;
  }

  const path = `admins/${emailLower}`;
  try {
    const snap = await getDoc(doc(db, 'admins', emailLower));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      return false;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeInquiries(
  onData: (items: ProjectInquiryRecord[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'inquiries';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const records: ProjectInquiryRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name ?? ''),
          contactInfo: String(data.contactInfo ?? ''),
          packageName: String(data.packageName ?? ''),
          message: String(data.message ?? ''),
          lang: (data.lang === 'en' || data.lang === 'fr' ? data.lang : 'ar') as Lang,
          status: (['new', 'in_review', 'contacted', 'completed', 'archived'].includes(String(data.status))
            ? data.status
            : 'new') as InquiryStatus,
          adminNote: String(data.adminNote ?? ''),
          source: String(data.source ?? 'website_request_page'),
          createdAt: (data.createdAt as Timestamp | null) ?? null,
          updatedAt: (data.updatedAt as Timestamp | null) ?? null,
        };
      });
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function updateInquiryAdmin(
  inquiryId: string,
  updates: { status: InquiryStatus; adminNote: string },
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      status: updates.status,
      adminNote: updates.adminNote.trim().slice(0, 1500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryAdmin(inquiryId: string): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listAdmins(): Promise<AdminUserRecord[]> {
  const path = 'admins';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        email: String(data.email ?? d.id),
        role: 'admin',
        addedBy: String(data.addedBy ?? ''),
        createdAt: (data.createdAt as Timestamp | null) ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminByEmail(email: string): Promise<void> {
  const cleanEmail = email.trim().toLowerCase();
  if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(cleanEmail)) {
    throw new Error('Invalid email address');
  }

  const path = `admins/${cleanEmail}`;
  try {
    await setDoc(doc(db, 'admins', cleanEmail), {
      email: cleanEmail.slice(0, 160),
      role: 'admin',
      addedBy: auth.currentUser?.uid ?? BOOTSTRAPPED_ADMIN_EMAIL,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAdminByEmail(emailId: string): Promise<void> {
  const cleanEmail = emailId.trim().toLowerCase();
  const path = `admins/${cleanEmail}`;
  try {
    await deleteDoc(doc(db, 'admins', cleanEmail));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function mapProjectDoc(id: string, data: Record<string, unknown>): PortfolioProjectRecord {
  const image = String(data.image ?? '/projects/nilvia.png');
  const rawGallery = Array.isArray(data.gallery) ? data.gallery.map((g) => String(g)) : [];
  return {
    id,
    title: String(data.title ?? ''),
    category: String(data.category ?? ''),
    description: String(data.description ?? ''),
    image,
    gallery: rawGallery.length > 0 ? rawGallery : [image],
    liveUrl: String(data.liveUrl ?? 'https://novawebdv.com'),
    domainLabel: String(data.domainLabel ?? 'novawebdv.com'),
    year: String(data.year ?? '2026'),
    deliverables: Array.isArray(data.deliverables) ? data.deliverables.map((d) => String(d)) : [],
    stack: Array.isArray(data.stack) ? data.stack.map((s) => String(s)) : [],
    featuredOnHome: Boolean(data.featuredOnHome),
    published: data.published !== false,
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 99,
    createdAt: (data.createdAt as Timestamp | null) ?? null,
    updatedAt: (data.updatedAt as Timestamp | null) ?? null,
  };
}

export function subscribePublishedProjects(
  onData: (projects: PortfolioProjectRecord[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const path = 'projects';
  const q = query(collection(db, path), where('published', '==', true), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapProjectDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => a.sortOrder - b.sortOrder);
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error instanceof Error ? error : new Error(String(error)));
      }
    },
  );
}

export function subscribeAllProjectsAdmin(
  onData: (projects: PortfolioProjectRecord[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'projects';
  const q = query(collection(db, path), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapProjectDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => a.sortOrder - b.sortOrder);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

function sanitizeProjectPayload(input: PortfolioProjectInput) {
  const cleanImage = input.image.trim().slice(0, 600) || '/projects/nilvia.png';
  const rawGallery = input.gallery.map((g) => g.trim().slice(0, 600)).filter(Boolean);
  const gallery = (rawGallery.length > 0 ? rawGallery : [cleanImage]).slice(0, 8);
  const deliverables = input.deliverables
    .map((d) => d.trim().slice(0, 140))
    .filter(Boolean)
    .slice(0, 10);
  const stack = input.stack
    .map((s) => s.trim().slice(0, 60))
    .filter(Boolean)
    .slice(0, 12);
  const liveUrl = input.liveUrl.trim().slice(0, 300) || 'https://novawebdv.com';
  const domainFallback = liveUrl.replace(/^https?:\/\/(www\.)?/i, '').split('/')[0] || 'novawebdv.com';

  return {
    title: input.title.trim().slice(0, 120),
    category: input.category.trim().slice(0, 80) || 'Web Project',
    description: input.description.trim().slice(0, 1500),
    image: cleanImage,
    gallery,
    liveUrl,
    domainLabel: (input.domainLabel.trim() || domainFallback).slice(0, 120),
    year: (input.year.trim() || '2026').slice(0, 12),
    deliverables,
    stack,
    featuredOnHome: Boolean(input.featuredOnHome),
    published: Boolean(input.published),
    sortOrder: Number.isFinite(input.sortOrder) ? input.sortOrder : 1,
  };
}

export async function createProjectAdmin(input: PortfolioProjectInput): Promise<string> {
  const path = 'projects';
  const clean = sanitizeProjectPayload(input);
  try {
    const docRef = await addDoc(collection(db, path), {
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProjectAdmin(
  projectId: string,
  input: PortfolioProjectInput,
): Promise<void> {
  const path = `projects/${projectId}`;
  const clean = sanitizeProjectPayload(input);
  try {
    await updateDoc(doc(db, 'projects', projectId), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProjectAdmin(projectId: string): Promise<void> {
  const path = `projects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
