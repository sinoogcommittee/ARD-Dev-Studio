import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { projects as defaultProjects } from '../data/projects';
import { profile as defaultProfile } from '../data/profile';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const PortfolioDataContext = createContext(null);

const DEFAULT_HERO_CONFIG = {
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

const DEFAULT_SKILLS_LIST = [
  ...defaultProfile.skills.frontend.map((name, idx) => ({
    id: `default-fe-${idx}`,
    name,
    category: 'Frontend Development',
    iconKey: name,
    iconUrl: '',
    showOnHome: ['HTML5', 'CSS3', 'JavaScript (ES6+, DOM, Fetch API)', 'React', 'Tailwind CSS'].includes(name),
    sortOrder: idx + 1,
  })),
  ...defaultProfile.skills.backendAndLanguages.map((name, idx) => ({
    id: `default-be-${idx}`,
    name,
    category: 'Backend & Languages',
    iconKey: name,
    iconUrl: '',
    showOnHome: true,
    sortOrder: idx + 10,
  })),
  ...defaultProfile.skills.hostingAndIntegrations.map((name, idx) => ({
    id: `default-cl-${idx}`,
    name,
    category: 'Cloud, Hosting & Integrations',
    iconKey: name,
    iconUrl: '',
    showOnHome: ['Render', 'Vercel', 'Cloudflare R2 media optimization', 'REST APIs'].includes(name),
    sortOrder: idx + 20,
  })),
  ...defaultProfile.skills.systems.map((name, idx) => ({
    id: `default-sy-${idx}`,
    name,
    category: 'Systems & Infrastructure',
    iconKey: name,
    iconUrl: '',
    showOnHome: name === 'Database architecture and MIS administration',
    sortOrder: idx + 30,
  })),
  ...defaultProfile.skills.aiAssistedWorkflows.map((name, idx) => ({
    id: `default-ai-${idx}`,
    name,
    category: 'AI-Assisted Engineering Workflows',
    iconKey: name,
    iconUrl: '',
    showOnHome: true,
    sortOrder: idx + 40,
  })),
];

const DEFAULT_EXPERIENCE_LIST = defaultProfile.experience.map((exp, idx) => ({
  id: `default-exp-${idx}`,
  ...exp,
  sortOrder: idx + 1,
}));

const DEFAULT_EDUCATION_LIST = [
  ...defaultProfile.educationAndCredentials.degrees.map((deg, idx) => ({
    id: `default-deg-${idx}`,
    kind: 'degree',
    title: deg.degree,
    institution: deg.institution,
    period: deg.period,
    sortOrder: idx + 1,
  })),
  ...defaultProfile.educationAndCredentials.credentials.map((cred, idx) => ({
    id: `default-cred-${idx}`,
    kind: 'credential',
    title: cred,
    institution: '',
    period: '',
    sortOrder: idx + 10,
  })),
];

const DEFAULT_PROJECTS_LIST = defaultProjects.map((p, idx) => ({
  ...p,
  highlight: Boolean(p.highlight),
  featured: Boolean(p.featured),
  sortOrder: idx + 1,
}));

function mapProjectRow(row) {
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
    sortOrder: row.sort_order ?? 0,
  };
}

function mapSkillRow(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    iconKey: row.icon_key || row.name,
    iconUrl: row.icon_url || '',
    showOnHome: Boolean(row.show_on_home),
    sortOrder: row.sort_order ?? 0,
  };
}

function mapExperienceRow(row) {
  return {
    id: row.id,
    role: row.role,
    organization: row.organization,
    location: row.location || '',
    period: row.period || '',
    description: row.description || '',
    sortOrder: row.sort_order ?? 0,
  };
}

function mapEducationRow(row) {
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    institution: row.institution || '',
    period: row.period || '',
    sortOrder: row.sort_order ?? 0,
  };
}

