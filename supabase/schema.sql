-- Mèo học tiếng Nhật: cơ sở dữ liệu trên Supabase.
-- Chạy toàn bộ file này một lần trong Supabase > SQL Editor.
-- Người đăng ký đầu tiên trở thành chủ nhà và nhận mã mời.
-- Người sau chỉ đăng ký được khi có mã mời đúng.

create extension if not exists pgcrypto;

create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Nhà mình',
  invite_code text unique not null,
  owner uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  family_id uuid not null references public.families on delete cascade,
  display_name text not null default 'Mèo con',
  is_owner boolean not null default false,
  xp integer not null default 0,
  week_key date,
  week_xp integer not null default 0,
  streak integer not null default 0,
  last_study date,
  updated_at timestamptz not null default now()
);

create table if not exists public.user_state (
  user_id uuid primary key references auth.users on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

-- Quyền đọc/ghi cho người đã đăng nhập (dự án Supabase mới không tự cấp nữa).
-- RLS bên dưới vẫn giới hạn mỗi người chỉ thấy gia đình mình.
grant usage on schema public to anon, authenticated;
grant select on public.families to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.user_state to authenticated;

-- Mèo đại diện của mỗi người (hiện trên bảng xếp hạng)
alter table public.profiles add column if not exists cat text not null default 'black';

alter table public.families enable row level security;
alter table public.profiles enable row level security;
alter table public.user_state enable row level security;

-- Gia đình của người đang đăng nhập
create or replace function public.my_family() returns uuid
language sql stable security definer set search_path = public as $$
  select family_id from public.profiles where id = auth.uid()
$$;

drop policy if exists "family read" on public.families;
create policy "family read" on public.families for select to authenticated
  using (id = public.my_family());

drop policy if exists "family members read" on public.profiles;
create policy "family members read" on public.profiles for select to authenticated
  using (family_id = public.my_family());

drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Chỉ cho sửa các cột tiến độ, không cho tự đổi gia đình hay quyền chủ nhà
revoke update on public.profiles from authenticated, anon;
grant update (display_name, xp, week_key, week_xp, streak, last_study, updated_at, cat)
  on public.profiles to authenticated;

drop policy if exists "own state" on public.user_state;
create policy "own state" on public.user_state for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Mã mời 6 ký tự, bỏ các chữ dễ nhầm (0/O, 1/I)
create or replace function public.new_invite_code() returns text
language sql volatile as $$
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '')
  from generate_series(1, 6)
$$;

-- Kiểm tra mã mời trước khi đăng ký: 'first' = chưa có ai, 'ok' = đúng, 'bad' = sai
create or replace function public.check_invite(code text) returns text
language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from public.families) then return 'first'; end if;
  if exists (select 1 from public.families where invite_code = upper(trim(code))) then return 'ok'; end if;
  return 'bad';
end $$;
grant execute on function public.check_invite(text) to anon, authenticated;

-- Tạo hồ sơ khi có người đăng ký; mã sai thì chặn đăng ký
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  code text := upper(trim(coalesce(new.raw_user_meta_data ->> 'invite_code', '')));
  fam uuid;
  owner_flag boolean := false;
begin
  if not exists (select 1 from public.families) then
    insert into public.families (invite_code, owner) values (public.new_invite_code(), new.id)
      returning id into fam;
    owner_flag := true;
  else
    select id into fam from public.families where invite_code = code;
    if fam is null then
      raise exception 'invalid invite code';
    end if;
  end if;
  insert into public.profiles (id, family_id, display_name, is_owner)
    values (new.id, fam, coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), 'Mèo con'), owner_flag);
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Chủ nhà đổi mã mời (mã cũ hết hiệu lực)
create or replace function public.rotate_invite() returns text
language plpgsql volatile security definer set search_path = public as $$
declare c text := public.new_invite_code();
begin
  update public.families set invite_code = c where owner = auth.uid();
  if not found then raise exception 'only the owner can change the invite code'; end if;
  return c;
end $$;
grant execute on function public.rotate_invite() to authenticated;
