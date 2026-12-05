-- ============================================================================
-- Supabase Migration: Portfolio CMS Tables, Storage Bucket & Seed Data
-- Enables full CRUD management from the Admin Portal for all public content:
--   - portfolio_projects
--   - portfolio_skills
--   - portfolio_experience
--   - portfolio_education (degrees & credentials)
--   - portfolio_config (identity, contact, hero settings)
--   - portfolio-assets storage bucket
-- Also removes leftover Phase 3 integration test inquiry rows.
-- ============================================================================

-- 0. Clean up leftover verification/test inquiries from public.messages
delete from public.messages
where name ilike '%System Verification%'
   or message ilike '%Phase 3 live database integration test%';

-- 1. Projects Table
create table if not exists public.portfolio_projects (
  id text primary key check (length(trim(id)) > 0 and length(id) <= 120),
  title text not null check (length(trim(title)) > 0 and length(title) <= 160),
  category text not null check (length(trim(category)) > 0 and length(category) <= 120),
  live_url text not null check (live_url ~* '^https?://'),
  description text not null default '',
  stack jsonb not null default '[]'::jsonb,
  preview_image text,
  featured boolean not null default false,
  highlight boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_portfolio_projects_sort on public.portfolio_projects (sort_order asc, created_at asc);

alter table public.portfolio_projects enable row level security;
grant select on table public.portfolio_projects to anon, authenticated;
grant insert, update, delete on table public.portfolio_projects to authenticated;

create policy "Public read portfolio_projects"
  on public.portfolio_projects for select
  to anon, authenticated
  using (true);

create policy "Admin insert portfolio_projects"
  on public.portfolio_projects for insert
  to authenticated
  with check ((select auth.uid()) is not null);

create policy "Admin update portfolio_projects"
  on public.portfolio_projects for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

create policy "Admin delete portfolio_projects"
  on public.portfolio_projects for delete
  to authenticated
  using ((select auth.uid()) is not null);

-- 2. Skills Table
create table if not exists public.portfolio_skills (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0 and length(name) <= 180),
  category text not null check (length(trim(category)) > 0 and length(category) <= 120),
  icon_key text not null default 'React',
  icon_url text,
  show_on_home boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_portfolio_skills_sort on public.portfolio_skills (sort_order asc, created_at asc);

alter table public.portfolio_skills enable row level security;
grant select on table public.portfolio_skills to anon, authenticated;
grant insert, update, delete on table public.portfolio_skills to authenticated;

create policy "Public read portfolio_skills"
  on public.portfolio_skills for select
  to anon, authenticated
  using (true);

create policy "Admin insert portfolio_skills"
  on public.portfolio_skills for insert
  to authenticated
  with check ((select auth.uid()) is not null);

create policy "Admin update portfolio_skills"
  on public.portfolio_skills for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

create policy "Admin delete portfolio_skills"
  on public.portfolio_skills for delete
  to authenticated
  using ((select auth.uid()) is not null);

-- 3. Experience Table
create table if not exists public.portfolio_experience (
  id uuid primary key default gen_random_uuid(),
  role text not null check (length(trim(role)) > 0),
  organization text not null check (length(trim(organization)) > 0),
  location text not null default '',
  period text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_portfolio_experience_sort on public.portfolio_experience (sort_order asc, created_at asc);

alter table public.portfolio_experience enable row level security;
grant select on table public.portfolio_experience to anon, authenticated;
grant insert, update, delete on table public.portfolio_experience to authenticated;

create policy "Public read portfolio_experience"
  on public.portfolio_experience for select
  to anon, authenticated
  using (true);

create policy "Admin insert portfolio_experience"
  on public.portfolio_experience for insert
  to authenticated
  with check ((select auth.uid()) is not null);

create policy "Admin update portfolio_experience"
  on public.portfolio_experience for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

create policy "Admin delete portfolio_experience"
  on public.portfolio_experience for delete
  to authenticated
  using ((select auth.uid()) is not null);

-- 4. Education & Credentials Table
create table if not exists public.portfolio_education (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('degree', 'credential')),
  title text not null check (length(trim(title)) > 0),
  institution text not null default '',
  period text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_portfolio_education_sort on public.portfolio_education (sort_order asc, created_at asc);

alter table public.portfolio_education enable row level security;
grant select on table public.portfolio_education to anon, authenticated;
grant insert, update, delete on table public.portfolio_education to authenticated;

create policy "Public read portfolio_education"
  on public.portfolio_education for select
  to anon, authenticated
  using (true);

create policy "Admin insert portfolio_education"
  on public.portfolio_education for insert
  to authenticated
  with check ((select auth.uid()) is not null);

create policy "Admin update portfolio_education"
  on public.portfolio_education for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

create policy "Admin delete portfolio_education"
  on public.portfolio_education for delete
  to authenticated
  using ((select auth.uid()) is not null);

-- 5. Portfolio Config Table (JSONB for Profile, Contact & Hero Settings)
create table if not exists public.portfolio_config (
  key text primary key check (length(trim(key)) > 0 and length(key) <= 60),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_config enable row level security;
grant select on table public.portfolio_config to anon, authenticated;
grant insert, update, delete on table public.portfolio_config to authenticated;

create policy "Public read portfolio_config"
  on public.portfolio_config for select
  to anon, authenticated
  using (true);

create policy "Admin insert portfolio_config"
  on public.portfolio_config for insert
  to authenticated
  with check ((select auth.uid()) is not null);

create policy "Admin update portfolio_config"
  on public.portfolio_config for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

create policy "Admin delete portfolio_config"
  on public.portfolio_config for delete
  to authenticated
  using ((select auth.uid()) is not null);

-- 6. Public Storage Bucket for Uploaded Previews / Skill Icons
insert into storage.buckets (id, name, public)
values ('portfolio-assets', 'portfolio-assets', true)
on conflict (id) do nothing;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'Public read portfolio-assets'
  ) then
    create policy "Public read portfolio-assets"
      on storage.objects for select
      to anon, authenticated
      using (bucket_id = 'portfolio-assets');
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'Admin upload portfolio-assets'
  ) then
    create policy "Admin upload portfolio-assets"
      on storage.objects for insert
      to authenticated
      with check (bucket_id = 'portfolio-assets' and (select auth.uid()) is not null);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'Admin update portfolio-assets'
  ) then
    create policy "Admin update portfolio-assets"
      on storage.objects for update
      to authenticated
      using (bucket_id = 'portfolio-assets' and (select auth.uid()) is not null)
      with check (bucket_id = 'portfolio-assets' and (select auth.uid()) is not null);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'Admin delete portfolio-assets'
  ) then
    create policy "Admin delete portfolio-assets"
      on storage.objects for delete
      to authenticated
      using (bucket_id = 'portfolio-assets' and (select auth.uid()) is not null);
  end if;
