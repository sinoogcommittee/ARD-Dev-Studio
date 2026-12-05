import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { projects as defaultProjects } from '../data/projects';
import { profile as defaultProfile } from '../data/profile';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const HOME_SKILL_NAMES = new Set([
  'React',
  'Tailwind CSS',
  'JavaScript (ES6+, DOM, Fetch API)',
  'HTML5',
  'CSS3',
  'Supabase (PostgreSQL, Auth, Row-Level Security, Storage)',
  'ASP.NET Core MVC',
  'C#',
  'Java (Spring Boot, JavaFX, Swing)',
  'Python',
  'C/C++',
  'Render',
  'Vercel',
  'Cloudflare R2 media optimization',
  'REST APIs',
  'Database architecture and MIS administration',
  'VS Code',
  'Google Antigravity',
]);

const DEFAULT_HERO_CONFIG = {
  yearsInIt: 10,
  specialties: [
    'Production Systems',
    'Civic & LGU Portals',
    'Live Scoring Engines',
    'School & Clinic Apps',
  ],
  domains: [
    'Civic Portals',
    'Athletic Scoring Engines',
    'School MIS',
    'Clinic Management',
    'Event Hubs',
  ],
};

function buildDefaultSkills() {
  const groups = [
    { category: 'Frontend Development', items: defaultProfile.skills.frontend },
    { category: 'Backend & Languages', items: defaultProfile.skills.backendAndLanguages },
    { category: 'Cloud, Hosting & Integrations', items: defaultProfile.skills.hostingAndIntegrations },
    { category: 'Systems & Infrastructure', items: defaultProfile.skills.systems },
    { category: 'AI-Assisted Engineering Workflows', items: defaultProfile.skills.aiAssistedWorkflows },
  ];

  const list = [];
  let sortOrder = 1;
  for (const group of groups) {
    for (const name of group.items) {
      list.push({
        id: `local-skill-${sortOrder}`,
        name,
        category: group.category,
        iconKey: name,
        iconUrl: '',
        showOnHome: HOME_SKILL_NAMES.has(name),
        sortOrder,
      });
      sortOrder += 1;
    }
  }
  return list;
}

const DEFAULT_SKILLS = buildDefaultSkills();
const DEFAULT_EXPERIENCE = defaultProfile.experience.map((exp, i) => ({
  id: `local-exp-${i + 1}`,
  ...exp,
  sortOrder: i + 1,
}));
const DEFAULT_DEGREES = defaultProfile.educationAndCredentials.degrees.map((deg, i) => ({
  id: `local-deg-${i + 1}`,
  kind: 'degree',
  title: deg.degree,
  institution: deg.institution,
  period: deg.period,
  sortOrder: i + 1,
}));
const DEFAULT_CREDENTIALS = defaultProfile.educationAndCredentials.credentials.map((cred, i) => ({
  id: `local-cred-${i + 1}`,
  kind: 'credential',
  title: cred,
  institution: '',
  period: '',
  sortOrder: i + 10,
}));

function mapDbProject(row) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    liveUrl: row.live_url,
    description: row.description || '',
    stack: Array.isArray(row.stack) ? row.stack : [],
    previewImage: row.preview_image || '',
    featured: Boolean(row.featured),
    highlight: Boolean(row.highlight),
    sortOrder: Number.isFinite(row.sort_order) ? row.sort_order : 0,
  };
}

function mapDbSkill(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    iconKey: row.icon_key || row.name,
    iconUrl: row.icon_url || '',
    showOnHome: Boolean(row.show_on_home),
    sortOrder: Number.isFinite(row.sort_order) ? row.sort_order : 0,
  };
}

function mapDbExperience(row) {
  return {
    id: row.id,
    role: row.role,
    organization: row.organization,
    location: row.location || '',
    period: row.period || '',
    description: row.description || '',
    sortOrder: Number.isFinite(row.sort_order) ? row.sort_order : 0,
  };
}

function mapDbEducation(row) {
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    institution: row.institution || '',
    period: row.period || '',
    sortOrder: Number.isFinite(row.sort_order) ? row.sort_order : 0,
  };
}

function slugifyProjectId(title) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  const suffix = Math.random().toString(36).slice(2, 6);
  return base ? `${base}-${suffix}` : `project-${Date.now()}`;
}

const PortfolioDataContext = createContext(null);

