import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Inbox,
  Loader2,
  LogOut,
  Mail,
  MessageCircle,
  Moon,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { Lang } from '../data/novawebData';
import { NOVAWEB_CONTACT } from '../data/novawebData';
import {
  addAdminRecord,
  type AdminUserRecord,
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  checkIsUserAdmin,
  deleteInquiryAdmin,
  type InquiryStatus,
  listAdmins,
  type ProjectInquiryRecord,
  signInWithGoogleAdmin,
  signOutAdmin,
  subscribeInquiries,
  updateInquiryAdmin,
} from '../firebase';
import { NovawebLogo } from './NovawebLogo';

interface AdminDashboardProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  isDark: boolean;
  onToggleDark: () => void;
  onExitAdmin: () => void;
}

type AdminTab = 'inquiries' | 'team';
type StatusFilter = 'all' | InquiryStatus;

interface AdminCopy {
  dir: 'rtl' | 'ltr';
  brand: string;
  adminBadge: string;
  backToSite: string;
  signInTitle: string;
  signInSubtitle: string;
  signInGoogle: string;
  signingIn: string;
  authChecking: string;
  unauthorizedTitle: string;
  unauthorizedBody: string;
  signedInAs: string;
  switchAccount: string;
  signOut: string;
  navInquiries: string;
  navTeam: string;
  kpiTotal: string;
  kpiNew: string;
  kpiActive: string;
  kpiCompleted: string;
  searchPlaceholder: string;
  filterAll: string;
  statuses: Record<InquiryStatus, string>;
  colClient: string;
  colContact: string;
  colPackage: string;
  colLang: string;
  colStatus: string;
  colDate: string;
  colAction: string;
  inspect: string;
  emptyTitle: string;
  emptyBody: string;
  loadingData: string;
  detailTitle: string;
  projectBrief: string;
  adminNoteLabel: string;
  adminNotePlaceholder: string;
  saveChanges: string;
  saving: string;
  saved: string;
  deleteInquiry: string;
  confirmDelete: string;
  cancel: string;
  replyWhatsapp: string;
  replyEmail: string;
  teamTitle: string;
  teamSubtitle: string;
  primaryAdminLabel: string;
  addAdminTitle: string;
  uidPlaceholder: string;
  emailPlaceholder: string;
  addAdminBtn: string;
  teamListEmpty: string;
}