end $$;

-- 7. Seed Initial Projects (idempotent)
insert into public.portfolio_projects (id, title, category, live_url, description, stack, preview_image, featured, highlight, sort_order)
values
  ('dentaprime-clinic-portal', 'DentaPrime Clinic Portal', 'Healthcare & business operations', 'https://dentaprimedemo.onrender.com', 'Dental clinic management with patient scheduling, treatment tracking, and service catalog.', '["React","Node.js","PostgreSQL","Tailwind CSS"]'::jsonb, '/images/highlight_projects_preview/Dentaprime.png', true, false, 1),
  ('the-boarders-app', 'The Boarders App', 'Healthcare & business operations', 'https://theboarders.onrender.com', 'Collaborative shared-household management and automated expense splitting.', '["React","JavaScript","Tailwind CSS"]'::jsonb, '/images/highlight_projects_preview/The Boarders.png', false, false, 2),
  ('carls-fried', 'Carl’s Fried', 'Healthcare & business operations', 'https://carlsfried.onrender.com', 'Online storefront and ordering web application for a fried food business, featuring a digital menu and customer ordering.', '["React","Tailwind CSS","Supabase"]'::jsonb, '/images/highlight_projects_preview/carlsfried.png', true, true, 3),
  ('ekumbati-district-portal', 'e-KUMBATI District Portal', 'Civic, government & tourism', 'https://ekumbatidemo.onrender.com', 'Constituent services with program tracking, action-center request workflows, and directory tools.', '["React","Tailwind CSS","REST APIs"]'::jsonb, '/images/highlight_projects_preview/e-KUMBATI.png', true, false, 4),
  ('suroy-guindulman', 'Suroy Guindulman', 'Civic, government & tourism', 'https://suroyguindulman.onrender.com', 'Municipal tourism portal showcasing destinations, itineraries, and local guides.', '["React","Tailwind CSS","Cloudflare R2"]'::jsonb, '/images/highlight_projects_preview/suroyguindulman.png', true, true, 5),
  ('guindulman-website', 'Guindulman Website', 'Civic, government & tourism', 'https://guindulmandemo.onrender.com', 'Official municipal government web portal featuring citizen services, transparency reports, barangay directory, and emergency hotlines.', '["React","Tailwind CSS","Supabase"]'::jsonb, '/images/highlight_projects_preview/Guindulman Website.png', false, false, 6),
  ('sinoog-2027-event-hub', 'Sinoog 2027 Event Hub', 'Events, registration & scoring', 'https://sinoog2027.onrender.com', 'Event registration, participant management, and operational dashboard; React and Supabase.', '["React","Supabase","Tailwind CSS"]'::jsonb, '/images/highlight_projects_preview/sinoog2027.png', true, true, 7),
  ('execon-2026-platform', 'ExeCon 2026 Platform', 'Events, registration & scoring', 'https://execon.onrender.com', 'Conference and executive-event logistics, scheduling, and attendee management.', '["React","JavaScript","Tailwind CSS"]'::jsonb, '/images/highlight_projects_preview/Execon.png', false, false, 8),
  ('bohol-meet-scoring-system', 'Bohol Meet Scoring System', 'Events, registration & scoring', 'https://boholmeet.onrender.com', 'Real-time provincial athletic scoring, medal tallying, and results portal.', '["React","Tailwind CSS","Realtime Data"]'::jsonb, '/images/highlight_projects_preview/boholmeet.png', true, true, 9),
  ('congressional-meet-portal', 'Congressional Meet Portal', 'Events, registration & scoring', 'https://congmeet.onrender.com', 'Multi-municipality sports competition management and live tabulation.', '["React","JavaScript","Tailwind CSS"]'::jsonb, '/images/highlight_projects_preview/Congressional Meet.png', false, false, 10),
  ('calape-district-meet', 'Calape District Meet', 'Events, registration & scoring', 'https://calapemeet.onrender.com', 'District athletic scoring engine for event encoding and standings.', '["React","JavaScript","Tailwind CSS"]'::jsonb, '/images/highlight_projects_preview/Calape District Meet.png', false, false, 11),
  ('locatu-meet-system', 'Locatu Meet System', 'Events, registration & scoring', 'https://locatumeet.onrender.com', 'Sports meet results and event coordination web application.', '["React","JavaScript","Tailwind CSS"]'::jsonb, '/images/highlight_projects_preview/Locatu Meet.png', false, false, 12),
  ('abigail-and-wilt-wedding-hub', 'Abigail & Wilt Wedding Hub', 'Events, registration & scoring', 'https://abigailandwilt.onrender.com', 'Event logistics, digital invitation, and personalized RSVP platform.', '["React","Tailwind CSS","Cloudflare R2"]'::jsonb, '/images/highlight_projects_preview/Abigail and Wilt Wedding Hub.png', false, false, 13),
  ('smart-ftnhs-management', 'Smart FTNHS Management', 'Education & institutional systems', 'https://smartftnhs.onrender.com', 'School operations hub built with React, Tailwind CSS, and Supabase.', '["React","Tailwind CSS","Supabase"]'::jsonb, '/images/highlight_projects_preview/Smart FTNHS.png', true, false, 14),
  ('ftnhs-web-portal-net', 'FTNHS Web Portal (.NET)', 'Education & institutional systems', 'https://ftnhs.somee.com', 'Institutional school web application built with .NET Technology.', '["ASP.NET Core","C#",".NET","Somee"]'::jsonb, '/images/highlight_projects_preview/FTNHS Web Portal.png', false, false, 15),
  ('ferminexam-assessment', 'FerminExam Assessment', 'Education & institutional systems', 'https://ferminexam.onrender.com', 'Digital examination, automated grading, and student assessment application.', '["React","JavaScript","Tailwind CSS"]'::jsonb, '/images/highlight_projects_preview/Fermin Exam Assessment.png', false, false, 16),
  ('ftnhs-weather-hub', 'FTNHS Weather Hub', 'Education & institutional systems', 'https://ftnhsweatherhub.onrender.com', 'Decision-support dashboard determining learning modalities from weather thresholds.', '["React","Tailwind CSS","REST APIs"]'::jsonb, '/images/highlight_projects_preview/FTNHS Weather Hub.png', false, false, 17),
  ('ftnhs-tinabangay-portal', 'FTNHS Tinabangay Portal', 'Education & institutional systems', 'https://ftnhstinabangay.onrender.com', 'School-community support, outreach, and resource coordination platform.', '["React","Tailwind CSS","Supabase"]'::jsonb, '/images/highlight_projects_preview/FTNHS Tinabangay.png', false, false, 18),
  ('pangangan-es-library-hub', 'Pangangan ES Library Hub', 'Education & institutional systems', 'https://pesbooks.onrender.com', 'Elementary school digital library showcasing storybooks, Philippine folklore, and DepEd learning materials for young readers.', '["React","Tailwind CSS","Supabase"]'::jsonb, '/images/highlight_projects_preview/Panganga ES Library Hub.png', false, false, 19),
  ('e-ftnhs-faculty-portal', 'e-FTNHS Faculty Portal', 'Education & institutional systems', 'https://eftnhs.onrender.com', 'Integrated school management portal for faculty scheduling, lesson plan auditing, and performance tracking.', '["React","Tailwind CSS","Supabase"]'::jsonb, '/images/highlight_projects_preview/e-FTNHS.png', false, false, 20)
