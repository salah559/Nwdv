import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';
import { readFileSync } from 'node:fs';

let testEnv: RulesTestEnvironment;

export async function runInquiryAndAdminRulesTests() {
  testEnv = await initializeTestEnvironment({
    projectId: 'novaweb-security-test',
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
    },
  });

  const anonDb = testEnv.unauthenticatedContext().firestore();
  const nonAdminDb = testEnv.authenticatedContext('user_123', { email: 'visitor@example.com', email_verified: true }).firestore();
  const spoofedAdminDb = testEnv.authenticatedContext('spoof_1', { email: 'bouazzasalah120120@gmail.com', email_verified: false }).firestore();
  const adminDb = testEnv.authenticatedContext('admin_1', { email: 'bouazzasalah120120@gmail.com', email_verified: true }).firestore();

  const validPayload = {
    name: 'Karim Mansouri',
    contactInfo: '+213661223344',
    packageName: 'Business Website',
    message: 'Need a bilingual company website with CMS.',
    lang: 'ar',
    status: 'new',
    adminNote: '',
    source: 'website_contact_form',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await assertSucceeds(setDoc(doc(anonDb, 'inquiries', 'inq_001'), validPayload));

  // Dirty Dozen checks
  await assertFails(getDoc(doc(anonDb, 'inquiries', 'inq_001')));
  await assertFails(getDocs(collection(nonAdminDb, 'inquiries')));
  await assertFails(getDoc(doc(spoofedAdminDb, 'inquiries', 'inq_001')));
  await assertFails(setDoc(doc(anonDb, 'inquiries', 'inq_002'), { ...validPayload, isAdmin: true }));
  await assertFails(setDoc(doc(anonDb, 'inquiries', 'inq_003'), { ...validPayload, status: 'completed' }));
  await assertFails(setDoc(doc(anonDb, 'inquiries', 'inq_004'), { ...validPayload, adminNote: 'Fake note' }));
  await assertFails(setDoc(doc(anonDb, 'inquiries', 'inq_005'), { ...validPayload, createdAt: new Date(0) }));
  await assertFails(setDoc(doc(anonDb, 'inquiries', 'inq_006'), { ...validPayload, message: 'x'.repeat(3000) }));
  await assertFails(setDoc(doc(nonAdminDb, 'admins', 'visitor@example.com'), {
    email: 'visitor@example.com',
    role: 'admin',
    addedBy: 'user_123',
    createdAt: serverTimestamp(),
  }));
  await assertFails(setDoc(doc(adminDb, 'admins', 'a@b.com'), {
    email: 'other@b.com',
    role: 'admin',
    addedBy: 'admin_1',
    createdAt: serverTimestamp(),
  }));
  await assertFails(setDoc(doc(nonAdminDb, 'projects', 'proj_001'), {
    title: 'Fake',
    category: 'Web',
    description: 'Fake desc',
    image: '/projects/nilvia.png',
    gallery: ['/projects/nilvia.png'],
    liveUrl: 'https://example.com',
    domainLabel: 'example.com',
    year: '2026',
    deliverables: ['Design'],
    stack: ['React'],
    featuredOnHome: true,
    published: true,
    sortOrder: 1,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }));
  await assertFails(deleteDoc(doc(adminDb, 'admins', 'bouazzasalah120120@gmail.com')));

  // Admin email addition & project creation succeed
  await assertSucceeds(setDoc(doc(adminDb, 'admins', 'partner@gmail.com'), {
    email: 'partner@gmail.com',
    role: 'admin',
    addedBy: 'admin_1',
    createdAt: serverTimestamp(),
  }));
  await assertSucceeds(setDoc(doc(adminDb, 'projects', 'proj_001'), {
    title: 'Nilvia',
    category: 'Company Website',
    description: 'Corporate import-export platform.',
    image: '/projects/nilvia.png',
    gallery: ['/projects/nilvia.png'],
    liveUrl: 'https://nilvia.dz',
    domainLabel: 'nilvia.dz',
    year: '2025',
    deliverables: ['UI/UX', 'Development'],
    stack: ['React', 'Tailwind CSS'],
    featuredOnHome: true,
    published: true,
    sortOrder: 1,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(getDocs(query(collection(anonDb, 'projects'), where('published', '==', true))));
  await assertSucceeds(updateDoc(doc(adminDb, 'projects', 'proj_001'), {
    featuredOnHome: false,
    updatedAt: serverTimestamp(),
  }));

  await testEnv.cleanup();
}