const ADMIN_COPY: Record<Lang, AdminCopy> = {
  ar: {
    dir: 'rtl',
    brand: 'Novaweb',
    adminBadge: 'لوحة التحكم',
    backToSite: 'العودة للموقع',
    signInTitle: 'دخول إدارة Novaweb',
    signInSubtitle: 'سجّل الدخول بحساب Google المصرح لإدارة طلبات المشاريع الواردة وتحديث حالاتها.',
    signInGoogle: 'تسجيل الدخول عبر Google',
    signingIn: 'جاري التحقق...',
    authChecking: 'جاري التحقق من الجلسة...',
    unauthorizedTitle: 'حساب غير مصرح له',
    unauthorizedBody: 'هذا البريد الإلكتروني لا يملك صلاحية الوصول إلى لوحة تحكم Novaweb.',
    signedInAs: 'الحساب الحالي:',
    switchAccount: 'تبديل الحساب',
    signOut: 'تسجيل الخروج',
    navInquiries: 'طلبات المشاريع',
    navTeam: 'صلاحيات الإدارة',
    kpiTotal: 'إجمالي الطلبات',
    kpiNew: 'طلبات جديدة',
    kpiActive: 'قيد المراجعة والتواصل',
    kpiCompleted: 'مشاريع مكتملة',
    searchPlaceholder: 'ابحث بالاسم، الباقة، أو وسيلة التواصل...',
    filterAll: 'الكل',
    statuses: {
      new: 'جديد',
      in_review: 'قيد المراجعة',
      contacted: 'تم التواصل',
      completed: 'مكتمل',
      archived: 'مؤرشف',
    },
    colClient: 'العميل',
    colContact: 'التواصل',
    colPackage: 'الباقة / الخدمة',
    colLang: 'اللغة',
    colStatus: 'الحالة',
    colDate: 'التاريخ',
    colAction: 'عرض',
    inspect: 'تفاصيل',
    emptyTitle: 'لا توجد طلبات مطابقة حالياً',
    emptyBody: 'أي رسالة يرسلها الزوار عبر نموذج «أرسل تفاصيل مشروعك» ستظهر هنا فوراً.',
    loadingData: 'جاري تحميل الطلبات من Firebase...',
    detailTitle: 'تفاصيل طلب المشروع',
    projectBrief: 'وصف المشروع',
    adminNoteLabel: 'ملاحظات المتابعة الداخلية',
    adminNotePlaceholder: 'أضف ملاحظة حول السعر المتفق عليه أو موعد المكالمة...',
    saveChanges: 'حفظ التغييرات',
    saving: 'جاري الحفظ...',
    saved: 'تم الحفظ',
    deleteInquiry: 'حذف الطلب',
    confirmDelete: 'تأكيد الحذف النهائي',
    cancel: 'إلغاء',
    replyWhatsapp: 'تواصل واتساب',
    replyEmail: 'إرسال بريد',
    teamTitle: 'إدارة صلاحيات الأدمن',
    teamSubtitle: 'المسؤول الرئيسي مفعل تلقائياً، ويمكنك إضافة معرفات UID لمشرفين إضافيين.',
    primaryAdminLabel: 'المشرف الرئيسي المعتمد',
    addAdminTitle: 'إضافة مشرف جديد',
    uidPlaceholder: 'Firebase User UID',
    emailPlaceholder: 'البريد الإلكتروني (Google)',
    addAdminBtn: 'إضافة مشرف',
    teamListEmpty: 'لا يوجد مشرفون إضافيون مضافون حالياً.',
  },
  en: {
    dir: 'ltr',
    brand: 'Novaweb',
    adminBadge: 'Admin',
    backToSite: 'Back to Site',
    signInTitle: 'Novaweb Studio Admin',
    signInSubtitle: 'Sign in with an authorized Google account to manage client briefs and inquiry statuses.',
    signInGoogle: 'Continue with Google',
    signingIn: 'Signing in...',
    authChecking: 'Checking session...',
    unauthorizedTitle: 'Access Restricted',
    unauthorizedBody: 'This Google account is not authorized to access the Novaweb Admin workspace.',
    signedInAs: 'Signed in as:',
    switchAccount: 'Switch Account',
    signOut: 'Sign Out',
    navInquiries: 'Project Inquiries',
    navTeam: 'Admin Access',
    kpiTotal: 'Total Inquiries',
    kpiNew: 'New Briefs',
    kpiActive: 'Active Follow-up',
    kpiCompleted: 'Completed',
    searchPlaceholder: 'Search client, contact, or package...',
    filterAll: 'All',
    statuses: {
      new: 'New',
      in_review: 'In Review',
      contacted: 'Contacted',
      completed: 'Completed',
      archived: 'Archived',
    },
    colClient: 'Client',
    colContact: 'Contact',
    colPackage: 'Package / Service',
    colLang: 'Lang',
    colStatus: 'Status',
    colDate: 'Date',
    colAction: 'Action',
    inspect: 'Open',
    emptyTitle: 'No matching inquiries yet',
    emptyBody: 'Project briefs submitted through the contact form will appear here in real time.',
    loadingData: 'Loading inquiries from Firebase...',
    detailTitle: 'Inquiry Details',
    projectBrief: 'Project Brief',
    adminNoteLabel: 'Internal Studio Notes',
    adminNotePlaceholder: 'Add pricing notes, follow-up date, or technical scope...',
    saveChanges: 'Save Changes',
    saving: 'Saving...',
    saved: 'Saved',
    deleteInquiry: 'Delete Inquiry',
    confirmDelete: 'Confirm Delete',
    cancel: 'Cancel',
    replyWhatsapp: 'Reply on WhatsApp',
    replyEmail: 'Send Email',
    teamTitle: 'Administrator Access',
    teamSubtitle: 'Primary owner access is bootstrapped; add extra Firebase UIDs below if needed.',
    primaryAdminLabel: 'Primary Studio Admin',
    addAdminTitle: 'Grant Admin Access',
    uidPlaceholder: 'Firebase User UID',
    emailPlaceholder: 'Google Email Address',
    addAdminBtn: 'Add Admin',
    teamListEmpty: 'No additional admin records created yet.',
  },
  fr: {
    dir: 'ltr',
    brand: 'Novaweb',
    adminBadge: 'Admin',
    backToSite: 'Retour au site',
    signInTitle: 'Administration Novaweb',
    signInSubtitle: 'Connectez-vous avec un compte Google autorisé pour gérer les demandes clients.',
    signInGoogle: 'Continuer avec Google',
    signingIn: 'Connexion...',
    authChecking: 'Vérification de la session...',
    unauthorizedTitle: 'Accès non autorisé',
    unauthorizedBody: "Ce compte Google n'a pas l'autorisation d'accéder à l'espace Admin Novaweb.",
    signedInAs: 'Connecté en tant que :',
    switchAccount: 'Changer de compte',
    signOut: 'Déconnexion',
    navInquiries: 'Demandes Projets',
    navTeam: 'Accès Admin',
    kpiTotal: 'Total Demandes',
    kpiNew: 'Nouvelles',
    kpiActive: 'En cours',
    kpiCompleted: 'Terminées',
    searchPlaceholder: 'Rechercher client, contact ou offre...',
    filterAll: 'Tout',
    statuses: {
      new: 'Nouveau',
      in_review: 'En révision',
      contacted: 'Contacté',
      completed: 'Terminé',
      archived: 'Archivé',
    },
    colClient: 'Client',
    colContact: 'Contact',
    colPackage: 'Offre / Service',
    colLang: 'Langue',
    colStatus: 'Statut',
    colDate: 'Date',
    colAction: 'Détails',
    inspect: 'Ouvrir',
    emptyTitle: 'Aucune demande correspondante',
    emptyBody: 'Les projets envoyés via le formulaire de contact apparaîtront ici en temps réel.',
    loadingData: 'Chargement depuis Firebase...',
    detailTitle: 'Détails du projet',
    projectBrief: 'Description du projet',
    adminNoteLabel: 'Notes internes',
    adminNotePlaceholder: 'Ajouter une note de suivi, budget ou rendez-vous...',
    saveChanges: 'Enregistrer',
    saving: 'Enregistrement...',
    saved: 'Enregistré',
    deleteInquiry: 'Supprimer',
    confirmDelete: 'Confirmer la suppression',
    cancel: 'Annuler',
    replyWhatsapp: 'Répondre WhatsApp',
    replyEmail: 'Envoyer un e-mail',
    teamTitle: 'Gestion des accès Admin',
    teamSubtitle: 'Le compte principal est actif par défaut. Ajoutez un UID Firebase si besoin.',
    primaryAdminLabel: 'Administrateur Principal',
    addAdminTitle: 'Ajouter un administrateur',
    uidPlaceholder: 'Firebase User UID',
    emailPlaceholder: 'Adresse e-mail Google',
    addAdminBtn: 'Ajouter',
    teamListEmpty: 'Aucun administrateur supplémentaire ajouté.',
  },
};