on conflict (id) do nothing;

-- 8. Seed Initial Skills (only when empty)
insert into public.portfolio_skills (name, category, icon_key, show_on_home, sort_order)
select v.name, v.category, v.icon_key, v.show_on_home, v.sort_order
from (values
  ('HTML5', 'Frontend Development', 'HTML5', true, 1),
  ('CSS3', 'Frontend Development', 'CSS3', true, 2),
  ('JavaScript (ES6+, DOM, Fetch API)', 'Frontend Development', 'JavaScript (ES6+, DOM, Fetch API)', true, 3),
  ('React', 'Frontend Development', 'React', true, 4),
  ('Tailwind CSS', 'Frontend Development', 'Tailwind CSS', true, 5),
  ('Responsive mobile-first design', 'Frontend Development', 'Responsive mobile-first design', false, 6),
  ('Interactive dashboards', 'Frontend Development', 'Interactive dashboards', false, 7),

  ('Supabase (PostgreSQL, Auth, Row-Level Security, Storage)', 'Backend & Languages', 'Supabase (PostgreSQL, Auth, Row-Level Security, Storage)', true, 8),
  ('ASP.NET Core MVC', 'Backend & Languages', 'ASP.NET Core MVC', true, 9),
  ('C#', 'Backend & Languages', 'C#', true, 10),
  ('Java (Spring Boot, JavaFX, Swing)', 'Backend & Languages', 'Java (Spring Boot, JavaFX, Swing)', true, 11),
  ('Python', 'Backend & Languages', 'Python', true, 12),
  ('C/C++', 'Backend & Languages', 'C/C++', true, 13),

  ('Render', 'Cloud, Hosting & Integrations', 'Render', true, 14),
  ('Vercel', 'Cloud, Hosting & Integrations', 'Vercel', true, 15),
  ('Somee (.NET hosting)', 'Cloud, Hosting & Integrations', 'Somee (.NET hosting)', false, 16),
  ('Cloudflare R2 media optimization', 'Cloud, Hosting & Integrations', 'Cloudflare R2 media optimization', true, 17),
  ('REST APIs', 'Cloud, Hosting & Integrations', 'REST APIs', true, 18),
  ('Payment gateway integrations', 'Cloud, Hosting & Integrations', 'Payment gateway integrations', false, 19),

  ('Database architecture and MIS administration', 'Systems & Infrastructure', 'Database architecture and MIS administration', true, 20),
  ('Livestreaming and digital portals', 'Systems & Infrastructure', 'Livestreaming and digital portals', false, 21),
  ('POS and biometrics deployment', 'Systems & Infrastructure', 'POS and biometrics deployment', false, 22),
  ('LAN/WAN networking', 'Systems & Infrastructure', 'LAN/WAN networking', false, 23),

  ('VS Code', 'AI-Assisted Engineering Workflows', 'VS Code', true, 24),
  ('Google Antigravity', 'AI-Assisted Engineering Workflows', 'Google Antigravity', true, 25)
) as v(name, category, icon_key, show_on_home, sort_order)
where not exists (select 1 from public.portfolio_skills);