export function PortfolioDataProvider({ children }) {
  const [projects, setProjects] = useState(DEFAULT_PROJECTS_LIST);
  const [skills, setSkills] = useState(DEFAULT_SKILLS_LIST);
  const [experience, setExperience] = useState(DEFAULT_EXPERIENCE_LIST);
  const [education, setEducation] = useState(DEFAULT_EDUCATION_LIST);
  const [identity, setIdentity] = useState({
    ...defaultProfile.identity,
    yearsInIt: 10,
  });
  const [contact, setContact] = useState(defaultProfile.contact);
  const [heroConfig, setHeroConfig] = useState(DEFAULT_HERO_CONFIG);
  const [currentStatus, setCurrentStatus] = useState(defaultProfile.identity.availability);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [cmsReady, setCmsReady] = useState(false);

  const fetchAll = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;

    try {
      setIsLoading(true);
      const [
        projectsRes,
        skillsRes,
        expRes,
        eduRes,
        configRes,
        statusRes,
      ] = await Promise.all([
        supabase.from('portfolio_projects').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
        supabase.from('portfolio_skills').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
        supabase.from('portfolio_experience').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
        supabase.from('portfolio_education').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
        supabase.from('portfolio_config').select('*'),
        supabase.from('site_settings').select('value, updated_at').eq('key', 'current_status').maybeSingle(),
      ]);

      let anyCmsTableSucceeded = false;

      if (!projectsRes.error) {
        anyCmsTableSucceeded = true;
        if (projectsRes.data && projectsRes.data.length > 0) {
          setProjects(projectsRes.data.map(mapProjectRow));
        }
      }
      if (!skillsRes.error) {
        anyCmsTableSucceeded = true;
        if (skillsRes.data && skillsRes.data.length > 0) {
          setSkills(skillsRes.data.map(mapSkillRow));
        }
      }
      if (!expRes.error) {
        anyCmsTableSucceeded = true;
        if (expRes.data && expRes.data.length > 0) {
          setExperience(expRes.data.map(mapExperienceRow));
        }
      }
      if (!eduRes.error) {
        anyCmsTableSucceeded = true;
        if (eduRes.data && eduRes.data.length > 0) {
          setEducation(eduRes.data.map(mapEducationRow));
        }
      }
      if (!configRes.error && configRes.data) {
        anyCmsTableSucceeded = true;
        configRes.data.forEach((row) => {
          if (row.key === 'profile_identity' && row.data) {
            setIdentity((prev) => ({ ...prev, ...row.data }));
          } else if (row.key === 'profile_contact' && row.data) {
            setContact((prev) => ({ ...prev, ...row.data }));
          } else if (row.key === 'hero_config' && row.data) {
            setHeroConfig((prev) => ({ ...prev, ...row.data }));
          }
        });
      }
      if (!statusRes.error && statusRes.data?.value) {
        setCurrentStatus(statusRes.data.value);
        setLastUpdated(statusRes.data.updated_at);
      }

      setCmsReady(anyCmsTableSucceeded);
    } catch (err) {
      console.warn('Unable to load dynamic CMS data from Supabase (using static fallback):', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // ── Status Update ──────────────────────────────────────────────────
  const updateStatus = useCallback(async (newStatus) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.');
    }
    const trimmed = newStatus.trim();
    if (!trimmed) throw new Error('Status cannot be empty.');

    const { error } = await supabase
      .from('site_settings')
      .upsert({
        key: 'current_status',
        value: trimmed,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'key' });

    if (error) throw error;
    setCurrentStatus(trimmed);
    setLastUpdated(new Date().toISOString());
    return true;
  }, []);

  // ── Projects CRUD ──────────────────────────────────────────────────
  const createProject = useCallback(async (projectInput) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const slug = (projectInput.id || projectInput.title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `project-${Date.now()}`;

    const payload = {
      id: slug,
      title: projectInput.title.trim(),
      category: projectInput.category.trim(),
      live_url: projectInput.liveUrl.trim(),
      description: (projectInput.description || '').trim(),
      stack: Array.isArray(projectInput.stack) ? projectInput.stack : [],
      preview_image: projectInput.previewImage?.trim() || null,
      featured: Boolean(projectInput.featured),
      highlight: Boolean(projectInput.highlight),
      sort_order: Number(projectInput.sortOrder) || projects.length + 1,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('portfolio_projects')
      .insert([payload])
      .select()
      .single();

    if (error) throw error;
    const mapped = mapProjectRow(data);
    setProjects((prev) => [...prev, mapped].sort((a, b) => a.sortOrder - b.sortOrder));
    return mapped;
  }, [projects.length]);

  const updateProject = useCallback(async (id, projectInput) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const payload = {
      title: projectInput.title.trim(),
      category: projectInput.category.trim(),
      live_url: projectInput.liveUrl.trim(),
      description: (projectInput.description || '').trim(),
      stack: Array.isArray(projectInput.stack) ? projectInput.stack : [],
      preview_image: projectInput.previewImage?.trim() || null,
      featured: Boolean(projectInput.featured),
      highlight: Boolean(projectInput.highlight),
      sort_order: Number(projectInput.sortOrder) || 0,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('portfolio_projects')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    const mapped = mapProjectRow(data);
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? mapped : p)).sort((a, b) => a.sortOrder - b.sortOrder)
    );
    return mapped;
  }, []);

  const deleteProject = useCallback(async (id) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase.from('portfolio_projects').delete().eq('id', id);
    if (error) throw error;
    setProjects((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // ── Skills CRUD ────────────────────────────────────────────────────
  const createSkill = useCallback(async (skillInput) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const payload = {
      name: skillInput.name.trim(),
      category: skillInput.category.trim(),
      icon_key: (skillInput.iconKey || skillInput.name).trim(),
      icon_url: skillInput.iconUrl?.trim() || null,
      show_on_home: Boolean(skillInput.showOnHome),
      sort_order: Number(skillInput.sortOrder) || skills.length + 1,
    };

    const { data, error } = await supabase
      .from('portfolio_skills')
      .insert([payload])
      .select()
      .single();

    if (error) throw error;
    const mapped = mapSkillRow(data);
    setSkills((prev) => [...prev, mapped].sort((a, b) => a.sortOrder - b.sortOrder));
    return mapped;
  }, [skills.length]);

  const updateSkill = useCallback(async (id, skillInput) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const payload = {
      name: skillInput.name.trim(),
      category: skillInput.category.trim(),
      icon_key: (skillInput.iconKey || skillInput.name).trim(),
      icon_url: skillInput.iconUrl?.trim() || null,
      show_on_home: Boolean(skillInput.showOnHome),
      sort_order: Number(skillInput.sortOrder) || 0,
    };

    const { data, error } = await supabase
      .from('portfolio_skills')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    const mapped = mapSkillRow(data);
    setSkills((prev) =>
      prev.map((s) => (s.id === id ? mapped : s)).sort((a, b) => a.sortOrder - b.sortOrder)
    );
    return mapped;
  }, []);

  const deleteSkill = useCallback(async (id) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase.from('portfolio_skills').delete().eq('id', id);
    if (error) throw error;
    setSkills((prev) => prev.filter((s) => s.id !== id));
  }, []);

  // ── Experience CRUD ────────────────────────────────────────────────
  const createExperience = useCallback(async (expInput) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const payload = {
      role: expInput.role.trim(),
      organization: expInput.organization.trim(),
      location: (expInput.location || '').trim(),
      period: (expInput.period || '').trim(),
      description: (expInput.description || '').trim(),
      sort_order: Number(expInput.sortOrder) || experience.length + 1,
    };

    const { data, error } = await supabase
      .from('portfolio_experience')
      .insert([payload])
      .select()
      .single();

    if (error) throw error;
    const mapped = mapExperienceRow(data);
    setExperience((prev) => [...prev, mapped].sort((a, b) => a.sortOrder - b.sortOrder));
    return mapped;
  }, [experience.length]);

  const updateExperience = useCallback(async (id, expInput) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const payload = {
      role: expInput.role.trim(),
      organization: expInput.organization.trim(),
      location: (expInput.location || '').trim(),
      period: (expInput.period || '').trim(),
      description: (expInput.description || '').trim(),
      sort_order: Number(expInput.sortOrder) || 0,
    };

    const { data, error } = await supabase
      .from('portfolio_experience')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    const mapped = mapExperienceRow(data);
    setExperience((prev) =>
      prev.map((e) => (e.id === id ? mapped : e)).sort((a, b) => a.sortOrder - b.sortOrder)
    );
    return mapped;
  }, []);

  const deleteExperience = useCallback(async (id) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase.from('portfolio_experience').delete().eq('id', id);
    if (error) throw error;
    setExperience((prev) => prev.filter((e) => e.id !== id));
  }, []);

  // ── Education & Credentials CRUD ───────────────────────────────────
  const createEducation = useCallback(async (eduInput) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const payload = {
      kind: eduInput.kind,
      title: eduInput.title.trim(),
      institution: (eduInput.institution || '').trim(),
      period: (eduInput.period || '').trim(),
      sort_order: Number(eduInput.sortOrder) || education.length + 1,
    };

    const { data, error } = await supabase
      .from('portfolio_education')
      .insert([payload])
      .select()
      .single();

    if (error) throw error;
    const mapped = mapEducationRow(data);
    setEducation((prev) => [...prev, mapped].sort((a, b) => a.sortOrder - b.sortOrder));
    return mapped;
  }, [education.length]);

  const updateEducation = useCallback(async (id, eduInput) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const payload = {
      kind: eduInput.kind,
      title: eduInput.title.trim(),
      institution: (eduInput.institution || '').trim(),
      period: (eduInput.period || '').trim(),
      sort_order: Number(eduInput.sortOrder) || 0,
    };

    const { data, error } = await supabase
      .from('portfolio_education')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    const mapped = mapEducationRow(data);
    setEducation((prev) =>
      prev.map((item) => (item.id === id ? mapped : item)).sort((a, b) => a.sortOrder - b.sortOrder)
    );
    return mapped;
  }, []);

  const deleteEducation = useCallback(async (id) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase.from('portfolio_education').delete().eq('id', id);
    if (error) throw error;
    setEducation((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // ── Site Config (Identity, Contact, Hero) ──────────────────────────
  const updateConfig = useCallback(async (key, dataObj) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase
      .from('portfolio_config')
      .upsert({
        key,
        data: dataObj,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'key' });

    if (error) throw error;
    if (key === 'profile_identity') setIdentity((prev) => ({ ...prev, ...dataObj }));
    if (key === 'profile_contact') setContact((prev) => ({ ...prev, ...dataObj }));
    if (key === 'hero_config') setHeroConfig((prev) => ({ ...prev, ...dataObj }));
    return true;
  }, []);

  // ── Storage Asset Upload ───────────────────────────────────────────
  const uploadAsset = useCallback(async (file, folder = 'uploads') => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const safeName = `${folder}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const { error } = await supabase.storage
      .from('portfolio-assets')
      .upload(safeName, file, { upsert: true });

    if (error) throw error;
    const { data } = supabase.storage.from('portfolio-assets').getPublicUrl(safeName);
    return data.publicUrl;
  }, []);

  // Derived collections matching component shapes
  const degrees = useMemo(
    () =>
      education
        .filter((e) => e.kind === 'degree')
        .map((e) => ({
          id: e.id,
          degree: e.title,
          institution: e.institution,
          period: e.period,
          sortOrder: e.sortOrder,
        })),
    [education]
  );

  const credentials = useMemo(
    () => education.filter((e) => e.kind === 'credential'),
    [education]
  );

  const projectCategories = useMemo(
    () => ['All', ...new Set(projects.map((p) => p.category).filter(Boolean))],
    [projects]
  );

  const value = {
    projects,
    projectCategories,
    skills,
    experience,
    education,
    degrees,
    credentials,
    identity,
    contact,
    heroConfig,
    currentStatus,
    isLoading,
    lastUpdated,
    cmsReady,
    refreshAll: fetchAll,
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
  };

  return (
    <PortfolioDataContext.Provider value={value}>
      {children}
    </PortfolioDataContext.Provider>
  );
}

export function usePortfolioData() {
  const ctx = useContext(PortfolioDataContext);
  if (!ctx) {
    throw new Error('usePortfolioData must be used inside PortfolioDataProvider');
  }
  return ctx;
}