const STATUS_BADGE_STYLES: Record<InquiryStatus, string> = {
  new: 'border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  in_review: 'border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300',
  contacted: 'border-sky-500/35 bg-sky-500/12 text-sky-700 dark:text-sky-300',
  completed: 'border-accent/40 bg-accent-soft text-accent-ink',
  archived: 'border-border bg-muted text-muted-foreground',
};

function formatTimestamp(ts: ProjectInquiryRecord['createdAt'], lang: Lang): string {
  if (!ts) return '—';
  try {
    const date = ts.toDate();
    const locale = lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-US';
    return new Intl.DateTimeFormat(locale, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return '—';
  }
}

function getClientWhatsappBase(contactInfo: string): string {
  if (contactInfo.includes('@')) return NOVAWEB_CONTACT.whatsappBase;
  const digits = contactInfo.replace(/\D/g, '');
  if (digits.length < 8) return NOVAWEB_CONTACT.whatsappBase;
  const normalized = digits.startsWith('00')
    ? digits.slice(2)
    : digits.startsWith('0') && digits.length === 10
      ? `213${digits.slice(1)}`
      : digits;
  return `https://wa.me/${normalized}`;
}

export function AdminDashboard({
  lang,
  onChangeLang,
  isDark,
  onToggleDark,
  onExitAdmin,
}: AdminDashboardProps) {
  const copy = ADMIN_COPY[lang];
  const BackArrow = copy.dir === 'rtl' ? ArrowRight : ArrowLeft;

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<AdminTab>('inquiries');
  const [inquiries, setInquiries] = useState<ProjectInquiryRecord[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);
  const [dataError, setDataError] = useState('');

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Selected drawer edit state
  const [draftStatus, setDraftStatus] = useState<InquiryStatus>('new');
  const [draftNote, setDraftNote] = useState('');
  const [savingUpdate, setSavingUpdate] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Team tab state
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [addingAdmin, setAddingAdmin] = useState(false);
  const [teamError, setTeamError] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError('');
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }
      try {
        const ok = await checkIsUserAdmin(nextUser);
        setIsAdmin(ok);
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady || !isAdmin) {
      setInquiries([]);
      return undefined;
    }

    setLoadingInquiries(true);
    setDataError('');
    const unsub = subscribeInquiries(
      (items) => {
        setInquiries(items);
        setLoadingInquiries(false);
      },
      (err) => {
        setDataError(err.message);
        setLoadingInquiries(false);
      },
    );
    return () => unsub();
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (!authReady || !isAdmin || tab !== 'team') return;
    let active = true;
    setLoadingAdmins(true);
    listAdmins()
      .then((list) => {
        if (active) setAdmins(list);
      })
      .catch((err) => {
        if (active) setTeamError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (active) setLoadingAdmins(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, isAdmin, tab]);

  const selectedInquiry = useMemo(
    () => inquiries.find((item) => item.id === selectedId) ?? null,
    [inquiries, selectedId],
  );

  useEffect(() => {
    if (!selectedInquiry) return;
    setDraftStatus(selectedInquiry.status);
    setDraftNote(selectedInquiry.adminNote);
    setSavedNotice(false);
    setConfirmingDelete(false);
  }, [selectedInquiry]);

  const kpis = useMemo(() => {
    let newCount = 0;
    let activeCount = 0;
    let completedCount = 0;
    for (const item of inquiries) {
      if (item.status === 'new') newCount += 1;
      if (item.status === 'in_review' || item.status === 'contacted') activeCount += 1;
      if (item.status === 'completed') completedCount += 1;
    }
    return {
      total: inquiries.length,
      newCount,
      activeCount,
      completedCount,
    };
  }, [inquiries]);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.contactInfo.toLowerCase().includes(q) ||
        item.packageName.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [inquiries, statusFilter, searchQuery]);

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthError('');
    try {
      const signedInUser = await signInWithGoogleAdmin();
      const ok = await checkIsUserAdmin(signedInUser);
      setIsAdmin(ok);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveInquiry = async () => {
    if (!selectedInquiry || savingUpdate) return;
    setSavingUpdate(true);
    setSavedNotice(false);
    try {
      await updateInquiryAdmin(selectedInquiry.id, {
        status: draftStatus,
        adminNote: draftNote,
      });
      setSavedNotice(true);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to update inquiry');
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleDeleteInquiry = async () => {
    if (!selectedInquiry || deleting) return;
    setDeleting(true);
    try {
      await deleteInquiryAdmin(selectedInquiry.id);
      setSelectedId(null);
      setConfirmingDelete(false);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to delete inquiry');
    } finally {
      setDeleting(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUid.trim() || !newAdminEmail.trim()) return;
    setAddingAdmin(true);
    setTeamError('');
    try {
      await addAdminRecord(newAdminUid, newAdminEmail);
      const updated = await listAdmins();
      setAdmins(updated);
      setNewAdminUid('');
      setNewAdminEmail('');
    } catch (err) {
      setTeamError(err instanceof Error ? err.message : 'Failed to add admin');
    } finally {
      setAddingAdmin(false);
    }
  };

  const renderTopControls = () => (
    <div className="flex items-center gap-2">
      <div className="flex items-center rounded-lg border border-border bg-card p-0.5">
        {(['ar', 'en', 'fr'] as Lang[]).map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => onChangeLang(code)}
            className={`h-7 rounded-md px-2 text-[11px] font-medium uppercase transition-colors ${
              lang === code ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {code}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={onToggleDark}
        aria-label={isDark ? 'Day' : 'Night'}
        className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted"
      >
        {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      </button>
      <button
        type="button"
        onClick={onExitAdmin}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
      >
        <BackArrow className="size-3.5" aria-hidden="true" />
        <span>{copy.backToSite}</span>
      </button>
    </div>
  );

  // 1. Auth Loading Gate
  if (!authReady) {
    return (
      <div dir={copy.dir} className="flex min-h-screen flex-col bg-background text-foreground">
        <header className="flex items-center justify-between border-b border-border px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <NovawebLogo className="size-6" />
            <span className="font-semibold tracking-tight">{copy.brand}</span>
            <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {copy.adminBadge}
            </span>
          </div>
          {renderTopControls()}
        </header>
        <div className="flex flex-1 items-center justify-center px-4">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-5 py-4 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin text-accent" />
            <span>{copy.authChecking}</span>
          </div>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated Gate
  if (!user) {
    return (
      <div dir={copy.dir} className="flex min-h-screen flex-col bg-background text-foreground">
        <header className="flex items-center justify-between border-b border-border px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <NovawebLogo className="size-6" />
            <span className="font-semibold tracking-tight">{copy.brand}</span>
            <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {copy.adminBadge}
            </span>
          </div>
          {renderTopControls()}
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <div className="flex size-11 items-center justify-center rounded-xl border border-accent/35 bg-accent-soft text-accent-ink">
              <ShieldCheck className="size-5" />
            </div>
            <h1 className="mt-4 text-xl font-semibold tracking-tight text-foreground">{copy.signInTitle}</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{copy.signInSubtitle}</p>

            {authError && (
              <p role="alert" className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
                {authError}
              </p>
            )}

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={authBusy}
              className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-xl bg-foreground px-4 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {authBusy ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
              <span>{authBusy ? copy.signingIn : copy.signInGoogle}</span>
            </button>
          </div>
        </main>
      </div>
    );
  }

  // 3. Unauthorized Gate
  if (!isAdmin) {
    return (
      <div dir={copy.dir} className="flex min-h-screen flex-col bg-background text-foreground">
        <header className="flex items-center justify-between border-b border-border px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <NovawebLogo className="size-6" />
            <span className="font-semibold tracking-tight">{copy.brand}</span>
          </div>
          {renderTopControls()}
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <div className="flex size-11 items-center justify-center rounded-xl border border-amber-500/35 bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <ShieldAlert className="size-5" />
            </div>
            <h1 className="mt-4 text-xl font-semibold tracking-tight text-foreground">{copy.unauthorizedTitle}</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{copy.unauthorizedBody}</p>
            <div className="mt-4 rounded-xl border border-border bg-muted/50 px-3.5 py-2.5 text-xs">
              <span className="text-muted-foreground">{copy.signedInAs} </span>
              <span className="font-mono font-medium text-foreground" dir="ltr">
                {user.email}
              </span>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={authBusy}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-foreground px-4 text-xs font-medium text-background transition-opacity hover:opacity-90"
              >
                {copy.switchAccount}
              </button>
              <button
                type="button"
                onClick={() => signOutAdmin()}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-xs font-medium text-foreground hover:bg-muted"
              >
                <LogOut className="size-3.5" />
                <span>{copy.signOut}</span>
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // 4. Verified Admin Dashboard Workspace
  return (
    <div dir={copy.dir} className="flex min-h-screen bg-background text-foreground">
      {/* Persistent Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col justify-between border-e border-border bg-card/70 p-4 lg:flex">
        <div>
          <div className="flex items-center justify-between px-2 py-1.5">
            <div className="flex items-center gap-2">
              <NovawebLogo className="size-6" />
              <span className="text-[15px] font-semibold tracking-tight">{copy.brand}</span>
            </div>
            <span className="rounded-md border border-accent/40 bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent-ink">
              {copy.adminBadge}
            </span>
          </div>

          <nav className="mt-6 space-y-1" aria-label="Admin sections">
            <button
              type="button"
              onClick={() => setTab('inquiries')}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                tab === 'inquiries'
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Inbox className="size-4" />
                <span>{copy.navInquiries}</span>
              </span>
              {kpis.newCount > 0 && (
                <span className="rounded-md bg-accent px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-accent-foreground">
                  {kpis.newCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setTab('team')}
              className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                tab === 'team'
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <Users className="size-4" />
              <span>{copy.navTeam}</span>
            </button>
          </nav>
        </div>

        <div className="space-y-3 border-t border-border pt-4">
          <div className="px-2">
            <p className="truncate font-mono text-[11px] font-medium text-foreground" dir="ltr">
              {user.email}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">Firebase Auth · Verified</p>
          </div>
          <button
            type="button"
            onClick={() => signOutAdmin()}
            className="flex w-full items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <LogOut className="size-3.5" />
            <span>{copy.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card/50 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 lg:hidden">
              <NovawebLogo className="size-5" />
              <span className="text-sm font-semibold">{copy.brand}</span>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/60 p-0.5 lg:hidden">
              <button
                type="button"
                onClick={() => setTab('inquiries')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  tab === 'inquiries' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground'
                }`}
              >
                {copy.navInquiries}
              </button>
              <button
                type="button"
                onClick={() => setTab('team')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  tab === 'team' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground'
                }`}
              >
                {copy.navTeam}
              </button>
            </div>
            <span className="hidden text-xs text-muted-foreground lg:inline">
              {copy.brand} / {tab === 'inquiries' ? copy.navInquiries : copy.navTeam}
            </span>
          </div>

          {renderTopControls()}
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6">
          {dataError && (
            <div
              role="alert"
              className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-600 dark:text-red-400"
            >
              <span className="break-all">{dataError}</span>
              <button type="button" onClick={() => setDataError('')} aria-label="Dismiss">
                <X className="size-4" />
              </button>
            </div>
          )}

          {tab === 'inquiries' ? (
            <div className="space-y-6">
              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-xs text-muted-foreground">{copy.kpiTotal}</p>
                  <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-foreground">
                    {kpis.total}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-xs text-muted-foreground">{copy.kpiNew}</p>
                  <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-accent-ink">
                    {kpis.newCount}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-xs text-muted-foreground">{copy.kpiActive}</p>
                  <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-foreground">
                    {kpis.activeCount}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-xs text-muted-foreground">{copy.kpiCompleted}</p>
                  <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-foreground">
                    {kpis.completedCount}
                  </p>
                </div>
              </div>

              {/* Filter Tabs + Search Bar */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-1 rounded-xl border border-border bg-muted/60 p-1">
                  {(['all', 'new', 'in_review', 'contacted', 'completed', 'archived'] as StatusFilter[]).map(
                    (st) => {
                      const active = statusFilter === st;
                      const label = st === 'all' ? copy.filterAll : copy.statuses[st];
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatusFilter(st)}
                          className={`h-7 rounded-lg px-2.5 text-xs font-medium transition-colors ${
                            active
                              ? 'bg-card text-foreground shadow-xs'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    },
                  )}
                </div>

                <div className="relative w-full sm:w-72">
                  <Search
                    className="pointer-events-none absolute top-1/2 start-3 size-3.5 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={copy.searchPlaceholder}
                    aria-label={copy.searchPlaceholder}
                    className="h-9 w-full rounded-xl border border-border bg-card ps-8.5 pe-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              {/* High-Density Inquiries Table */}
              <div className="overflow-hidden rounded-xl border border-border bg-card">
                {loadingInquiries ? (
                  <div className="flex items-center justify-center gap-2.5 py-16 text-xs text-muted-foreground">
                    <Loader2 className="size-4 animate-spin text-accent" />
                    <span>{copy.loadingData}</span>
                  </div>
                ) : filteredInquiries.length === 0 ? (
                  <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
                    <div className="flex size-11 items-center justify-center rounded-xl border border-border bg-muted/60 text-muted-foreground">
                      <Inbox className="size-5" />
                    </div>
                    <h2 className="mt-3 text-sm font-medium text-foreground">{copy.emptyTitle}</h2>
                    <p className="mt-1 max-w-sm text-xs text-muted-foreground">{copy.emptyBody}</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-start text-xs">
                      <thead>
                        <tr className="border-b border-border bg-muted/40 text-[11px] font-medium text-muted-foreground">
                          <th className="px-4 py-2.5 text-start">{copy.colClient}</th>
                          <th className="px-4 py-2.5 text-start">{copy.colContact}</th>
                          <th className="px-4 py-2.5 text-start">{copy.colPackage}</th>
                          <th className="px-4 py-2.5 text-start">{copy.colLang}</th>
                          <th className="px-4 py-2.5 text-start">{copy.colStatus}</th>
                          <th className="px-4 py-2.5 text-start">{copy.colDate}</th>
                          <th className="px-4 py-2.5 text-end">{copy.colAction}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {filteredInquiries.map((item) => {
                          const isSelected = selectedId === item.id;
                          return (
                            <tr
                              key={item.id}
                              onClick={() => setSelectedId(item.id)}
                              className={`cursor-pointer transition-colors hover:bg-muted/45 ${
                                isSelected ? 'bg-accent-soft/35' : ''
                              }`}
                            >
                              <td className="px-4 py-2.5 font-medium text-foreground whitespace-nowrap">
                                {item.name}
                              </td>
                              <td className="px-4 py-2.5 font-mono text-muted-foreground whitespace-nowrap" dir="ltr">
                                {item.contactInfo}
                              </td>
                              <td className="max-w-[200px] truncate px-4 py-2.5 text-foreground">
                                {item.packageName}
                              </td>
                              <td className="px-4 py-2.5 font-mono uppercase text-muted-foreground">
                                {item.lang}
                              </td>
                              <td className="px-4 py-2.5 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${STATUS_BADGE_STYLES[item.status]}`}
                                >
                                  {copy.statuses[item.status]}
                                </span>
                              </td>
                              <td className="px-4 py-2.5 font-mono text-[11px] tabular-nums text-muted-foreground whitespace-nowrap">
                                {formatTimestamp(item.createdAt, lang)}
                              </td>
                              <td className="px-4 py-2.5 text-end whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedId(item.id);
                                  }}
                                  className="inline-flex h-7 items-center rounded-lg border border-border bg-card px-2.5 text-[11px] font-medium text-foreground hover:bg-muted"
                                >
                                  {copy.inspect}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Team Access View */
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-border bg-card p-5">
                <h1 className="text-base font-semibold text-foreground">{copy.teamTitle}</h1>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{copy.teamSubtitle}</p>

                <div className="mt-5 rounded-xl border border-accent/35 bg-accent-soft/40 p-3.5">
                  <p className="text-[11px] font-medium text-accent-ink">{copy.primaryAdminLabel}</p>
                  <p className="mt-1 font-mono text-xs font-semibold text-foreground" dir="ltr">
                    {BOOTSTRAPPED_ADMIN_EMAIL}
                  </p>
                </div>

                <div className="mt-5">
                  {loadingAdmins ? (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Loader2 className="size-3.5 animate-spin" />
                      <span>...</span>
                    </div>
                  ) : admins.length === 0 ? (
                    <p className="text-xs text-muted-foreground">{copy.teamListEmpty}</p>
                  ) : (
                    <ul className="divide-y divide-border rounded-xl border border-border">
                      {admins.map((adm) => (
                        <li key={adm.id} className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                          <div className="min-w-0">
                            <p className="truncate font-mono font-medium text-foreground" dir="ltr">
                              {adm.email}
                            </p>
                            <p className="truncate font-mono text-[10px] text-muted-foreground" dir="ltr">
                              UID: {adm.id}
                            </p>
                          </div>
                          <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-[10px] font-medium uppercase">
                            {adm.role}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center gap-2">
                  <UserPlus className="size-4 text-accent" />
                  <h2 className="text-sm font-semibold text-foreground">{copy.addAdminTitle}</h2>
                </div>

                <form onSubmit={handleAddAdmin} className="mt-4 space-y-3">
                  <input
                    type="text"
                    value={newAdminUid}
                    onChange={(e) => setNewAdminUid(e.target.value)}
                    placeholder={copy.uidPlaceholder}
                    dir="ltr"
                    className="h-9 w-full rounded-xl border border-border bg-background px-3 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
                  />
                  <input
                    type="email"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder={copy.emailPlaceholder}
                    dir="ltr"
                    className="h-9 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
                  />
                  {teamError && (
                    <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                      {teamError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={addingAdmin || !newAdminUid.trim() || !newAdminEmail.trim()}
                    className="inline-flex h-9 items-center gap-2 rounded-xl bg-foreground px-4 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-55"
                  >
                    {addingAdmin ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
                    <span>{copy.addAdminBtn}</span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Slide-over Detail Drawer */}
      {selectedInquiry && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
          onClick={() => setSelectedId(null)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={copy.detailTitle}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-s border-border bg-card p-5 shadow-2xl sm:p-6"
          >
            <div>
              <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
                <div>
                  <span className="font-mono text-[11px] text-muted-foreground" dir="ltr">
                    #{selectedInquiry.id.slice(0, 10).toUpperCase()}
                  </span>
                  <h2 className="mt-0.5 text-lg font-semibold text-foreground">{selectedInquiry.name}</h2>
                  <p className="mt-0.5 font-mono text-xs text-accent-ink" dir="ltr">
                    {selectedInquiry.contactInfo}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label={copy.cancel}
                  className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-muted"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl border border-border bg-muted/40 p-3">
                  <p className="text-[11px] text-muted-foreground">{copy.colPackage}</p>
                  <p className="mt-1 font-medium text-foreground">{selectedInquiry.packageName}</p>
                </div>
                <div className="rounded-xl border border-border bg-muted/40 p-3">
                  <p className="text-[11px] text-muted-foreground">{copy.colDate}</p>
                  <p className="mt-1 font-mono tabular-nums text-foreground">
                    {formatTimestamp(selectedInquiry.createdAt, lang)}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs font-medium text-muted-foreground">{copy.projectBrief}</p>
                <div className="mt-1.5 rounded-xl border border-border bg-background p-3.5 text-sm leading-relaxed whitespace-pre-wrap text-foreground">
                  {selectedInquiry.message}
                </div>
              </div>

              {/* Direct Reply Shortcuts */}
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={`${getClientWhatsappBase(selectedInquiry.contactInfo)}?text=${encodeURIComponent(
                    `Hello ${selectedInquiry.name}, regarding your Novaweb inquiry (${selectedInquiry.packageName}):`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-accent/40 bg-accent-soft px-3 text-xs font-medium text-accent-ink hover:opacity-90"
                >
                  <MessageCircle className="size-3.5" />
                  <span>{copy.replyWhatsapp}</span>
                </a>
                {selectedInquiry.contactInfo.includes('@') && (
                  <a
                    href={`mailto:${selectedInquiry.contactInfo}?subject=${encodeURIComponent(`Novaweb — ${selectedInquiry.packageName}`)}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-muted"
                  >
                    <Mail className="size-3.5" />
                    <span>{copy.replyEmail}</span>
                  </a>
                )}
              </div>

              {/* Editable Status + Admin Note */}
              <div className="mt-5 space-y-3 border-t border-border pt-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground" htmlFor="admin-status-select">
                    {copy.colStatus}
                  </label>
                  <select
                    id="admin-status-select"
                    value={draftStatus}
                    onChange={(e) => {
                      setDraftStatus(e.target.value as InquiryStatus);
                      setSavedNotice(false);
                    }}
                    className="mt-1.5 h-9 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground focus:border-accent focus:outline-none"
                  >
                    {(['new', 'in_review', 'contacted', 'completed', 'archived'] as InquiryStatus[]).map((st) => (
                      <option key={st} value={st}>
                        {copy.statuses[st]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground" htmlFor="admin-note-input">
                    {copy.adminNoteLabel}
                  </label>
                  <textarea
                    id="admin-note-input"
                    rows={3}
                    value={draftNote}
                    onChange={(e) => {
                      setDraftNote(e.target.value);
                      setSavedNotice(false);
                    }}
                    placeholder={copy.adminNotePlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-border bg-background p-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="mt-6 space-y-2.5 border-t border-border pt-4">
              <button
                type="button"
                onClick={handleSaveInquiry}
                disabled={savingUpdate}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-foreground px-4 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {savingUpdate ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : savedNotice ? (
                  <Check className="size-4" />
                ) : null}
                <span>{savingUpdate ? copy.saving : savedNotice ? copy.saved : copy.saveChanges}</span>
              </button>

              {!confirmingDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-4 text-xs font-medium text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
                >
                  <Trash2 className="size-3.5" />
                  <span>{copy.deleteInquiry}</span>
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleDeleteInquiry}
                    disabled={deleting}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-60"
                  >
                    {deleting && <Loader2 className="size-3.5 animate-spin" />}
                    <span>{copy.confirmDelete}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="inline-flex h-9 items-center justify-center rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-muted"
                  >
                    {copy.cancel}
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