-- 9. Seed Initial Experience (only when empty)
insert into public.portfolio_experience (role, organization, location, period, description, sort_order)
select v.role, v.organization, v.location, v.period, v.description, v.sort_order
from (values
  ('Secondary School Teacher I, Computer Programming (Java & .NET Technology)', 'Department of Education, Fermin Tayabas National High School', 'Cabayugan, Calape, Bohol', 'August 2024–present', 'Teaches senior high school programming; architects and deploys school assessment, weather modality, and athletic tournament applications; writes technical documentation.', 1),
  ('Computer Technologist', 'Department of Agriculture Regional Field Office VIII', 'Tacloban City, Leyte', 'May 2015–March 2024', 'Built and maintained BUB and procurement tracking database software; administered MIS workflows and reporting portals; provided Tier-2 support and network operations.', 2),
  ('Technical Service Engineer', 'Business Machines Corporation', 'Cagayan de Oro City, Misamis Oriental', 'October 2013–May 2015', 'Deployed and supported POS, biometric, CCTV, and office systems; provided client onboarding, training, and LAN cabling.', 3)
) as v(role, organization, location, period, description, sort_order)
where not exists (select 1 from public.portfolio_experience);

-- 10. Seed Initial Education & Credentials (only when empty)
insert into public.portfolio_education (kind, title, institution, period, sort_order)
select v.kind, v.title, v.institution, v.period, v.sort_order
from (values
  ('degree', 'BS Computer Engineering', 'Bohol Island State University – Main Campus, Tagbilaran City', 'graduated March 2013', 1),
  ('degree', 'Bachelor of Secondary Education (Qualifying)', 'University of Bohol', '2021–2022', 2),
  ('credential', 'TESDA NC II – Computer Systems Servicing', '', '', 3),
  ('credential', 'Python Essentials 1, Cisco Networking Academy', '', '', 4),
  ('credential', 'Licensure Examination for Teachers', '', '', 5),
  ('credential', 'CSC Career Service Professional Eligibility', '', '', 6)
) as v(kind, title, institution, period, sort_order)
where not exists (select 1 from public.portfolio_education);

