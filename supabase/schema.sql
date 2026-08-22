-- ============================================================================
-- AI Algo Virtual Department — Supabase schema
-- Run this once in the Supabase Dashboard → SQL Editor (safe to re-run).
-- The app reads/writes these tables when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
-- (or SUPABASE_ANON_KEY) are configured.
-- ============================================================================

-- Calls ----------------------------------------------------------------------
create table if not exists call_logs (
  id          uuid primary key default gen_random_uuid(),
  call_sid    text,
  caller      text,            -- originating number ("from")
  recipient   text,            -- called number ("to")
  department  text default 'reception',
  status      text default 'incoming',
  start_time  timestamptz default now(),
  end_time    timestamptz,
  duration    integer,
  transcript  jsonb default '[]',
  language    text default 'en',
  actions     jsonb default '[]',
  notes       text,
  created_at  timestamptz default now()
);

create index if not exists call_logs_status_idx on call_logs (status);
create index if not exists call_logs_start_time_idx on call_logs (start_time desc);
create index if not exists call_logs_call_sid_idx on call_logs (call_sid);

-- Tickets --------------------------------------------------------------------
create table if not exists tickets (
  id             uuid primary key default gen_random_uuid(),
  title          text,
  department     text default 'general',
  description    text,
  priority       text default 'medium',
  status         text default 'open',
  assigned_to    text,
  customer_email text,
  created_at     timestamptz default now(),
  updated_at     timestamptz default now()
);

create index if not exists tickets_status_idx on tickets (status);
create index if not exists tickets_department_idx on tickets (department);

-- Leads ----------------------------------------------------------------------
create table if not exists leads (
  id         uuid primary key default gen_random_uuid(),
  name       text,
  email      text,
  phone      text,
  company    text,
  industry   text,
  interest   text,
  status     text default 'new',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists leads_status_idx on leads (status);

-- Reception / general records ------------------------------------------------
-- Freeform payload records (message taking, reception logs, tasks, HR ops).
create table if not exists messages (
  id         uuid primary key default gen_random_uuid(),
  kind       text default 'message',  -- 'message' | 'reception_log'
  payload    jsonb default '{}',
  created_at timestamptz default now()
);

create table if not exists tasks (
  id         uuid primary key default gen_random_uuid(),
  payload    jsonb default '{}',
  created_at timestamptz default now()
);

create table if not exists leave_applications (
  id         uuid primary key default gen_random_uuid(),
  payload    jsonb default '{}',
  created_at timestamptz default now()
);

create table if not exists reimbursements (
  id         uuid primary key default gen_random_uuid(),
  payload    jsonb default '{}',
  created_at timestamptz default now()
);

create table if not exists interviews (
  id         uuid primary key default gen_random_uuid(),
  payload    jsonb default '{}',
  created_at timestamptz default now()
);

create table if not exists candidates (
  id         uuid primary key default gen_random_uuid(),
  payload    jsonb default '{}',
  created_at timestamptz default now()
);

-- Documents (uploads persist across restarts) -------------------------------
create table if not exists documents (
  id             uuid primary key default gen_random_uuid(),
  file_name      text,
  file_type      text,
  document_type  text default 'other',
  mime_type      text,
  size           integer default 0,
  content        text,            -- base64 payload
  status         text default 'uploaded',
  extracted_data jsonb,
  metadata       jsonb,
  uploaded_by    text,
  uploaded_at    timestamptz default now(),
  processed_at   timestamptz
);

create index if not exists documents_type_idx on documents (document_type);

-- Agent prompts (Prompt Editor) ---------------------------------------------
create table if not exists prompts (
  department     text primary key,
  system_prompt  text,
  greeting       text,
  updated_at     timestamptz default now()
);

-- Accounting ledger state (journal entries, account balances, budgets) --------
create table if not exists accounting_state (
  key         text primary key,
  payload     jsonb default '{}',
  updated_at  timestamptz default now()
);

-- Meetings / appointments -----------------------------------------------------
create table if not exists meetings (
  id              uuid primary key default gen_random_uuid(),
  title           text,
  meeting_type    text default 'meeting',
  attendee_name   text,
  attendee_email  text,
  scheduled_at    timestamptz,
  duration_minutes integer default 30,
  status          text default 'scheduled',
  notes           text,
  created_by      text,
  created_at      timestamptz default now()
);

-- Audit trail (who did what, when) -------------------------------------------
create table if not exists audit_log (
  id          uuid primary key default gen_random_uuid(),
  actor       text,
  action      text,
  entity_type text,
  entity_id   text,
  details     jsonb default '{}',
  created_at  timestamptz default now()
);

create index if not exists audit_log_created_idx on audit_log (created_at desc);

-- Human handoff / escalation queue -------------------------------------------
create table if not exists escalations (
  id          uuid primary key default gen_random_uuid(),
  from_name   text,
  department  text,
  reason      text,
  contact     text,
  session_id  text,
  status      text default 'open',
  created_at  timestamptz default now(),
  resolved_at timestamptz
);
