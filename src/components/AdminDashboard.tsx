import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Edit3,
  Eye,
  EyeOff,
  FolderKanban,
  Home,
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
  Sparkles,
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
  addAdminByEmail,
  type AdminUserRecord,
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  checkIsUserAdmin,
  createProjectAdmin,
  deleteAdminByEmail,
  deleteInquiryAdmin,
  deleteProjectAdmin,
  type InquiryStatus,
  listAdmins,
  type PortfolioProjectInput,
  type PortfolioProjectRecord,
  type ProjectInquiryRecord,
  signInWithGoogleAdmin,
  signOutAdmin,
  subscribeAllProjectsAdmin,
  subscribeInquiries,
  updateInquiryAdmin,
  updateProjectAdmin,
} from '../firebase';
import { NovawebLogo } from './NovawebLogo';
import { openPrintableQuotePdf } from '../utils/printQuotePdf';

interface AdminDashboardProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  isDark: boolean;
  onToggleDark: () => void;
  onExitAdmin: () => void;
}

type AdminTab = 'inquiries' | 'projects' | 'team';
type StatusFilter = 'all' | InquiryStatus;

const IMGBB_API_KEY = 'a31676fa2d36403c4ef5e813ca5ae571';

async function uploadImageToImgBB(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('image', file);
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
    method: 'POST',
    body: formData,
  });
  const json = await res.json();
  if (!res.ok || !json?.success || !json?.data?.url) {
    throw new Error(json?.error?.message || 'ImgBB upload failed');
  }
  return json.data.url as string;
}

interface ProjectFormState {
  title: string;
  category: string;
  description: string;
  image: string;
  galleryText: string;
  liveUrl: string;
  domainLabel: string;
  year: string;
  deliverablesText: string;
  stackText: string;
  featuredOnHome: boolean;
  published: boolean;
  sortOrder: number;
}

const IMAGE_PRESETS = [
  { label: 'Nilvia', path: '/projects/nilvia.png' },
  { label: 'AMB Adhésifs', path: '/projects/ambadhesifs.png' },
  { label: 'Lakasbarts', path: '/projects/lakasbarts.png' },
  { label: 'Bilal Quincaillerie', path: '/projects/bilalquincaillerie.png' },
  { label: 'Prodeals', path: '/projects/prodeals.png' },
] as const;

const DEFAULT_SEED_PROJECTS: PortfolioProjectInput[] = [
  {
    title: 'Nilvia',
    category: 'موقع شركة (Company Website)',
    description: 'شركة جزائرية متخصصة في الاستيراد والتصدير — بوابة مؤسسية لعرض الخدمات التجارية والتواصل الدولي.',
    image: '/projects/nilvia.png',
    gallery: ['/projects/nilvia.png', '/projects/nilvia-1.png', '/projects/nilvia-2.png', '/projects/nilvia-3.png'],
    liveUrl: 'https://nilvialilmokayathaelalami.dz',
    domainLabel: 'nilvialilmokayathaelalami.dz',
    year: '2026',
    deliverables: [
      'تصميم مؤسسي احترافي يعكس نشاط الاستيراد والتصدير',
      'عرض منظم للخدمات التجارية واللوجستية',
      'تهيئة لمحركات البحث وسرعة التصفح على جميع الأجهزة',
    ],
    stack: ['React', 'Tailwind CSS', 'SEO'],
    featuredOnHome: true,
    published: true,
    sortOrder: 1,
  },
  {
    title: 'AMB Adhésifs (Gluesta)',
    category: 'موقع صناعي وتجاري (Industrial B2B)',
    description: 'مصنع جزائري متخصص في صناعة وتسويق المواد اللاصقة عالية الأداء للمحترفين والحرفيين منذ 2018.',
    image: '/projects/ambadhesifs.png',
    gallery: [
      '/projects/ambadhesifs.png',
      '/projects/ambadhesifs-1.png',
      '/projects/ambadhesifs-2.png',
      '/projects/ambadhesifs-3.png',
    ],
    liveUrl: 'https://www.ambadhesifs.com/',
    domainLabel: 'ambadhesifs.com',
    year: '2026',
    deliverables: [
      'واجهة متعددة اللغات (FR / EN / AR) لعرض منتجات Gluesta',
      'كتالوج تفصيلي لأكثر من 50 منتجاً صناعياً وتجارياً',
      'بنية سريعة ومتجاوبة مع طلب عروض الأسعار المباشر',
    ],
    stack: ['React', 'Tailwind CSS', 'Multi-Language'],
    featuredOnHome: true,
    published: true,
    sortOrder: 2,
  },
  {
    title: 'Lakasbarts',
    category: 'موقع ثقافي (Culture Website)',
    description: 'منصة ثقافية جزائرية تبرز الفن والتراث الثقافي بهوية بصرية أنيقة وتجربة استكشاف سلسة.',
    image: '/projects/lakasbarts.png',
    gallery: [
      '/projects/lakasbarts.png',
      '/projects/lakasbarts-1.png',
      '/projects/lakasbarts-2.png',
      '/projects/lakasbarts-3.png',
    ],
    liveUrl: 'https://lakasbarts.com/index.html',
    domainLabel: 'lakasbarts.com',
    year: '2026',
    deliverables: [
      'هوية بصرية ثقافية تبرز المحتوى الفني الجزائري',
      'تنسيق تحريري مريح للقراءة واستعراض المعارض',
      'تصميم متجاوب وأداء خفيف عبر المتصفحات',
    ],
    stack: ['HTML5 / CSS3', 'Responsive Design', 'Editorial UI'],
    featuredOnHome: true,
    published: true,
    sortOrder: 3,
  },
  {
    title: 'Bilal Quincaillerie',
    category: 'متجر إلكتروني (E-Commerce)',
    description: 'منصة تجارة إلكترونية لبيع العدد المهنية ومواد البناء والعتاد مع بحث سريع وتصنيف واضح للمنتجات.',
    image: '/projects/bilalquincaillerie.png',
    gallery: ['/projects/bilalquincaillerie.png'],
    liveUrl: 'https://novawebdv.com',
    domainLabel: 'bilalquincaillerie.dz',
    year: '2026',
    deliverables: [
      'كتالوج منتجات منظم مع بحث وتصفية حسب الفئة',
      'سلة مشتريات سريعة ونموذج طلب مباشر',
      'لوحة إدارة مبسطة للمخزون والطلبيات',
    ],
    stack: ['React', 'Tailwind CSS', 'E-Commerce'],
    featuredOnHome: false,
    published: true,
    sortOrder: 4,
  },
  {
    title: 'Prodeals',
    category: 'منصة عروض وخدمات (Web Platform)',
    description: 'منصة عروض وصفقات رقمية سريعة التصفح مصممة لزيادة التحويلات وعرض البطاقات الترويجية بوضوح.',
    image: '/projects/prodeals.png',
    gallery: ['/projects/prodeals.png'],
    liveUrl: 'https://novawebdv.com',
    domainLabel: 'prodeals.dz',
    year: '2026',
    deliverables: [
      'تجربة استكشاف سريعة للعروض المصنفة',
      'صفحات هبوط مهيأة للتحويل والأجهزة المحمولة',
      'أداء محسن وتجربة مستخدم عالية الوضوح',
    ],
    stack: ['TypeScript', 'React', 'Tailwind CSS'],
    featuredOnHome: false,
    published: true,
    sortOrder: 5,
  },
];

