-- ============================================================================
-- Maria Nova Academy — 01_schema_and_triggers.sql
-- مرحله ۱: ساخت جدول‌ها، ایندکس‌ها و تریگر ساخت خودکار پروفایل پس از ثبت‌نام
-- اجرا در: Supabase Dashboard → SQL Editor → New query → Run
-- ============================================================================

-- 1) پروفایل و نقش کاربر (متصل به auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- تریگر ساخت خودکار پروفایل با نقش پیش‌فرض 'student' هنگام ثبت‌نام هر کاربر جدید
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'student'
  )
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2) جدول ذخیره پیشرفت درس‌های هنرجو (همگام‌سازی بین موبایل و لپ‌تاپ)
create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id text not null, -- مثال: 'm1-1', 'm2-3'
  completed boolean not null default true,
  notes text,
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create index if not exists idx_lesson_progress_user on public.lesson_progress(user_id);

-- 3) جدول اشتراک‌های دوره (کنترل دسترسی واقعی به ۲۰ درس ویژه و پروژه‌های ۲ تا ۴)
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_code text not null default 'monthly_pro',
  status text not null default 'inactive'
    check (status in ('active', 'trialing', 'past_due', 'canceled', 'inactive')),
  current_period_start timestamptz not null default now(),
  current_period_end timestamptz not null,
  payment_provider text, -- مثلاً 'zarinpal', 'zibal', 'stripe', 'manual_test'
  provider_ref_id text,
  updated_at timestamptz not null default now()
);

create index if not exists idx_subscriptions_user_active
  on public.subscriptions(user_id, status, current_period_end);

-- 4) جدول مدل‌های تأییدشده (عمومی برای خواندن، فقط مدیر برای نوشتن)
create table if not exists public.published_models (
  id text primary key,
  platform text not null,
  model_name text not null,
  summary_fa text not null,
  best_for_fa text,
  pricing_input_usd numeric(10,4),
  pricing_output_usd numeric(10,4),
  access_tier text,
  source_url text,
  status text not null default 'active' check (status in ('active', 'archived')),
  replaced_by text,
  published_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5) جدول پیش‌نویس‌های مدل (فقط مدیر — هرگز بدون تأیید منتشر نمی‌شود)
create table if not exists public.model_drafts (
  id uuid primary key default gen_random_uuid(),
  fingerprint text unique not null,
  platform text not null,
  model_name text not null,
  change_summary_fa text not null,
  source_url text,
  detected_by text not null default 'github_cron',
  draft_status text not null default 'pending_review'
    check (draft_status in ('pending_review', 'approved', 'rejected')),
  optional_lesson_json jsonb,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

-- 6) جدول تیکت‌های پشتیبانی هنرجویان
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  sender_name text not null,
  sender_email text not null,
  subject text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'answered', 'closed')),
  created_at timestamptz not null default now()
);
