-- ReservaFácil — schema + RLS
-- Execute no SQL Editor do Supabase (Dashboard > SQL > New query)

-- Perfis (vinculados ao auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

-- Recursos (salas / equipamentos)
create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  location text not null default '',
  capacity integer not null default 1 check (capacity > 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Reservas
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  resource_id uuid not null references public.resources (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'cancelled')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  constraint reservations_time_valid check (ends_at > starts_at)
);

create index if not exists reservations_user_idx on public.reservations (user_id);
create index if not exists reservations_resource_idx on public.reservations (resource_id);
create index if not exists reservations_status_idx on public.reservations (status);

-- Helper: verifica se o usuário atual é admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- Cria perfil automaticamente ao cadastrar no Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'user'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.resources enable row level security;
alter table public.reservations enable row level security;

-- Profiles
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Resources
drop policy if exists "resources_select_active_or_admin" on public.resources;
create policy "resources_select_active_or_admin"
  on public.resources for select
  using (active = true or public.is_admin());

drop policy if exists "resources_admin_insert" on public.resources;
create policy "resources_admin_insert"
  on public.resources for insert
  with check (public.is_admin());

drop policy if exists "resources_admin_update" on public.resources;
create policy "resources_admin_update"
  on public.resources for update
  using (public.is_admin());

drop policy if exists "resources_admin_delete" on public.resources;
create policy "resources_admin_delete"
  on public.resources for delete
  using (public.is_admin());

-- Reservations
drop policy if exists "reservations_select_own_or_admin" on public.reservations;
create policy "reservations_select_own_or_admin"
  on public.reservations for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "reservations_insert_own" on public.reservations;
create policy "reservations_insert_own"
  on public.reservations for insert
  with check (auth.uid() = user_id);

drop policy if exists "reservations_update_own_or_admin" on public.reservations;
create policy "reservations_update_own_or_admin"
  on public.reservations for update
  using (auth.uid() = user_id or public.is_admin());

-- Realtime opcional (descomente se quiser)
-- alter publication supabase_realtime add table public.reservations;