const EMPTY_PROJECT_FORM: ProjectFormState = {
  title: '',
  category: '',
  description: '',
  image: '/projects/nilvia.png',
  galleryText: '',
  liveUrl: 'https://',
  domainLabel: '',
  year: '2026',
  deliverablesText: '',
  stackText: 'React, Tailwind CSS',
  featuredOnHome: true,
  published: true,
  sortOrder: 1,
};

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
  navProjects: string;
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
  projectsTitle: string;
  projectsSubtitle: string;
  projectsTotal: string;
  projectsFeaturedCount: string;
  projectsPublishedCount: string;
  homeLimitNote: string;
  addProjectBtn: string;
  editProjectTitle: string;
  newProjectTitle: string;
  seedProjectsBtn: string;
  seedingProjects: string;
  loadingProjects: string;
  projectsEmptyTitle: string;
  projectsEmptyBody: string;
  featuredOnHomeLabel: string;
  publishedLabel: string;
  draftLabel: string;
  editBtn: string;
  deleteBtn: string;
  projectTitleLabel: string;
  projectCategoryLabel: string;
  projectYearLabel: string;
  projectOrderLabel: string;
  projectLiveUrlLabel: string;
  projectDomainLabel: string;
  projectImageLabel: string;
  projectPresetsLabel: string;
  projectGalleryLabel: string;
  projectDescLabel: string;
  projectDeliverablesLabel: string;
  projectStackLabel: string;
  projectValidationError: string;
  saveProjectBtn: string;
  teamTitle: string;
  teamSubtitle: string;
  primaryAdminLabel: string;
  addAdminTitle: string;
  emailPlaceholder: string;
  addAdminBtn: string;
  removeAdminBtn: string;
  teamListEmpty: string;
  adminEmailInvalid: string;
}

