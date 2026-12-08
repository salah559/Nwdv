import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, getDocs, collection, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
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

  // Valid public submission succeeds
  await assertSucceeds(setDoc(doc(anonDb, 'inquiries', 'inq_001'), validPayload));

  // Dirty Dozen checks
  await assertFails(getDoc(doc(anonDb, 'inquiries', 'inq_001'))); // 1. Unauthenticated PII read
  await assertFails(getDocs(collection(nonAdminDb, 'inquiries'))); // 2. Signed-in non-admin PII list
  await assertFails(getDoc(doc(spoofedAdminDb, 'inquiries', 'inq_001'))); // 3. Unverified email spoof
  await assertFails(setDoc(doc(anonDb, 'inquiries', 'inq_002'), { ...validPayload, isAdmin: true })); // 4. Ghost field
  await assertFails(setDoc(doc(anonDb, 'inquiries', 'inq_003'), { ...validPayload, status: 'completed' })); // 5. Status spoof
  await assertFails(setDoc(doc(anonDb, 'inquiries', 'inq_004'), { ...validPayload, adminNote: 'Fake note' })); // 6. AdminNote spoof
  await assertFails(setDoc(doc(anonDb, 'inquiries', 'inq_005'), { ...validPayload, createdAt: new Date(0) })); // 7. Backdated timestamp
  await assertFails(setDoc(doc(anonDb, 'inquiries', 'inq_006'), { ...validPayload, message: 'x'.repeat(3000) })); // 8. Oversized payload
  await assertFails(setDoc(doc(anonDb, 'inquiries', 'a'.repeat(200)), validPayload)); // 9. ID poisoning
  await assertFails(setDoc(doc(nonAdminDb, 'admins', 'user_123'), {
    email: 'visitor@example.com',
    role: 'admin',
    addedBy: 'user_123',
    createdAt: serverTimestamp(),
  })); // 10. Self-assigned admin
  await assertFails(updateDoc(doc(adminDb, 'inquiries', 'inq_001'), { message: 'Tampered', updatedAt: serverTimestamp() })); // 11. Immutable client message
  await assertFails(deleteDoc(doc(adminDb, 'admins', 'admin_1'))); // 12. Self-delete admin

  // Valid admin read, update & delete succeed
  await assertSucceeds(getDocs(collection(adminDb, 'inquiries')));
  await assertSucceeds(updateDoc(doc(adminDb, 'inquiries', 'inq_001'), {
    status: 'in_review',
    adminNote: 'Followed up via WhatsApp',
    updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(deleteDoc(doc(adminDb, 'inquiries', 'inq_001')));

  await testEnv.cleanup();
}