export function PortfolioDataProvider({ children }) {
  const [projects, setProjects] = useState(
    () => defaultProjects.map((p, idx) => ({ ...p, sortOrder: idx + 1 }))
  );
  const [skills, setSkills] = useState(DEFAULT_SKILLS);
  const [experience, setExperience] = useState(DEFAULT_EXPERIENCE);
  const [degrees, setDegrees] = useState(DEFAULT_DEGREES);
  const [credentials, setCredentials] = useState(DEFAULT_CREDENTIALS);
  const [identity, setIdentity] = useState(defaultProfile.identity);
  const [contact, setContact] = useState(defaultProfile.contact);
  const [heroConfig, setHeroConfig] = useState(DEFAULT_HERO_CONFIG);
  const [currentStatus, setCurrentStatus] = useState(defaultProfile.identity.availability);
  const [cmsTablesReady, setCmsTablesReady] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const refreshAll = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;

    try {
      setIsLoading(true);
      const [
        projRes,
        skillRes,
        expRes,
        eduRes,
        cfgRes,
        statusRes,
      ] = await Promise.all([
        supabase.from('portfolio_projects').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
        supabase.from('portfolio_skills').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
        supabase.from('portfolio_experience').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
        supabase.from('portfolio_education').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
        supabase.from('portfolio_config').select('*'),
        supabase.from('site_settings').select('value').eq('key', 'current_status').maybeSingle(),
      ]);

      // Check if CMS tables exist in Supabase
      const missingTableError = [projRes.error, skillRes.error, expRes.error, eduRes.error, cfgRes.error]
        .find((err) => err && (err.code === '42P01' || err.code === 'PGRST205' || err.message?.includes('does not exist')));

      setCmsTablesReady(!missingTableError);

      if (!projRes.error && Array.isArray(projRes.data) && projRes.data.length > 0) {
        setProjects(projRes.data.map(mapDbProject));
      }
      if (!skillRes.error && Array.isArray(skillRes.data) && skillRes.data.length > 0) {
        setSkills(skillRes.data.map(mapDbSkill));
      }
      if (!expRes.error && Array.isArray(expRes.data) && expRes.data.length > 0) {
        setExperience(expRes.data.map(mapDbExperience));
      }
      if (!eduRes.error && Array.isArray(eduRes.data) && eduRes.data.length > 0) {
        const mapped = eduRes.data.map(mapDbEducation);
        setDegrees(mapped.filter((item) => item.kind === 'degree'));
        setCredentials(mapped.filter((item) => item.kind === 'credential'));
      }
      if (!cfgRes.error && Array.isArray(cfgRes.data)) {
        const identityRow = cfgRes.data.find((r) => r.key === 'profile_identity');
        const contactRow = cfgRes.data.find((r) => r.key === 'profile_contact');
        const heroRow = cfgRes.data.find((r) => r.key === 'hero_config');
        if (identityRow?.data) setIdentity((prev) => ({ ...prev, ...identityRow.data }));
        if (contactRow?.data) setContact((prev) => ({ ...prev, ...contactRow.data }));
        if (heroRow?.data) setHeroConfig((prev) => ({ ...prev, ...heroRow.data }));
      }
      if (!statusRes.error && statusRes.data?.value) {
        setCurrentStatus(statusRes.data.value);
      }
    } catch (err) {
      console.warn('Unable to load live portfolio CMS data from Supabase:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // ─── Status Update ────────────────────────────────────────────────
  const updateStatus = useCallback(async (newStatus) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.');
    }
    const trimmed = newStatus.trim();
    if (!trimmed) throw new Error('Status cannot be empty.');

    const { error } = await supabase
      .from('site_settings')
      .upsert(
        { key: 'current_status', value: trimmed, updated_at: new Date().toISOString() },
        { onConflict: 'key' }
      );
    if (error) throw error;
    setCurrentStatus(trimmed);
    return true;
  }, []);

  // ─── Projects CRUD ────────────────────────────────────────────────
  const createProject = useCallback(async (payload) => {
    if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.');
    const id = payload.id?.trim() || slugifyProjectId(payload.title);
    const row = {
      id,
      title: payload.title.trim(),
      category: payload.category.trim(),
      live_url: payload.liveUrl.trim(),
      description: (payload.description || '').trim(),
      stack: Array.isArray(payload.stack) ? payload.stack : [],
      preview_image: payload.previewImage?.trim() || null,
      featured: Boolean(payload.featured),
      highlight: Boolean(payload.highlight),
      sort_order: Number(payload.sortOrder) || projects.length + 1,
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabase.from('portfolio_projects').insert([row]).select().single();
    if (error) throw error;
    const mapped = mapDbProject(data);
    setProjects((prev) => [...prev, mapped].sort((a, b) => a.sortOrder - b.sortOrder));
    return mapped;
  }, [projects.length]);

  const updateProject = useCallback(async (id, payload) => {
    if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.');
    const row = {
      title: payload.title.trim(),
      category: payload.category.trim(),
      live_url: payload.liveUrl.trim(),
      description: (payload.description || '').trim(),
      stack: Array.isArray(payload.stack) ? payload.stack : [],
      preview_image: payload.previewImage?.trim() || null,
      featured: Boolean(payload.featured),
      highlight: Boolean(payload.highlight),
      sort_order: Number(payload.sortOrder) || 0,
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabase
      .from('portfolio_projects')
      .update(row)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    const mapped = mapDbProject(data);
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? mapped : p)).sort((a, b) => a.sortOrder - b.sortOrder)
    );
    return mapped;
  }, []);

  const deleteProject = useCallback(async (id) => {
    if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase.from('portfolio_projects').delete().eq('id', id);
    if (error) throw error;
    setProjects((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // ─── Skills CRUD ──────────────────────────────────────────────────
  const createSkill = useCallback(async (payload) => {
    if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.');
    const row = {
      name: payload.name.trim(),
      category: payload.category.trim(),
      icon_key: payload.iconKey?.trim() || payload.name.trim(),
      icon_url: payload.iconUrl?.trim() || null,
      show_on_home: Boolean(payload.showOnHome),
      sort_order: Number(payload.sortOrder) || skills.length + 1,
    };
    const { data, error } = await supabase.from('portfolio_skills').insert([row]).select().single();
    if (error) throw error;
    const mapped = mapDbSkill(data);
    setSkills((prev) => [...prev, mapped].sort((a, b) => a.sortOrder - b.sortOrder));
    return mapped;
  }, [skills.length]);

  const updateSkill = useCallback(async (id, payload) => {
    if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.');
    const row = {
      name: payload.name.trim(),
      category: payload.category.trim(),
      icon_key: payload.iconKey?.trim() || payload.name.trim(),
      icon_url: payload.iconUrl?.trim() || null,
      show_on_home: Boolean(payload.showOnHome),
      sort_order: Number(payload.sortOrder) || 0,
    };
    const { data, error } = await supabase
      .from('portfolio_skills')
      .update(row)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    const mapped = mapDbSkill(data);
    setSkills((prev) =>
      prev.map((s) => (s.id === id ? mapped : s)).sort((a, b) => a.sortOrder - b.sortOrder)
    );
    return mapped;
  }, []);

  const deleteSkill = useCallback(async (id) => {
    if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase.from('portfolio_skills').delete().eq('id', id);
    if (error) throw error;
    setSkills((prev) => prev.filter((s) => s.id !== id));
  }, []);

  // ─── Experience CRUD ──────────────────────────────────────────────
  const createExperience = useCallback(async (payload) => {
    if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.');
    const row = {
      role: payload.role.trim(),
      organization: payload.organization.trim(),
      location: (payload.location || '').trim(),
      period: (payload.period || '').trim(),
      description: (payload.description || '').trim(),
      sort_order: Number(payload.sortOrder) || experience.length + 1,
    };
    const { data, error } = await supabase.from('portfolio_experience').insert([row]).select().single();
    if (error) throw error;
    const mapped = mapDbExperience(data);
    setExperience((prev) => [...prev, mapped].sort((a, b) => a.sortOrder - b.sortOrder));
    return mapped;
  }, [experience.length]);

  const updateExperience = useCallback(async (id, payload) => {
    if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.');
    const row = {
      role: payload.role.trim(),
      organization: payload.organization.trim(),
      location: (payload.location || '').trim(),
      period: (payload.period || '').trim(),
      description: (payload.description || '').trim(),
      sort_order: Number(payload.sortOrder) || 0,
    };
    const { data, error } = await supabase
      .from('portfolio_experience')
      .update(row)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    const mapped = mapDbExperience(data);
    setExperience((prev) =>
      prev.map((e) => (e.id === id ? mapped : e)).sort((a, b) => a.sortOrder - b.sortOrder)
    );
    return mapped;
  }, []);

  const deleteExperience = useCallback(async (id) => {
    if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase.from('portfolio_experience').delete().eq('id', id);
    if (error) throw error;
    setExperience((prev) => prev.filter((e) => e.id !== id));
  }, []);

  // ─── Education & Credentials CRUD ─────────────────────────────────
  const createEducation = useCallback(async (payload) => {
    if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.');
    const row = {
      kind: payload.kind === 'degree' ? 'degree' : 'credential',
      title: payload.title.trim(),
      institution: (payload.institution || '').trim(),
      period: (payload.period || '').trim(),
      sort_order: Number(payload.sortOrder) || 1,
    };
    const { data, error } = await supabase.from('portfolio_education').insert([row]).select().single();
    if (error) throw error;
    const mapped = mapDbEducation(data);
    if (mapped.kind === 'degree') {
      setDegrees((prev) => [...prev, mapped].sort((a, b) => a.sortOrder - b.sortOrder));
    } else {
      setCredentials((prev) => [...prev, mapped].sort((a, b) => a.sortOrder - b.sortOrder));
    }
    return mapped;
  }, []);

  const updateEducation = useCallback(async (id, payload) => {
    if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.');
    const row = {
      kind: payload.kind === 'degree' ? 'degree' : 'credential',
      title: payload.title.trim(),
      institution: (payload.institution || '').trim(),
      period: (payload.period || '').trim(),
      sort_order: Number(payload.sortOrder) || 0,
    };
    const { data, error } = await supabase
      .from('portfolio_education')
      .update(row)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    const mapped = mapDbEducation(data);
    if (mapped.kind === 'degree') {
      setDegrees((prev) => prev.map((d) => (d.id === id ? mapped : d)).sort((a, b) => a.sortOrder - b.sortOrder));
    } else {
      setCredentials((prev) => prev.map((c) => (c.id === id ? mapped : c)).sort((a, b) => a.sortOrder - b.sortOrder));
    }
    return mapped;
  }, []);

  const deleteEducation = useCallback(async (id, kind) => {
    if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase.from('portfolio_education').delete().eq('id', id);
    if (error) throw error;
    if (kind === 'degree') {
      setDegrees((prev) => prev.filter((d) => d.id !== id));
    } else {
      setCredentials((prev) => prev.filter((c) => c.id !== id));
    }
  }, []);

  // ─── Config Update (Profile Identity, Contact, Hero) ──────────────
  const updateConfig = useCallback(async (key, nextData) => {
    if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase
      .from('portfolio_config')
      .upsert(
        { key, data: nextData, updated_at: new Date().toISOString() },
        { onConflict: 'key' }
      );
    if (error) throw error;

    if (key === 'profile_identity') setIdentity((prev) => ({ ...prev, ...nextData }));
    if (key === 'profile_contact') setContact((prev) => ({ ...prev, ...nextData }));
    if (key === 'hero_config') setHeroConfig((prev) => ({ ...prev, ...nextData }));
    return true;
  }, []);

  // ─── Asset Upload (Supabase Storage) ──────────────────────────────
  const uploadAsset = useCallback(async (file, folder = 'uploads') => {
    if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.');
    const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
    const safeName = file.name
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 40);
    const filePath = `${folder}/${safeName}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from('portfolio-assets')
      .upload(filePath, file, { upsert: true, cacheControl: '3600' });
    if (error) throw error;
    const { data } = supabase.storage.from('portfolio-assets').getPublicUrl(filePath);
    return data.publicUrl;
  }, []);

  const value = useMemo(() => ({
    projects,
    skills,
    experience,
    degrees,
    credentials,
    identity,
    contact,
    heroConfig,
    currentStatus,
    cmsTablesReady,
    isLoading,
    refreshAll,
    updateStatus,
    createProject,
    updateProject,
    deleteProject,
    createSkill,
    updateSkill,
    deleteSkill,
    createExperience,
    updateExperience,
    deleteExperience,
    createEducation,
    updateEducation,
    deleteEducation,
    updateConfig,
    uploadAsset,
  }), [
    projects,
    skills,
    experience,
    degrees,
    credentials,
    identity,
    contact,
    heroConfig,
    currentStatus,
    cmsTablesReady,
    isLoading,
    refreshAll,
    updateStatus,
    createProject,
    updateProject,
    deleteProject,
    createSkill,
    updateSkill,
    deleteSkill,
    createExperience,
    updateExperience,
    deleteExperience,
    createEducation,
    updateEducation,
    deleteEducation,
    updateConfig,
    uploadAsset,
  ]);

  return (
    <PortfolioDataContext.Provider value={value}>
      {children}
    </PortfolioDataContext.Provider>
  );
}

export function usePortfolioData() {
  const ctx = useContext(PortfolioDataContext);
  if (!ctx) {
    throw new Error('usePortfolioData must be used within a PortfolioDataProvider');
  }
  return ctx;
}