const ADMIN_COPY: Record<Lang, AdminCopy> = {
  ar: {
    dir: 'rtl',
    brand: 'Novaweb',
    adminBadge: 'لوحة التحكم',
    backToSite: 'العودة للموقع',
    signInTitle: 'دخول إدارة Novaweb',
    signInSubtitle: 'سجّل الدخول بحساب Google المصرح لإدارة المشاريع، الطلبات الواردة، وصلاحيات المشرفين.',
    signInGoogle: 'تسجيل الدخول عبر Google',
    signingIn: 'جاري التحقق...',
    authChecking: 'جاري التحقق من الجلسة...',
    unauthorizedTitle: 'حساب غير مصرح له',
    unauthorizedBody: 'هذا البريد الإلكتروني لا يملك صلاحية الوصول إلى لوحة تحكم Novaweb.',
    signedInAs: 'الحساب الحالي:',
    switchAccount: 'تبديل الحساب',
    signOut: 'تسجيل الخروج',
    navInquiries: 'طلبات المشاريع',
    navProjects: 'إدارة المشاريع',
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
    emptyBody: 'أي طلب يرسله الزوار عبر صفحة «طلب مشروع» سيظهر هنا فوراً.',
    loadingData: 'جاري تحميل الطلبات من Firebase...',
    detailTitle: 'تفاصيل طلب المشروع',
    projectBrief: 'وصف المشروع',
    adminNoteLabel: 'ملاحظات المتابعة الداخلية',
    adminNotePlaceholder: 'أضف ملاحظة حول السعر المتفق عليه أو موعد المكالمة...',
    saveChanges: 'حفظ التغييرات',
    saving: 'جاري الحفظ...',
    saved: 'تم الحفظ',
    deleteInquiry: 'حذف الطلب',
    confirmDelete: 'تأكيد الحذف',
    cancel: 'إلغاء',
    replyWhatsapp: 'تواصل واتساب',
    replyEmail: 'إرسال بريد',
    projectsTitle: 'مشاريع Novaweb',
    projectsSubtitle: 'أضف المشاريع وحدد أيها يظهر في الصفحة الرئيسية وأيها يُعرض في صفحة «جميع المشاريع».',
    projectsTotal: 'إجمالي المشاريع',
    projectsFeaturedCount: 'معروض في الرئيسية',
    projectsPublishedCount: 'منشور للزوار',
    homeLimitNote: 'تعرض الصفحة الرئيسية أول 3 مشاريع مفعّلة في «إظهار في الرئيسية» حسب الترتيب.',
    addProjectBtn: 'إضافة مشروع',
    editProjectTitle: 'تعديل المشروع',
    newProjectTitle: 'إضافة مشروع جديد',
    seedProjectsBtn: 'استيراد المشاريع الافتراضية (5)',
    seedingProjects: 'جاري الاستيراد...',
    loadingProjects: 'جاري تحميل المشاريع من Firebase...',
    projectsEmptyTitle: 'لا توجد مشاريع محفوظة في قاعدة البيانات بعد',
    projectsEmptyBody: 'أضف مشروعك الأول يدوياً أو استورد المشاريع الجاهزة (5 مشاريع) بنقرة واحدة للبدء في التحكم بالصفحة الرئيسية.',
    featuredOnHomeLabel: 'في الرئيسية',
    publishedLabel: 'منشور',
    draftLabel: 'مخفي',
    editBtn: 'تعديل',
    deleteBtn: 'حذف',
    projectTitleLabel: 'اسم المشروع',
    projectCategoryLabel: 'التصنيف (مثال: متجر إلكتروني / موقع شركة)',
    projectYearLabel: 'السنة',
    projectOrderLabel: 'الترتيب',
    projectLiveUrlLabel: 'رابط المشروع المباشر',
    projectDomainLabel: 'اسم النطاق الظاهر (اختياري)',
    projectImageLabel: 'رابط الصورة الرئيسية',
    projectPresetsLabel: 'صور جاهزة من الاستوديو:',
    projectGalleryLabel: 'صور المعرض الإضافية (مفصولة بفاصلة أو سطر جديد)',
    projectDescLabel: 'وصف المشروع',
    projectDeliverablesLabel: 'أبرز المكونات المنجزة (افصل بينها بفاصلة أو سطر جديد)',
    projectStackLabel: 'التقنيات المستخدمة (مفصولة بفاصلة)',
    projectValidationError: 'يرجى إدخال اسم المشروع، التصنيف، ووصف لا يقل عن 3 أحرف.',
    saveProjectBtn: 'حفظ المشروع',
    teamTitle: 'إدارة صلاحيات الأدمن',
    teamSubtitle: 'المشرف الرئيسي مفعّل تلقائياً، ويمكنك إضافة أي مشرف جديد عبر بريده الإلكتروني Google فقط.',
    primaryAdminLabel: 'المشرف الرئيسي المعتمد',
    addAdminTitle: 'إضافة مشرف بالبريد الإلكتروني',
    emailPlaceholder: 'example@gmail.com',
    addAdminBtn: 'إضافة مشرف',
    removeAdminBtn: 'إزالة',
    teamListEmpty: 'لا يوجد مشرفون إضافيون مضافون حالياً.',
    adminEmailInvalid: 'يرجى إدخال بريد إلكتروني صحيح.',
  },
  en: {
    dir: 'ltr',
    brand: 'Novaweb',
    adminBadge: 'Admin',
    backToSite: 'Back to Site',
    signInTitle: 'Novaweb Studio Admin',
    signInSubtitle: 'Sign in with an authorized Google account to manage projects, client inquiries, and team access.',
    signInGoogle: 'Continue with Google',
    signingIn: 'Signing in...',
    authChecking: 'Checking session...',
    unauthorizedTitle: 'Access Restricted',
    unauthorizedBody: 'This Google account is not authorized to access the Novaweb Admin workspace.',
    signedInAs: 'Signed in as:',
    switchAccount: 'Switch Account',
    signOut: 'Sign Out',
    navInquiries: 'Project Inquiries',
    navProjects: 'Portfolio Projects',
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
    emptyBody: 'Project briefs submitted through the Request Project page will appear here in real time.',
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
    projectsTitle: 'Novaweb Projects',
    projectsSubtitle: 'Add projects and control which ones appear on the Home hub versus the All Projects page.',
    projectsTotal: 'Total Projects',
    projectsFeaturedCount: 'Featured on Home',
    projectsPublishedCount: 'Published',
    homeLimitNote: 'Home showcases the first 3 projects with "Featured on Home" enabled, ordered by sort order.',
    addProjectBtn: 'Add Project',
    editProjectTitle: 'Edit Project',
    newProjectTitle: 'New Project',
    seedProjectsBtn: 'Import Default Projects (5)',
    seedingProjects: 'Importing...',
    loadingProjects: 'Loading projects from Firebase...',
    projectsEmptyTitle: 'No projects saved in Firestore yet',
    projectsEmptyBody: 'Add your first project or import the 5 built-in showcase projects to control Home placement from Admin.',
    featuredOnHomeLabel: 'Home Page',
    publishedLabel: 'Published',
    draftLabel: 'Hidden',
    editBtn: 'Edit',
    deleteBtn: 'Delete',
    projectTitleLabel: 'Project Title',
    projectCategoryLabel: 'Category (e.g. Company Website / E-Commerce)',
    projectYearLabel: 'Year',
    projectOrderLabel: 'Order',
    projectLiveUrlLabel: 'Live Project URL',
    projectDomainLabel: 'Display Domain Label (optional)',
    projectImageLabel: 'Main Cover Image URL',
    projectPresetsLabel: 'Studio Image Presets:',
    projectGalleryLabel: 'Gallery URLs (comma or newline separated)',
    projectDescLabel: 'Project Description',
    projectDeliverablesLabel: 'Key Deliverables (comma or newline separated)',
    projectStackLabel: 'Tech Stack (comma separated)',
    projectValidationError: 'Please enter a project title, category, and a description of at least 3 characters.',
    saveProjectBtn: 'Save Project',
    teamTitle: 'Administrator Access',
    teamSubtitle: 'Primary owner access is bootstrapped; grant additional admins by Google email address only.',
    primaryAdminLabel: 'Primary Studio Admin',
    addAdminTitle: 'Add Admin by Email',
    emailPlaceholder: 'example@gmail.com',
    addAdminBtn: 'Add Admin',
    removeAdminBtn: 'Remove',
    teamListEmpty: 'No additional admin emails added yet.',
    adminEmailInvalid: 'Please enter a valid email address.',
  },
  fr: {
    dir: 'ltr',
    brand: 'Novaweb',
    adminBadge: 'Admin',
    backToSite: 'Retour au site',
    signInTitle: 'Administration Novaweb',
    signInSubtitle: 'Connectez-vous avec un compte Google autorisé pour gérer les projets, demandes et administrateurs.',
    signInGoogle: 'Continuer avec Google',
    signingIn: 'Connexion...',
    authChecking: 'Vérification de la session...',
    unauthorizedTitle: 'Accès non autorisé',
    unauthorizedBody: "Ce compte Google n'a pas l'autorisation d'accéder à l'espace Admin Novaweb.",
    signedInAs: 'Connecté en tant que :',
    switchAccount: 'Changer de compte',
    signOut: 'Déconnexion',
    navInquiries: 'Demandes Projets',
    navProjects: 'Projets Portfolio',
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
    emptyBody: 'Les demandes envoyées depuis la page dédiée apparaîtront ici en temps réel.',
    loadingData: 'Chargement depuis Firebase...',
    detailTitle: 'Détails du projet',
    projectBrief: 'Description du projet',
    adminNoteLabel: 'Notes internes',
    adminNotePlaceholder: 'Ajouter une note de suivi, budget ou rendez-vous...',
    saveChanges: 'Enregistrer',
    saving: 'Enregistrement...',
    saved: 'Enregistré',
    deleteInquiry: 'Supprimer',
    confirmDelete: 'Confirmer',
    cancel: 'Annuler',
    replyWhatsapp: 'Répondre WhatsApp',
    replyEmail: 'Envoyer un e-mail',
    projectsTitle: 'Projets Novaweb',
    projectsSubtitle: 'Ajoutez vos projets et choisissez ceux affichés en page d’accueil et dans Tous les projets.',
    projectsTotal: 'Total Projets',
    projectsFeaturedCount: 'En page d’accueil',
    projectsPublishedCount: 'Publiés',
    homeLimitNote: 'La page d’accueil affiche les 3 premiers projets marqués « Page d’accueil » selon leur ordre.',
    addProjectBtn: 'Ajouter un projet',
    editProjectTitle: 'Modifier le projet',
    newProjectTitle: 'Nouveau projet',
    seedProjectsBtn: 'Importer les 5 projets par défaut',
    seedingProjects: 'Importation...',
    loadingProjects: 'Chargement des projets...',
    projectsEmptyTitle: 'Aucun projet enregistré dans Firebase',
    projectsEmptyBody: 'Ajoutez un premier projet ou importez les 5 projets de démonstration pour gérer l’accueil.',
    featuredOnHomeLabel: 'Accueil',
    publishedLabel: 'Publié',
    draftLabel: 'Masqué',
    editBtn: 'Modifier',
    deleteBtn: 'Supprimer',
    projectTitleLabel: 'Nom du projet',
    projectCategoryLabel: 'Catégorie (ex: Site Web / E-Commerce)',
    projectYearLabel: 'Année',
    projectOrderLabel: 'Ordre',
    projectLiveUrlLabel: 'URL du projet en ligne',
    projectDomainLabel: 'Nom de domaine affiché (optionnel)',
    projectImageLabel: 'URL de l’image principale',
    projectPresetsLabel: 'Images du studio :',
    projectGalleryLabel: 'Galerie (séparées par virgule ou saut de ligne)',
    projectDescLabel: 'Description du projet',
    projectDeliverablesLabel: 'Livrables clés (virgule ou saut de ligne)',
    projectStackLabel: 'Technologies (séparées par virgule)',
    projectValidationError: 'Veuillez saisir le nom, la catégorie et une description d’au moins 3 caractères.',
    saveProjectBtn: 'Enregistrer le projet',
    teamTitle: 'Gestion des accès Admin',
    teamSubtitle: 'Le compte principal est actif par défaut. Ajoutez de nouveaux admins uniquement par e-mail Google.',
    primaryAdminLabel: 'Administrateur Principal',
    addAdminTitle: 'Ajouter un admin par e-mail',
    emailPlaceholder: 'exemple@gmail.com',
    addAdminBtn: 'Ajouter',
    removeAdminBtn: 'Retirer',
    teamListEmpty: 'Aucun administrateur supplémentaire ajouté.',
    adminEmailInvalid: 'Veuillez saisir une adresse e-mail valide.',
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

function splitListField(raw: string): string[] {
  return raw
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function toProjectInput(p: PortfolioProjectRecord, overrides?: Partial<PortfolioProjectInput>): PortfolioProjectInput {
  return {
    title: p.title,
    category: p.category,
    description: p.description,
    image: p.image,
    gallery: p.gallery,
    liveUrl: p.liveUrl,
    domainLabel: p.domainLabel,
    year: p.year,
    deliverables: p.deliverables,
    stack: p.stack,
    featuredOnHome: p.featuredOnHome,
    published: p.published,
    sortOrder: p.sortOrder,
    ...overrides,
  };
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

  // Selected inquiry drawer edit state
  const [draftStatus, setDraftStatus] = useState<InquiryStatus>('new');
  const [draftNote, setDraftNote] = useState('');
  const [savingUpdate, setSavingUpdate] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Projects tab state
  const [projects, setProjects] = useState<PortfolioProjectRecord[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [projectDrawerOpen, setProjectDrawerOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectForm, setProjectForm] = useState<ProjectFormState>(EMPTY_PROJECT_FORM);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [projectFormError, setProjectFormError] = useState('');
  const [savingProject, setSavingProject] = useState(false);
  const [togglingProjectId, setTogglingProjectId] = useState<string | null>(null);
  const [confirmDeleteProjectId, setConfirmDeleteProjectId] = useState<string | null>(null);
  const [deletingProject, setDeletingProject] = useState(false);
  const [seedingProjects, setSeedingProjects] = useState(false);

  // Team tab state (Email-only)
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [addingAdmin, setAddingAdmin] = useState(false);
  const [removingAdminEmail, setRemovingAdminEmail] = useState<string | null>(null);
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
      setProjects([]);
      return undefined;
    }

    setLoadingInquiries(true);
    setLoadingProjects(true);
    setDataError('');

    const unsubInq = subscribeInquiries(
      (items) => {
        setInquiries(items);
        setLoadingInquiries(false);
      },
      (err) => {
        setDataError(err.message);
        setLoadingInquiries(false);
      },
    );

    const unsubProj = subscribeAllProjectsAdmin(
      (items) => {
        setProjects(items);
        setLoadingProjects(false);
      },
      (err) => {
        setDataError(err.message);
        setLoadingProjects(false);
      },
    );

    return () => {
      unsubInq();
      unsubProj();
    };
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

  const projectKpis = useMemo(() => {
    let featured = 0;
    let published = 0;
    for (const p of projects) {
      if (p.featuredOnHome) featured += 1;
      if (p.published) published += 1;
    }
    return { total: projects.length, featured, published };
  }, [projects]);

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

  const openNewProjectDrawer = () => {
    setEditingProjectId(null);
    setProjectForm({
      ...EMPTY_PROJECT_FORM,
      sortOrder: projects.length + 1,
    });
    setProjectFormError('');
    setProjectDrawerOpen(true);
  };

  const openEditProjectDrawer = (proj: PortfolioProjectRecord) => {
    setEditingProjectId(proj.id);
    setProjectForm({
      title: proj.title,
      category: proj.category,
      description: proj.description,
      image: proj.image,
      galleryText: proj.gallery.join(', '),
      liveUrl: proj.liveUrl,
      domainLabel: proj.domainLabel,
      year: proj.year,
      deliverablesText: proj.deliverables.join('\n'),
      stackText: proj.stack.join(', '),
      featuredOnHome: proj.featuredOnHome,
      published: proj.published,
      sortOrder: proj.sortOrder,
    });
    setProjectFormError('');
    setProjectDrawerOpen(true);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingProject) return;

    if (
      projectForm.title.trim().length < 1 ||
      projectForm.category.trim().length < 1 ||
      projectForm.description.trim().length < 3
    ) {
      setProjectFormError(copy.projectValidationError);
      return;
    }

    setProjectFormError('');
    setSavingProject(true);
    try {
      const payload: PortfolioProjectInput = {
        title: projectForm.title,
        category: projectForm.category,
        description: projectForm.description,
        image: projectForm.image || '/projects/nilvia.png',
        gallery: splitListField(projectForm.galleryText),
        liveUrl: projectForm.liveUrl || 'https://novawebdv.com',
        domainLabel: projectForm.domainLabel,
        year: projectForm.year || '2026',
        deliverables: splitListField(projectForm.deliverablesText),
        stack: splitListField(projectForm.stackText),
        featuredOnHome: projectForm.featuredOnHome,
        published: projectForm.published,
        sortOrder: Number.isFinite(projectForm.sortOrder) ? projectForm.sortOrder : projects.length + 1,
      };

      if (editingProjectId) {
        await updateProjectAdmin(editingProjectId, payload);
      } else {
        await createProjectAdmin(payload);
      }
      setProjectDrawerOpen(false);
    } catch (err) {
      setProjectFormError(err instanceof Error ? err.message : 'Failed to save project');
    } finally {
      setSavingProject(false);
    }
  };

  const handleToggleProjectFlag = async (
    proj: PortfolioProjectRecord,
    field: 'featuredOnHome' | 'published',
  ) => {
    if (togglingProjectId) return;
    setTogglingProjectId(proj.id);
    setDataError('');
    try {
      await updateProjectAdmin(proj.id, toProjectInput(proj, { [field]: !proj[field] }));
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to update project');
    } finally {
      setTogglingProjectId(null);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (deletingProject) return;
    setDeletingProject(true);
    try {
      await deleteProjectAdmin(projectId);
      setConfirmDeleteProjectId(null);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to delete project');
    } finally {
      setDeletingProject(false);
    }
  };

  const handleSeedDefaultProjects = async () => {
    if (seedingProjects) return;
    setSeedingProjects(true);
    setDataError('');
    try {
      for (const item of DEFAULT_SEED_PROJECTS) {
        await createProjectAdmin(item);
      }
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to import default projects');
    } finally {
      setSeedingProjects(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newAdminEmail.trim().toLowerCase();
    if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(clean)) {
      setTeamError(copy.adminEmailInvalid);
      return;
    }
    setAddingAdmin(true);
    setTeamError('');
    try {
      await addAdminByEmail(clean);
      const updated = await listAdmins();
      setAdmins(updated);
      setNewAdminEmail('');
    } catch (err) {
      setTeamError(err instanceof Error ? err.message : 'Failed to add admin');
    } finally {
      setAddingAdmin(false);
    }
  };

  const handleRemoveAdmin = async (emailId: string) => {
    if (removingAdminEmail) return;
    setRemovingAdminEmail(emailId);
    setTeamError('');
    try {
      await deleteAdminByEmail(emailId);
      const updated = await listAdmins();
      setAdmins(updated);
    } catch (err) {
      setTeamError(err instanceof Error ? err.message : 'Failed to remove admin');
    } finally {
      setRemovingAdminEmail(null);
    }
  };

  const currentTabLabel =
    tab === 'inquiries' ? copy.navInquiries : tab === 'projects' ? copy.navProjects : copy.navTeam;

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
              onClick={() => setTab('projects')}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                tab === 'projects'
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <FolderKanban className="size-4" />
                <span>{copy.navProjects}</span>
              </span>
              {projects.length > 0 && (
                <span className="rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-foreground">
                  {projects.length}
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
      <div className="flex min-w-0 flex-1 flex-col bg-[radial-gradient(ellipse_at_top,color-mix(in_srgb,var(--accent)_7%,transparent),transparent_60%)]">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-border/80 bg-background/85 px-4 py-3 backdrop-blur-xl sm:px-6">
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
                onClick={() => setTab('projects')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  tab === 'projects' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground'
                }`}
              >
                {copy.navProjects}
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
              {copy.brand} / {currentTabLabel}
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
                              <td className="px-4 py-2.5 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                <select
                                  value={item.status}
                                  onChange={async (e) => {
                                    const nextStatus = e.target.value as InquiryStatus;
                                    try {
                                      await updateInquiryAdmin(item.id, {
                                        status: nextStatus,
                                        adminNote: item.adminNote ?? '',
                                      });
                                    } catch (err) {
                                      console.error(err);
                                    }
                                  }}
                                  className={`cursor-pointer rounded-lg border px-2 py-1 text-[11px] font-medium outline-none transition-colors ${STATUS_BADGE_STYLES[item.status]}`}
                                >
                                  {(['new', 'in_review', 'contacted', 'completed', 'archived'] as InquiryStatus[]).map(
                                    (st) => (
                                      <option key={st} value={st} className="bg-card text-foreground">
                                        {copy.statuses[st]}
                                      </option>
                                    ),
                                  )}
                                </select>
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
          ) : tab === 'projects' ? (
            /* Portfolio Projects Management View */
            <div className="space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h1 className="text-lg font-semibold tracking-tight text-foreground">{copy.projectsTitle}</h1>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{copy.projectsSubtitle}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {projects.length === 0 && (
                    <button
                      type="button"
                      onClick={handleSeedDefaultProjects}
                      disabled={seedingProjects}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-accent/40 bg-accent-soft px-3.5 text-xs font-medium text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-60"
                    >
                      {seedingProjects ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="size-3.5" />
                      )}
                      <span>{seedingProjects ? copy.seedingProjects : copy.seedProjectsBtn}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={openNewProjectDrawer}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-foreground px-3.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
                  >
                    <Plus className="size-3.5" />
                    <span>{copy.addProjectBtn}</span>
                  </button>
                </div>
              </div>

              {/* Project KPIs */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-xs text-muted-foreground">{copy.projectsTotal}</p>
                  <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-foreground">
                    {projectKpis.total}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-xs text-muted-foreground">{copy.projectsFeaturedCount}</p>
                  <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-accent-ink">
                    {projectKpis.featured}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-xs text-muted-foreground">{copy.projectsPublishedCount}</p>
                  <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-foreground">
                    {projectKpis.published}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
                {copy.homeLimitNote}
              </div>

              {loadingProjects ? (
                <div className="flex items-center justify-center gap-2.5 rounded-xl border border-border bg-card py-16 text-xs text-muted-foreground">
                  <Loader2 className="size-4 animate-spin text-accent" />
                  <span>{copy.loadingProjects}</span>
                </div>
              ) : projects.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card px-4 py-16 text-center">
                  <div className="flex size-11 items-center justify-center rounded-xl border border-border bg-muted/60 text-muted-foreground">
                    <FolderKanban className="size-5" />
                  </div>
                  <h2 className="mt-3 text-sm font-medium text-foreground">{copy.projectsEmptyTitle}</h2>
                  <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
                    {copy.projectsEmptyBody}
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {projects.map((proj) => {
                    const isBusy = togglingProjectId === proj.id;
                    const confirmingDel = confirmDeleteProjectId === proj.id;
                    return (
                      <article
                        key={proj.id}
                        className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-card/95 p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md"
                      >
                        <div>
                          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-border bg-muted">
                            <img
                              src={proj.image}
                              alt={proj.title}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover object-top"
                            />
                            <span
                              dir="ltr"
                              className="absolute top-2 start-2 rounded-md border border-border bg-background/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-foreground"
                            >
                              #{proj.sortOrder}
                            </span>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                            <span className="truncate font-medium text-accent-ink">
                              {proj.category.split('(')[0].trim()}
                            </span>
                            <span dir="ltr" className="shrink-0 font-mono">
                              {proj.year}
                            </span>
                          </div>

                          <h2 className="mt-1 truncate text-sm font-semibold text-foreground">{proj.title}</h2>
                          <p dir="ltr" className="truncate font-mono text-[11px] text-muted-foreground">
                            {proj.domainLabel}
                          </p>
                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                            {proj.description}
                          </p>
                        </div>

                        <div className="mt-4 space-y-2.5 border-t border-border pt-3.5">
                          {/* Direct Home & Publish Toggles */}
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleToggleProjectFlag(proj, 'featuredOnHome')}
                              className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2 text-[11px] font-medium transition-colors ${
                                proj.featuredOnHome
                                  ? 'border-accent/50 bg-accent-soft text-accent-ink'
                                  : 'border-border bg-background text-muted-foreground hover:text-foreground'
                              }`}
                            >
                              {isBusy ? (
                                <Loader2 className="size-3 animate-spin" />
                              ) : (
                                <Home className="size-3" />
                              )}
                              <span>{copy.featuredOnHomeLabel}</span>
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleToggleProjectFlag(proj, 'published')}
                              className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2 text-[11px] font-medium transition-colors ${
                                proj.published
                                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                  : 'border-border bg-background text-muted-foreground hover:text-foreground'
                              }`}
                            >
                              {proj.published ? (
                                <Eye className="size-3" />
                              ) : (
                                <EyeOff className="size-3" />
                              )}
                              <span>{proj.published ? copy.publishedLabel : copy.draftLabel}</span>
                            </button>
                          </div>

                          {/* Edit + Visit + Delete Actions */}
                          {confirmingDel ? (
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                disabled={deletingProject}
                                onClick={() => handleDeleteProject(proj.id)}
                                className="inline-flex h-8 items-center justify-center gap-1 rounded-lg bg-red-600 px-2.5 text-[11px] font-medium text-white hover:bg-red-700 disabled:opacity-60"
                              >
                                {deletingProject && <Loader2 className="size-3 animate-spin" />}
                                <span>{copy.confirmDelete}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteProjectId(null)}
                                className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-background px-2.5 text-[11px] font-medium text-foreground hover:bg-muted"
                              >
                                {copy.cancel}
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditProjectDrawer(proj)}
                                className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-[11px] font-medium text-foreground hover:bg-muted"
                              >
                                <Edit3 className="size-3" />
                                <span>{copy.editBtn}</span>
                              </button>
                              <a
                                href={proj.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={proj.title}
                                className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-muted"
                              >
                                <ArrowUpRight className="size-3.5" />
                              </a>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteProjectId(proj.id)}
                                aria-label={copy.deleteBtn}
                                className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-red-600 hover:bg-red-500/10 dark:text-red-400"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* Team Access View (Email-only Admin Management) */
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
                      {admins.map((adm) => {
                        const isProtected =
                          adm.id.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL ||
                          adm.id.toLowerCase() === user.email?.trim().toLowerCase();
                        const removing = removingAdminEmail === adm.id;
                        return (
                          <li key={adm.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                            <div className="min-w-0">
                              <p className="truncate font-mono font-medium text-foreground" dir="ltr">
                                {adm.email}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-[10px] font-medium uppercase">
                                {adm.role}
                              </span>
                              {!isProtected && (
                                <button
                                  type="button"
                                  disabled={removing}
                                  onClick={() => handleRemoveAdmin(adm.id)}
                                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-border bg-background px-2 text-[11px] font-medium text-red-600 hover:bg-red-500/10 disabled:opacity-50 dark:text-red-400"
                                >
                                  {removing ? (
                                    <Loader2 className="size-3 animate-spin" />
                                  ) : (
                                    <Trash2 className="size-3" />
                                  )}
                                  <span>{copy.removeAdminBtn}</span>
                                </button>
                              )}
                            </div>
                          </li>
                        );
                      })}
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
                    type="email"
                    value={newAdminEmail}
                    onChange={(e) => {
                      setNewAdminEmail(e.target.value);
                      if (teamError) setTeamError('');
                    }}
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
                    disabled={addingAdmin || !newAdminEmail.trim()}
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

      {/* Add / Edit Project Slide-over Drawer */}
      {projectDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
          onClick={() => setProjectDrawerOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={editingProjectId ? copy.editProjectTitle : copy.newProjectTitle}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto border-s border-border bg-card p-5 shadow-2xl sm:p-6"
          >
            <form onSubmit={handleSaveProject} className="flex flex-1 flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <h2 className="text-lg font-semibold text-foreground">
                    {editingProjectId ? copy.editProjectTitle : copy.newProjectTitle}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setProjectDrawerOpen(false)}
                    aria-label={copy.cancel}
                    className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-muted"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground" htmlFor="proj-title">
                      {copy.projectTitleLabel}
                    </label>
                    <input
                      id="proj-title"
                      type="text"
                      value={projectForm.title}
                      onChange={(e) => setProjectForm((prev) => ({ ...prev, title: e.target.value }))}
                      className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground" htmlFor="proj-cat">
                      {copy.projectCategoryLabel}
                    </label>
                    <input
                      id="proj-cat"
                      type="text"
                      value={projectForm.category}
                      onChange={(e) => setProjectForm((prev) => ({ ...prev, category: e.target.value }))}
                      className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground" htmlFor="proj-year">
                      {copy.projectYearLabel}
                    </label>
                    <input
                      id="proj-year"
                      type="text"
                      dir="ltr"
                      value={projectForm.year}
                      onChange={(e) => setProjectForm((prev) => ({ ...prev, year: e.target.value }))}
                      className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-3 font-mono text-xs text-foreground focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground" htmlFor="proj-order">
                      {copy.projectOrderLabel}
                    </label>
                    <input
                      id="proj-order"
                      type="number"
                      min={1}
                      max={999}
                      dir="ltr"
                      value={projectForm.sortOrder}
                      onChange={(e) =>
                        setProjectForm((prev) => ({
                          ...prev,
                          sortOrder: Number(e.target.value) || 1,
                        }))
                      }
                      className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-3 font-mono text-xs text-foreground focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground" htmlFor="proj-url">
                      {copy.projectLiveUrlLabel}
                    </label>
                    <input
                      id="proj-url"
                      type="text"
                      dir="ltr"
                      value={projectForm.liveUrl}
                      onChange={(e) => setProjectForm((prev) => ({ ...prev, liveUrl: e.target.value }))}
                      className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-3 font-mono text-xs text-foreground focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground" htmlFor="proj-domain">
                      {copy.projectDomainLabel}
                    </label>
                    <input
                      id="proj-domain"
                      type="text"
                      dir="ltr"
                      value={projectForm.domainLabel}
                      onChange={(e) => setProjectForm((prev) => ({ ...prev, domainLabel: e.target.value }))}
                      className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-3 font-mono text-xs text-foreground focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-medium text-muted-foreground" htmlFor="proj-image">
                      {copy.projectImageLabel}
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-muted">
                      <span>{uploadingImage ? '...' : 'ImgBB +'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingImage}
                        className="sr-only"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploadingImage(true);
                          try {
                            const url = await uploadImageToImgBB(file);
                            setProjectForm((prev) => ({ ...prev, image: url }));
                          } catch (err) {
                            console.error(err);
                          } finally {
                            setUploadingImage(false);
                            e.target.value = '';
                          }
                        }}
                      />
                    </label>
                  </div>
                  <input
                    id="proj-image"
                    type="text"
                    dir="ltr"
                    value={projectForm.image}
                    onChange={(e) => setProjectForm((prev) => ({ ...prev, image: e.target.value }))}
                    className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-3 font-mono text-xs text-foreground focus:border-accent focus:outline-none"
                  />
                  <div className="mt-2">
                    <p className="text-[11px] text-muted-foreground">{copy.projectPresetsLabel}</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {IMAGE_PRESETS.map((preset) => (
                        <button
                          key={preset.path}
                          type="button"
                          onClick={() => setProjectForm((prev) => ({ ...prev, image: preset.path }))}
                          className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                            projectForm.image === preset.path
                              ? 'border-accent bg-accent-soft text-accent-ink'
                              : 'border-border bg-background text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-medium text-muted-foreground" htmlFor="proj-gallery">
                      {copy.projectGalleryLabel}
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-muted">
                      <span>{uploadingGallery ? '...' : 'ImgBB +'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={uploadingGallery}
                        className="sr-only"
                        onChange={async (e) => {
                          const files = Array.from(e.target.files ?? []);
                          if (!files.length) return;
                          setUploadingGallery(true);
                          try {
                            const urls = await Promise.all(files.map(uploadImageToImgBB));
                            setProjectForm((prev) => ({
                              ...prev,
                              galleryText: [prev.galleryText.trim(), ...urls].filter(Boolean).join(', '),
                            }));
                          } catch (err) {
                            console.error(err);
                          } finally {
                            setUploadingGallery(false);
                            e.target.value = '';
                          }
                        }}
                      />
                    </label>
                  </div>
                  <textarea
                    id="proj-gallery"
                    rows={2}
                    dir="ltr"
                    value={projectForm.galleryText}
                    onChange={(e) => setProjectForm((prev) => ({ ...prev, galleryText: e.target.value }))}
                    placeholder="/projects/nilvia.png, /projects/nilvia-1.png"
                    className="mt-1 w-full rounded-xl border border-border bg-background p-2.5 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground" htmlFor="proj-desc">
                    {copy.projectDescLabel}
                  </label>
                  <textarea
                    id="proj-desc"
                    rows={3}
                    value={projectForm.description}
                    onChange={(e) => setProjectForm((prev) => ({ ...prev, description: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-border bg-background p-2.5 text-xs text-foreground focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground" htmlFor="proj-deliv">
                    {copy.projectDeliverablesLabel}
                  </label>
                  <textarea
                    id="proj-deliv"
                    rows={3}
                    value={projectForm.deliverablesText}
                    onChange={(e) => setProjectForm((prev) => ({ ...prev, deliverablesText: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-border bg-background p-2.5 text-xs text-foreground focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground" htmlFor="proj-stack">
                    {copy.projectStackLabel}
                  </label>
                  <input
                    id="proj-stack"
                    type="text"
                    dir="ltr"
                    value={projectForm.stackText}
                    onChange={(e) => setProjectForm((prev) => ({ ...prev, stackText: e.target.value }))}
                    className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-3 font-mono text-xs text-foreground focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-muted/40 p-3">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                    <input
                      type="checkbox"
                      checked={projectForm.featuredOnHome}
                      onChange={(e) =>
                        setProjectForm((prev) => ({ ...prev, featuredOnHome: e.target.checked }))
                      }
                      className="size-4 accent-emerald-600"
                    />
                    <span>{copy.featuredOnHomeLabel}</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                    <input
                      type="checkbox"
                      checked={projectForm.published}
                      onChange={(e) =>
                        setProjectForm((prev) => ({ ...prev, published: e.target.checked }))
                      }
                      className="size-4 accent-emerald-600"
                    />
                    <span>{copy.publishedLabel}</span>
                  </label>
                </div>

                {projectFormError && (
                  <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
                    {projectFormError}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setProjectDrawerOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background px-4 text-xs font-medium text-foreground hover:bg-muted"
                >
                  {copy.cancel}
                </button>
                <button
                  type="submit"
                  disabled={savingProject}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-foreground px-4 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {savingProject && <Loader2 className="size-3.5 animate-spin" />}
                  <span>{copy.saveProjectBtn}</span>
                </button>
              </div>
            </form>
          </aside>
        </div>
      )}

      {/* Slide-over Inquiry Detail Drawer */}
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
                <button
                  type="button"
                  onClick={() => {
                    const msgLines = (selectedInquiry.message || '')
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean);
                    const items = msgLines.slice(0, 8).map((line, i) => ({
                      title: i === 0 ? selectedInquiry.packageName : `تفصيل ${i}`,
                      details: line,
                      priceLabel: i === 0 ? selectedInquiry.packageName : '—',
                    }));
                    if (!items.length) {
                      items.push({
                        title: selectedInquiry.packageName,
                        details: selectedInquiry.message || '—',
                        priceLabel: selectedInquiry.packageName,
                      });
                    }
                    openPrintableQuotePdf({
                      reference: `NW-${selectedInquiry.id.slice(0, 6).toUpperCase()}`,
                      date: new Date().toLocaleDateString('fr-FR'),
                      clientName: selectedInquiry.name,
                      projectName: selectedInquiry.packageName,
                      projectType: selectedInquiry.packageName,
                      items,
                      totalLabel: selectedInquiry.packageName,
                      depositLabel: '50%',
                      balanceLabel: '50%',
                    });
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-accent/40 bg-accent-soft px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  <span>PDF فاتورة</span>
                </button>
              </div>

              {/* Editable Status + Admin Note */}
              <div className="mt-5 space-y-3 border-t border-border pt-4">
                <div>
                  <span className="block text-xs font-medium text-muted-foreground">
                    {copy.colStatus}
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {(['new', 'in_review', 'contacted', 'completed', 'archived'] as InquiryStatus[]).map((st) => {
                      const active = draftStatus === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          disabled={savingUpdate}
                          onClick={async () => {
                            setDraftStatus(st);
                            setSavingUpdate(true);
                            setSavedNotice(false);
                            try {
                              await updateInquiryAdmin(selectedInquiry.id, {
                                status: st,
                                adminNote: draftNote,
                              });
                              setSavedNotice(true);
                            } catch (err) {
                              console.error(err);
                            } finally {
                              setSavingUpdate(false);
                            }
                          }}
                          className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                            active
                              ? 'border-accent bg-accent text-accent-foreground'
                              : 'border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground'
                          }`}
                        >
                          {copy.statuses[st]}
                        </button>
                      );
                    })}
                  </div>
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
