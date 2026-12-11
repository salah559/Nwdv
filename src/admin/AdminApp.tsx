import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  FileText,
  Wrench,
  MessageSquareQuote,
  Users,
  Headphones,
  Calculator,
  Image as ImageIcon,
  Globe,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  Plus,
  Trash2,
  Edit,
  CheckCircle,
  Clock,
  AlertCircle,
  Save,
  RefreshCw,
  Eye,
  ArrowUpRight
} from 'lucide-react';

interface AdminUser {
  authUserId: string;
  profileId: string;
  email: string;
  role: string;
  permissions: string[];
}

export default function AdminApp() {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [lang, setLang] = useState<'en' | 'fr' | 'ar'>('en');
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const labels = {
    en: {
      dashboard: 'Dashboard',
      projects: 'Projects',
      blog: 'Blog Articles',
      services: 'Services',
      testimonials: 'Testimonials & Team',
      leads: 'CRM / Inquiries',
      pricing: 'Pricing Calculator',
      media: 'Media Library',
      settings: 'SEO & Settings',
      permissions: 'Admins & Audit Logs',
      signOut: 'Sign Out',
      viewSite: 'View Site',
      overviewTitle: 'Dashboard Overview',
      totalInquiries: 'Total Inquiries',
      activeProjects: 'Active Projects',
      blogArticles: 'Blog Articles',
      servicesManaged: 'Services Managed',
      recentInquiries: 'Recent Client Inquiries',
      viewAllLeads: 'View All Leads →'
    },
    fr: {
      dashboard: 'Tableau de bord',
      projects: 'Projets',
      blog: 'Articles du blog',
      services: 'Services',
      testimonials: 'Témoignages & Équipe',
      leads: 'CRM / Demandes',
      pricing: 'Calculateur de prix',
      media: 'Médiathèque',
      settings: 'SEO & Paramètres',
      permissions: 'Admins & Journaux',
      signOut: 'Déconnexion',
      viewSite: 'Voir le site',
      overviewTitle: 'Aperçu du tableau de bord',
      totalInquiries: 'Total des demandes',
      activeProjects: 'Projets actifs',
      blogArticles: 'Articles',
      servicesManaged: 'Services gérés',
      recentInquiries: 'Demandes récentes',
      viewAllLeads: 'Voir toutes les demandes →'
    },
    ar: {
      dashboard: 'لوحة التحكم',
      projects: 'المشاريع',
      blog: 'مقالات المدونة',
      services: 'الخدمات',
      testimonials: 'آراء العملاء والفريق',
      leads: 'الطلبات والعملاء (CRM)',
      pricing: 'حاسبة الأسعار',
      media: 'مكتبة الوسائط',
      settings: 'الإعدادات وSEO',
      permissions: 'المشرفون وسجل النشاط',
      signOut: 'تسجيل الخروج',
      viewSite: 'عرض الموقع',
      overviewTitle: 'نظرة عامة على لوحة التحكم',
      totalInquiries: 'إجمالي الطلبات',
      activeProjects: 'المشاريع النشطة',
      blogArticles: 'المقالات',
      servicesManaged: 'الخدمات المتاحة',
      recentInquiries: 'أحدث طلبات العملاء',
      viewAllLeads: 'عرض كل الطلبات ←'
    }
  }[lang];

  // Module States
  const [projects, setProjects] = useState<any[]>([]);
  const [articles, setArticles] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [team, setTeam] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [pricing, setPricing] = useState<{ tiers: any[]; addons: any[] }>({ tiers: [], addons: [] });
  const [media, setMedia] = useState<any[]>([]);
  const [settings, setSettings] = useState<any[]>([]);
  const [settingsDraft, setSettingsDraft] = useState<Record<string, string>>({});
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  // Modals & Editing states
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [modalType, setModalType] = useState<string | null>(null); // 'project', 'article', 'service', etc.
  const [modalError, setModalError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (admin) {
      loadModuleData(activeTab);
    }
  }, [activeTab, admin]);

  async function checkAuth() {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (!res.ok || !data.ok) {
        window.location.href = '/admin-login.html';
        return;
      }
      setAdmin(data.admin);
      setLoading(false);
    } catch {
      window.location.href = '/admin-login.html';
    }
  }

  async function handleLogout() {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'X-CSRF-Token': getCsrfToken() }
      });
    } finally {
      window.location.href = '/admin-login.html';
    }
  }

  function getCsrfToken() {
    const match = document.cookie.match(/novaweb_csrf=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
  }

  async function loadModuleData(tab: string) {
    try {
      if (tab === 'dashboard' || tab === 'projects') {
        const res = await fetch('/api/admin/projects');
        const d = await res.json();
        if (d.ok) setProjects(d.data || []);
      }
      if (tab === 'dashboard' || tab === 'blog') {
        const res = await fetch('/api/admin/articles');
        const d = await res.json();
        if (d.ok) setArticles(d.data || []);
      }
      if (tab === 'dashboard' || tab === 'services') {
        const res = await fetch('/api/admin/services');
        const d = await res.json();
        if (d.ok) setServices(d.data || []);
      }
      if (tab === 'testimonials') {
        const res = await fetch('/api/admin/testimonials');
        const d = await res.json();
        if (d.ok) setTestimonials(d.data || []);
        const teamRes = await fetch('/api/admin/team');
        const teamD = await teamRes.json();
        if (teamD.ok) setTeam(teamD.data || []);
      }
      if (tab === 'dashboard' || tab === 'leads') {
        const res = await fetch('/api/admin/inquiries');
        const d = await res.json();
        if (d.ok) setInquiries(d.data || []);
      }
      if (tab === 'pricing') {
        const res = await fetch('/api/admin/pricing');
        const d = await res.json();
        if (d.ok) setPricing(d.data || { tiers: [], addons: [] });
      }
      if (tab === 'media') {
        const res = await fetch('/api/admin/media');
        const d = await res.json();
        if (d.ok) setMedia(d.data || []);
      }
      if (tab === 'settings') {
        const res = await fetch('/api/admin/settings');
        const d = await res.json();
        if (d.ok) {
          const rows = d.data || [];
          setSettings(rows);
          const draft: Record<string, string> = {};
          for (const row of rows) {
            draft[row.key] = typeof row.value === 'string' ? row.value : JSON.stringify(row.value);
          }
          setSettingsDraft(draft);
        }
      }
      if (tab === 'permissions') {
        const uRes = await fetch('/api/admin/admin-users');
        const uD = await uRes.json();
        if (uD.ok) setAdminUsers(uD.data || []);

        const lRes = await fetch('/api/admin/audit-logs');
        const lD = await lRes.json();
        if (lD.ok) setAuditLogs(lD.data || []);
      }
    } catch (err) {
      console.error('Failed to load module data:', err);
    }
  }

  async function handleDelete(resource: string, id: string) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      const res = await fetch(`/api/admin/${resource}/${id}`, {
        method: 'DELETE',
        headers: { 'X-CSRF-Token': getCsrfToken() }
      });
      const d = await res.json();
      if (d.ok) {
        setStatusMessage({ type: 'success', text: 'Item deleted successfully.' });
        loadModuleData(activeTab);
      } else {
        throw new Error(d.error || 'Failed to delete');
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message });
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', fontFamily: 'DM Sans, sans-serif' }}>
        <p style={{ fontSize: '16px', fontWeight: 600, color: '#64748b' }}>Authenticating NovaWeb Admin Session...</p>
      </div>
    );
  }

  const isRtl = lang === 'ar';

  return (
    <div style={{ display: 'flex', minHeight: '100vh', direction: isRtl ? 'rtl' : 'ltr', background: '#f8fafc' }}>
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          width: '260px',
          background: '#0f172a',
          color: '#f8fafc',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: isRtl ? 'auto' : 0,
          right: isRtl ? 0 : 'auto',
          zIndex: 50,
          transition: 'transform 0.3s ease'
        }}
        className={`nw-admin-sidebar ${sidebarOpen ? 'translate-x-0' : (isRtl ? 'translate-x-full md:translate-x-0' : '-translate-x-full md:translate-x-0')}`}
      >
        <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 700, fontSize: '18px' }}>
            <svg style={{ width: '28px', height: '28px' }} viewBox="146 244 708 512">
              <polygon fill="#82CAFA" points="244,280 328,280 502,720 418,720"/>
              <polygon fill="#4BAEEF" points="498,280 582,280 756,720 672,720"/>
              <polygon fill="#FFFFFF" points="244,280 328,280 248,720 164,720"/>
              <polygon fill="#FFFFFF" points="498,280 582,280 502,720 418,720"/>
              <polygon fill="#FFFFFF" points="752,280 836,280 756,720 672,720"/>
            </svg>
            <span>NovaWeb <span style={{ fontSize: '11px', color: '#38bdf8', background: 'rgba(56,189,248,0.1)', padding: '2px 6px', borderRadius: '4px' }}>Admin</span></span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden" style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <nav style={{ flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {[
            { id: 'dashboard', label: labels.dashboard, icon: LayoutDashboard },
            { id: 'projects', label: labels.projects, icon: FolderKanban },
            { id: 'blog', label: labels.blog, icon: FileText },
            { id: 'services', label: labels.services, icon: Wrench },
            { id: 'testimonials', label: labels.testimonials, icon: MessageSquareQuote },
            { id: 'leads', label: labels.leads, icon: Headphones, badge: inquiries.length },
            { id: 'pricing', label: labels.pricing, icon: Calculator },
            { id: 'media', label: labels.media, icon: ImageIcon },
            { id: 'settings', label: labels.settings, icon: Globe },
            { id: 'permissions', label: labels.permissions, icon: ShieldCheck }
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '6px',
                  border: 'none',
                  background: active ? '#1e293b' : 'transparent',
                  color: active ? '#38bdf8' : '#94a3b8',
                  fontWeight: active ? 600 : 500,
                  fontSize: '14px',
                  cursor: 'pointer',
                  textAlign: isRtl ? 'right' : 'left',
                  transition: 'all 0.2s'
                }}
              >
                <Icon size={18} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge ? (
                  <span style={{ background: '#0284c7', color: '#fff', fontSize: '11px', padding: '2px 6px', borderRadius: '10px' }}>{item.badge}</span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div style={{ padding: '16px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#38bdf8', color: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '14px' }}>
              {admin?.email?.[0]?.toUpperCase() || 'A'}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <p style={{ fontSize: '13px', fontWeight: 600, color: '#f8fafc', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{admin?.email}</p>
              <p style={{ fontSize: '11px', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{admin?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '8px', background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: 'none', borderRadius: '6px', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
          >
            <LogOut size={16} />
            <span>{labels.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }} className={`ml-0 ${isRtl ? 'md:mr-[260px]' : 'md:ml-[260px]'}`}>
        {/* Top Header */}
        <header style={{ height: '70px', background: '#fff', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', position: 'sticky', top: 0, zIndex: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button onClick={() => setSidebarOpen(true)} className="md:hidden" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
              <Menu size={22} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#64748b' }}>
              <span>Admin</span>
              <span>/</span>
              <span style={{ fontWeight: 600, color: '#0f172a', textTransform: 'capitalize' }}>{activeTab.replace('-', ' ')}</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Language Switcher */}
            <div style={{ display: 'flex', background: '#f1f5f9', padding: '2px', borderRadius: '6px', fontSize: '13px', fontWeight: 600 }}>
              {(['en', 'fr', 'ar'] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  style={{ padding: '4px 10px', border: 'none', borderRadius: '4px', background: lang === l ? '#fff' : 'transparent', color: lang === l ? '#0f172a' : '#64748b', cursor: 'pointer', textTransform: 'uppercase' }}
                >
                  {l}
                </button>
              ))}
            </div>

            <a href="/" target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, color: '#0284c7', textDecoration: 'none' }}>
              <span>{labels.viewSite}</span>
              <ArrowUpRight size={16} />
            </a>
          </div>
        </header>

        {/* Status Notification Banner */}
        {statusMessage && (
          <div style={{ margin: '16px 24px 0 24px', padding: '12px 16px', background: statusMessage.type === 'success' ? '#dcfce7' : '#fee2e2', color: statusMessage.type === 'success' ? '#166534' : '#991b1b', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '14px', fontWeight: 500 }}>
            <span>{statusMessage.text}</span>
            <button onClick={() => setStatusMessage(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}><X size={16} /></button>
          </div>
        )}

        {/* Dynamic Module View */}
        <main style={{ padding: '24px', flex: 1 }}>
          {activeTab === 'dashboard' && (
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '6px' }}>{labels.overviewTitle}</h1>
              <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px' }}>Welcome back, {admin?.email}. Here is what's happening across NovaWeb.</p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '32px' }}>
                {[
                  { label: labels.totalInquiries, val: inquiries.length, icon: Headphones, color: '#0284c7', bg: '#e0f2fe', tab: 'leads' },
                  { label: labels.activeProjects, val: projects.length, icon: FolderKanban, color: '#16a34a', bg: '#dcfce7', tab: 'projects' },
                  { label: labels.blogArticles, val: articles.length, icon: FileText, color: '#9333ea', bg: '#f3e8ff', tab: 'blog' },
                  { label: labels.servicesManaged, val: services.length, icon: Wrench, color: '#d97706', bg: '#fef3c7', tab: 'services' }
                ].map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveTab(stat.tab)}
                      style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '16px', textAlign: isRtl ? 'right' : 'left', cursor: 'pointer' }}
                    >
                      <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: stat.bg, color: stat.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon size={24} />
                      </div>
                      <div>
                        <p style={{ fontSize: '13px', color: '#64748b', fontWeight: 500 }}>{stat.label}</p>
                        <p style={{ fontSize: '22px', fontWeight: 700, color: '#0f172a' }}>{stat.val}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Recent Inquiries Quick Table */}
              <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 600 }}>{labels.recentInquiries}</h3>
                  <button onClick={() => setActiveTab('leads')} style={{ fontSize: '13px', fontWeight: 600, color: '#0284c7', background: 'none', border: 'none', cursor: 'pointer' }}>{labels.viewAllLeads}</button>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #e2e8f0', color: '#64748b' }}>
                        <th style={{ padding: '10px' }}>Name</th>
                        <th style={{ padding: '10px' }}>Email</th>
                        <th style={{ padding: '10px' }}>Source</th>
                        <th style={{ padding: '10px' }}>Status</th>
                        <th style={{ padding: '10px' }}>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inquiries.slice(0, 5).map((inq) => (
                        <tr key={inq.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '12px 10px', fontWeight: 600 }}>{inq.name}</td>
                          <td style={{ padding: '12px 10px', color: '#64748b' }}>{inq.email}</td>
                          <td style={{ padding: '12px 10px' }}><span style={{ background: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', fontSize: '12px' }}>{inq.source}</span></td>
                          <td style={{ padding: '12px 10px' }}>
                            <span style={{
                              padding: '2px 8px',
                              borderRadius: '10px',
                              fontSize: '12px',
                              fontWeight: 600,
                              background: inq.status === 'new' ? '#dbeafe' : '#f1f5f9',
                              color: inq.status === 'new' ? '#1d4ed8' : '#475569'
                            }}>
                              {inq.status || 'new'}
                            </span>
                          </td>
                          <td style={{ padding: '12px 10px', color: '#64748b' }}>{new Date(inq.received_at).toLocaleDateString()}</td>
                        </tr>
                      ))}
                      {inquiries.length === 0 && (
                        <tr><td colSpan={5} style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>No inquiries received yet.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                  <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>Projects Management</h1>
                  <p style={{ color: '#64748b', fontSize: '14px' }}>Manage portfolio projects, case studies, and multilingual metadata.</p>
                </div>
                <button
                  onClick={() => {
                    setModalError(null);
                    setEditingItem({ slug: '', clientName: '', title: '', summary: '', status: 'draft', coverImageUrl: '', featured: false, displayOrder: 0 });
                    setModalType('project');
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: '#0f172a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}
                >
                  <Plus size={18} />
                  <span>Add Project</span>
                </button>
              </div>

              <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b' }}>
                      <th style={{ padding: '12px 16px' }}>Client / Title</th>
                      <th style={{ padding: '12px 16px' }}>Slug</th>
                      <th style={{ padding: '12px 16px' }}>Status</th>
                      <th style={{ padding: '12px 16px' }}>Featured</th>
                      <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((p) => (
                      <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '14px 16px', fontWeight: 600 }}>{p.client_name}</td>
                        <td style={{ padding: '14px 16px', color: '#64748b', fontFamily: 'monospace' }}>{p.slug}</td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ padding: '2px 8px', borderRadius: '10px', fontSize: '12px', fontWeight: 600, background: p.status === 'published' ? '#dcfce7' : '#fef3c7', color: p.status === 'published' ? '#166534' : '#b45309' }}>
                            {p.status}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px' }}>{p.featured ? 'Yes' : 'No'}</td>
                        <td style={{ padding: '14px 16px', textAlign: 'right', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => {
                              setModalError(null);
                              setEditingItem({
                                ...p,
                                clientName: p.client_name || '',
                                coverImageUrl: p.cover_image_url || '',
                                displayOrder: p.display_order ?? 0
                              });
                              setModalType('project');
                            }}
                            style={{ padding: '6px', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer', color: '#0f172a' }}
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete('projects', p.id)}
                            style={{ padding: '6px', background: '#fee2e2', border: 'none', borderRadius: '6px', cursor: 'pointer', color: '#ef4444' }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {projects.length === 0 && (
                      <tr><td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>No projects found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'blog' && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                  <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>Blog Management</h1>
                  <p style={{ color: '#64748b', fontSize: '14px' }}>Create, edit, and publish engineering insights and articles.</p>
                </div>
                <button
                  onClick={() => {
                    setModalError(null);
                    setEditingItem({ slug: '', title: '', excerpt: '', content: '', status: 'draft', authorName: 'NovaWeb' });
                    setModalType('article');
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: '#0f172a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}
                >
                  <Plus size={18} />
                  <span>Add Article</span>
                </button>
              </div>

              <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b' }}>
                      <th style={{ padding: '12px 16px' }}>Title</th>
                      <th style={{ padding: '12px 16px' }}>Author</th>
                      <th style={{ padding: '12px 16px' }}>Status</th>
                      <th style={{ padding: '12px 16px' }}>Published</th>
                      <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {articles.map((art) => (
                      <tr key={art.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '14px 16px', fontWeight: 600 }}>{art.title}</td>
                        <td style={{ padding: '14px 16px', color: '#64748b' }}>{art.author_name}</td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{ padding: '2px 8px', borderRadius: '10px', fontSize: '12px', fontWeight: 600, background: art.status === 'published' ? '#dcfce7' : '#fef3c7', color: art.status === 'published' ? '#166534' : '#b45309' }}>
                            {art.status}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', color: '#64748b' }}>{art.published_at ? new Date(art.published_at).toLocaleDateString() : '-'}</td>
                        <td style={{ padding: '14px 16px', textAlign: 'right', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => {
                              setModalError(null);
                              setEditingItem({
                                ...art,
                                authorName: art.author_name || 'NovaWeb'
                              });
                              setModalType('article');
                            }}
                            style={{ padding: '6px', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer', color: '#0f172a' }}
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete('articles', art.id)}
                            style={{ padding: '6px', background: '#fee2e2', border: 'none', borderRadius: '6px', cursor: 'pointer', color: '#ef4444' }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {articles.length === 0 && (
                      <tr><td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>No articles found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'services' && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                  <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>Services Management</h1>
                  <p style={{ color: '#64748b', fontSize: '14px' }}>Manage agency offerings, descriptions, and starting prices in DZD.</p>
                </div>
                <button
                  onClick={() => {
                    setModalError(null);
                    setEditingItem({ slug: '', title: '', shortDescription: '', fullDescription: '', startingPrice: 45000, isPublished: true, displayOrder: 0 });
                    setModalType('service');
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: '#0f172a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}
                >
                  <Plus size={18} />
                  <span>Add Service</span>
                </button>
              </div>

              <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b' }}>
                      <th style={{ padding: '12px 16px' }}>Service Name</th>
                      <th style={{ padding: '12px 16px' }}>Slug</th>
                      <th style={{ padding: '12px 16px' }}>Starting Price</th>
                      <th style={{ padding: '12px 16px' }}>Published</th>
                      <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.map((srv) => (
                      <tr key={srv.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '14px 16px', fontWeight: 600 }}>{srv.title}</td>
                        <td style={{ padding: '14px 16px', color: '#64748b', fontFamily: 'monospace' }}>{srv.slug}</td>
                        <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0284c7' }}>{Number(srv.starting_price || 0).toLocaleString()} DZD</td>
                        <td style={{ padding: '14px 16px' }}>{srv.is_published ? 'Yes' : 'No'}</td>
                        <td style={{ padding: '14px 16px', textAlign: 'right', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => {
                              setModalError(null);
                              setEditingItem({
                                ...srv,
                                shortDescription: srv.short_description || '',
                                startingPrice: Number(srv.starting_price || 0),
                                isPublished: Boolean(srv.is_published),
                                displayOrder: srv.display_order ?? 0
                              });
                              setModalType('service');
                            }}
                            style={{ padding: '6px', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer', color: '#0f172a' }}
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete('services', srv.id)}
                            style={{ padding: '6px', background: '#fee2e2', border: 'none', borderRadius: '6px', cursor: 'pointer', color: '#ef4444' }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'testimonials' && (
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>Testimonials & Team</h1>
              <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px' }}>Manage client feedback and team members.</p>

              <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Testimonials</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                  {testimonials.map((t) => (
                    <div key={t.id} style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <p style={{ fontSize: '14px', fontStyle: 'italic', color: '#334155', marginBottom: '12px' }}>"{t.quote}"</p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <p style={{ fontSize: '13px', fontWeight: 700 }}>{t.client_name}</p>
                          <p style={{ fontSize: '11px', color: '#64748b' }}>{t.company}</p>
                        </div>
                        <button onClick={() => handleDelete('testimonials', t.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Team Members</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                  {team.map((m) => (
                    <div key={m.id} style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <p style={{ fontSize: '14px', fontWeight: 700 }}>{m.name}</p>
                        <p style={{ fontSize: '12px', color: '#0284c7' }}>{m.role}</p>
                      </div>
                      <button onClick={() => handleDelete('team', m.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'leads' && (
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>CRM / Inquiries</h1>
              <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px' }}>Review leads, update statuses, and add internal notes.</p>

              <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b' }}>
                      <th style={{ padding: '12px 16px' }}>Name / Email</th>
                      <th style={{ padding: '12px 16px' }}>Package / Subject</th>
                      <th style={{ padding: '12px 16px' }}>Message</th>
                      <th style={{ padding: '12px 16px' }}>Status</th>
                      <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inquiries.map((inq) => (
                      <tr key={inq.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '14px 16px' }}>
                          <p style={{ fontWeight: 600 }}>{inq.name}</p>
                          <p style={{ fontSize: '12px', color: '#64748b' }}>{inq.email} {inq.phone ? `· ${inq.phone}` : ''}</p>
                        </td>
                        <td style={{ padding: '14px 16px', color: '#334155' }}>{inq.package_name || inq.subject || '-'}</td>
                        <td style={{ padding: '14px 16px', color: '#64748b', maxWidth: '280px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{inq.message}</td>
                        <td style={{ padding: '14px 16px' }}>
                          <select
                            value={inq.status || 'new'}
                            onChange={async (e) => {
                              const newStatus = e.target.value;
                              await fetch(`/api/admin/inquiries/${inq.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': getCsrfToken() },
                                body: JSON.stringify({ status: newStatus })
                              });
                              loadModuleData('leads');
                            }}
                            style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="qualified">Qualified</option>
                            <option value="proposal_sent">Proposal Sent</option>
                            <option value="won">Won</option>
                            <option value="lost">Lost</option>
                            <option value="archived">Archived</option>
                          </select>
                        </td>
                        <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                          <button onClick={() => handleDelete('inquiries', inq.id)} style={{ padding: '6px', background: '#fee2e2', border: 'none', borderRadius: '6px', cursor: 'pointer', color: '#ef4444' }}>
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'pricing' && (
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>Pricing Calculator Configuration</h1>
              <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px' }}>Manage base prices and add-ons in Algerian Dinar (DZD).</p>

              <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Pricing Tiers (DZD)</h3>
                <div style={{ display: 'grid', gap: '12px' }}>
                  {pricing.tiers.map((tier) => (
                    <div key={tier.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div>
                        <p style={{ fontWeight: 600, fontSize: '14px' }}>{tier.name}</p>
                        <p style={{ fontSize: '12px', color: '#64748b' }}>{tier.description}</p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontWeight: 700, color: '#0284c7' }}>{Number(tier.base_price_dzd).toLocaleString()} DZD</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'media' && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                  <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>Media Library</h1>
                  <p style={{ color: '#64748b', fontSize: '14px' }}>Manage uploaded images, assets, and storage references.</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
                {media.map((m) => (
                  <div key={m.id} style={{ background: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                    <div style={{ height: '140px', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <ImageIcon size={32} color="#94a3b8" />
                    </div>
                    <div style={{ padding: '12px' }}>
                      <p style={{ fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{m.original_name}</p>
                      <p style={{ fontSize: '11px', color: '#64748b' }}>{Math.round(m.size_bytes / 1024)} KB</p>
                    </div>
                  </div>
                ))}
                {media.length === 0 && (
                  <p style={{ color: '#64748b', gridColumn: '1 / -1', textAlign: 'center', padding: '32px' }}>No media files uploaded yet.</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>SEO & Website Settings</h1>
              <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px' }}>Configure global website metadata, contact details, and open graph tags.</p>

              <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px', maxWidth: '720px' }}>
                {settings.map((s) => (
                  <div key={s.key} style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>{s.key}</label>
                    <textarea
                      value={settingsDraft[s.key] ?? ''}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, [s.key]: e.target.value })}
                      rows={3}
                      style={{ width: '100%', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', fontFamily: 'monospace' }}
                    />
                  </div>
                ))}
                <button
                  onClick={async () => {
                    try {
                      const res = await fetch('/api/admin/settings', {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': getCsrfToken() },
                        body: JSON.stringify(settingsDraft)
                      });
                      const d = await res.json();
                      if (!res.ok || !d.ok) throw new Error(d.error || 'Failed to save settings');
                      setStatusMessage({ type: 'success', text: 'Settings saved successfully.' });
                      loadModuleData('settings');
                    } catch (err: any) {
                      setStatusMessage({ type: 'error', text: err.message });
                    }
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: '#0f172a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}
                >
                  <Save size={18} />
                  <span>Save Settings</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'permissions' && (
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>Administrators & Audit Logs</h1>
              <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px' }}>Manage admin users, roles, invitations, and administrative activity history.</p>

              <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Administrator Profiles</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #e2e8f0', color: '#64748b' }}>
                      <th style={{ padding: '10px' }}>Display Name</th>
                      <th style={{ padding: '10px' }}>Email</th>
                      <th style={{ padding: '10px' }}>Role</th>
                      <th style={{ padding: '10px' }}>Active</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminUsers.map((u) => (
                      <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px 10px', fontWeight: 600 }}>{u.display_name}</td>
                        <td style={{ padding: '12px 10px', color: '#64748b' }}>{u.email}</td>
                        <td style={{ padding: '12px 10px' }}><span style={{ background: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 600 }}>{u.role_slug}</span></td>
                        <td style={{ padding: '12px 10px' }}>{u.is_active ? 'Yes' : 'No'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Administrative Audit Logs</h3>
                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #e2e8f0', color: '#64748b' }}>
                        <th style={{ padding: '8px' }}>Action</th>
                        <th style={{ padding: '8px' }}>Actor</th>
                        <th style={{ padding: '8px' }}>Resource</th>
                        <th style={{ padding: '8px' }}>Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditLogs.map((log) => (
                        <tr key={log.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px 8px', fontWeight: 600, color: '#0284c7' }}>{log.action}</td>
                          <td style={{ padding: '10px 8px' }}>{log.actor_email}</td>
                          <td style={{ padding: '10px 8px', color: '#64748b' }}>{log.resource_type}</td>
                          <td style={{ padding: '10px 8px', color: '#94a3b8' }}>{new Date(log.created_at).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Generic Edit Modal */}
      {modalType && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '20px' }}>
          <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, textTransform: 'capitalize' }}>{editingItem?.id ? `Edit ${modalType}` : `New ${modalType}`}</h3>
              <button onClick={() => setModalType(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>

            <form onSubmit={async (e) => {
              e.preventDefault();
              const endpoint = editingItem?.id ? `/api/admin/${modalType === 'project' ? 'projects' : modalType === 'article' ? 'articles' : 'services'}/${editingItem.id}` : `/api/admin/${modalType === 'project' ? 'projects' : modalType === 'article' ? 'articles' : 'services'}`;
              const method = editingItem?.id ? 'PUT' : 'POST';

              try {
                const res = await fetch(endpoint, {
                  method,
                  headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': getCsrfToken() },
                  body: JSON.stringify(editingItem)
                });
                const d = await res.json();
                if (d.ok) {
                  setStatusMessage({ type: 'success', text: 'Saved successfully.' });
                  setModalError(null);
                  setModalType(null);
                  loadModuleData(activeTab);
                } else {
                  throw new Error(d.error || 'Failed to save');
                }
              } catch (err: any) {
                setModalError(err.message);
              }
            }}>
              {modalError && (
                <div style={{ marginBottom: '14px', padding: '10px 12px', background: '#fee2e2', color: '#991b1b', borderRadius: '6px', fontSize: '13px' }}>
                  {modalError}
                </div>
              )}
              {modalType === 'project' && (
                <>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Client Name *</label>
                    <input type="text" value={editingItem.clientName || ''} onChange={(e) => setEditingItem({ ...editingItem, clientName: e.target.value })} required style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px' }} />
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Slug *</label>
                    <input type="text" value={editingItem.slug || ''} onChange={(e) => setEditingItem({ ...editingItem, slug: e.target.value })} required style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px' }} />
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Status</label>
                    <select value={editingItem.status || 'draft'} onChange={(e) => setEditingItem({ ...editingItem, status: e.target.value })} style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px' }}>
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </>
              )}

              {modalType === 'article' && (
                <>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Title *</label>
                    <input type="text" value={editingItem.title || ''} onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })} required style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px' }} />
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Slug *</label>
                    <input type="text" value={editingItem.slug || ''} onChange={(e) => setEditingItem({ ...editingItem, slug: e.target.value })} required style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px' }} />
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Excerpt</label>
                    <textarea value={editingItem.excerpt || ''} onChange={(e) => setEditingItem({ ...editingItem, excerpt: e.target.value })} style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', minHeight: '80px' }}></textarea>
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Status</label>
                    <select value={editingItem.status || 'draft'} onChange={(e) => setEditingItem({ ...editingItem, status: e.target.value })} style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px' }}>
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </div>
                </>
              )}

              {modalType === 'service' && (
                <>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Service Title *</label>
                    <input type="text" value={editingItem.title || ''} onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })} required style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px' }} />
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Slug *</label>
                    <input type="text" value={editingItem.slug || ''} onChange={(e) => setEditingItem({ ...editingItem, slug: e.target.value })} required style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px' }} />
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Starting Price (DZD)</label>
                    <input type="number" value={editingItem.startingPrice || 0} onChange={(e) => setEditingItem({ ...editingItem, startingPrice: Number(e.target.value) })} style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px' }} />
                  </div>
                </>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button type="button" onClick={() => setModalType(null)} style={{ padding: '8px 16px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ padding: '8px 16px', background: '#0f172a', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}>Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