-- 11. Seed Initial Portfolio Config (idempotent)
insert into public.portfolio_config (key, data)
values
  (
    'profile_identity',
    '{
      "brandName": "ARD Dev Studio",
      "name": "Anthony Riel C. Diango",
      "role": "Full-Stack Web Developer | Technical Support",
      "location": "Guinacot, Guindulman, Bohol, Philippines",
      "availability": "Project-based, freelance, part-time, or full-time remote roles",
      "resumeClaim": "20+ live deployed web apps; 10+ years in IT systems and database operations",
      "summary": "Web applications and IT solutions designed to solve real-world needs for organizations and communities.",
      "developerSummary": "Computer Engineer and full-stack developer with experience in software engineering, web development, database systems administration, IT infrastructure, and technical instruction. Builds and deploys production web applications for individuals, agencies, and businesses.",
      "yearsInIt": 10
    }'::jsonb
  ),
  (
    'profile_contact',
    '{
      "email": "rieldiango24@gmail.com",
      "phone": "+63 960 676 8549",
      "facebook": "https://facebook.com/realnariel"
    }'::jsonb
  ),
  (
    'hero_config',
    '{
      "specialties": [
        "Production Systems",
        "Civic & LGU Portals",
        "Live Scoring Engines",
        "School & Clinic Apps"
      ],
      "domains": [
        "Civic Portals",
        "Athletic Scoring Engines",
        "School MIS",
        "Clinic Management",
        "Event Hubs"
      ]
    }'::jsonb
  )
on conflict (key) do nothing;
