begin;

create schema if not exists private;
create extension if not exists btree_gist with schema extensions;
set local search_path = public, extensions;

create table private.admin_members (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table private.admin_members enable row level security;
revoke all on private.admin_members from anon, authenticated;

create function public.doremiland_is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from private.admin_members where user_id = auth.uid()) $$;
revoke all on function public.doremiland_is_admin() from public;
grant execute on function public.doremiland_is_admin() to authenticated;

create table public.instruments (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 100),
  category text not null check (category in ('national','modern','vocal')),
  description text not null,
  image_url text,
  is_active boolean not null default true
);
create table public.teachers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(btrim(full_name)) between 1 and 100),
  bio text not null,
  image_url text,
  is_active boolean not null default true
);
create table public.teacher_instruments (
  teacher_id uuid references public.teachers(id),
  instrument_id uuid references public.instruments(id),
  primary key (teacher_id, instrument_id)
);
create table public.lesson_slots (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.teachers(id),
  instrument_id uuid not null references public.instruments(id),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at and ends_at <= starts_at + interval '3 hours'),
  lesson_type text not null check (lesson_type in ('individual','group')),
  is_active boolean not null default true,
  foreign key (teacher_id, instrument_id) references public.teacher_instruments,
  exclude using gist (teacher_id with =, tstzrange(starts_at,ends_at,'[)') with &&) where (is_active)
);
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  parent_name text not null check (length(btrim(parent_name)) between 2 and 100),
  parent_phone text not null check (parent_phone ~ '^\+994[1-9][0-9]{8}$'),
  child_age smallint not null check (child_age between 6 and 12),
  slot_id uuid not null references public.lesson_slots(id),
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled','completed')),
  created_at timestamptz not null default now()
);
create unique index bookings_one_reservation_per_slot
  on public.bookings (slot_id) where status <> 'cancelled';

do $$
declare table_name text;
begin
  foreach table_name in array array['instruments','teachers','teacher_instruments','lesson_slots','bookings']
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on public.%I from anon, authenticated', table_name);
    execute format('grant select on public.%I to authenticated', table_name);
    execute format('create policy admin_read on public.%I for select to authenticated using ((select public.doremiland_is_admin()))', table_name);
    if table_name <> 'bookings' then
      execute format('grant select on public.%I to anon', table_name);
      execute format('grant insert, update on public.%I to authenticated', table_name);
      execute format('create policy admin_insert on public.%I for insert to authenticated with check ((select public.doremiland_is_admin()))', table_name);
      execute format('create policy admin_update on public.%I for update to authenticated using ((select public.doremiland_is_admin())) with check ((select public.doremiland_is_admin()))', table_name);
    end if;
  end loop;
end $$;

create policy public_read on public.instruments for select to anon, authenticated using (is_active);
create policy public_read on public.teachers for select to anon, authenticated using (is_active);
create policy public_read on public.teacher_instruments for select to anon, authenticated using (
  exists (select 1 from public.teachers t where t.id = teacher_id and t.is_active) and
  exists (select 1 from public.instruments i where i.id = instrument_id and i.is_active)
);
-- Availability is exposed through a dedicated function without reservation data.
revoke select on public.lesson_slots from anon;

create function public.doremiland_available_slots() returns setof public.lesson_slots
language sql stable security definer set search_path = ''
as $$
  select s.* from public.lesson_slots s
  join public.instruments i on i.id = s.instrument_id and i.is_active
  join public.teachers t on t.id = s.teacher_id and t.is_active
  where s.is_active and s.starts_at > now()
  and not exists (select 1 from public.bookings b where b.slot_id=s.id and b.status <> 'cancelled')
  order by s.starts_at limit 500;
$$;
revoke all on function public.doremiland_available_slots() from public;
grant execute on function public.doremiland_available_slots() to anon, authenticated;

create function public.doremiland_reserve(p_slot_id uuid, p_parent_name text, p_parent_phone text, p_child_age smallint)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare reservation_id uuid;
begin
  perform 1 from public.lesson_slots s
  join public.instruments i on i.id = s.instrument_id and i.is_active
  join public.teachers t on t.id = s.teacher_id and t.is_active
  where s.id = p_slot_id and s.is_active and s.starts_at > now() for share of s,i,t;
  if not found then raise exception 'Slot unavailable' using errcode = 'P0001'; end if;
  insert into public.bookings(slot_id,parent_name,parent_phone,child_age)
  values(p_slot_id,btrim(p_parent_name),p_parent_phone,p_child_age) returning id into reservation_id;
  return reservation_id;
end;
$$;
revoke all on function public.doremiland_reserve(uuid,text,text,smallint) from public;
grant execute on function public.doremiland_reserve(uuid,text,text,smallint) to anon, authenticated;

create function public.doremiland_update_booking(p_booking_id uuid, p_status text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.doremiland_is_admin() then raise insufficient_privilege; end if;
  update public.bookings set status = p_status where id = p_booking_id and
    ((status = 'pending' and p_status in ('confirmed','cancelled')) or
     (status = 'confirmed' and p_status in ('completed','cancelled')));
  if not found then raise exception 'Invalid status change' using errcode = 'P0001'; end if;
end;
$$;
revoke all on function public.doremiland_update_booking(uuid,text) from public;
grant execute on function public.doremiland_update_booking(uuid,text) to authenticated;

commit;
