-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PROFILES (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  display_name text,
  avatar_emoji text default '🌸',
  partner_id uuid references public.profiles(id),
  couple_id uuid,
  created_at timestamptz default now()
);

-- COUPLES (shared space between two partners)
create table public.couples (
  id uuid default uuid_generate_v4() primary key,
  partner_a uuid references public.profiles(id),
  partner_b uuid references public.profiles(id),
  couple_name text,
  anniversary_date date,
  invite_code text unique default substring(md5(random()::text), 1, 8),
  created_at timestamptz default now()
);

-- LOG ENTRIES (the core tracking entries)
create table public.entries (
  id uuid default uuid_generate_v4() primary key,
  couple_id uuid references public.couples(id) on delete cascade,
  logged_by uuid references public.profiles(id),
  
  -- Type: physical | emotional | quality_time
  category text not null check (category in ('physical', 'emotional', 'quality_time')),
  
  -- Flexible sub-types per category
  activity text not null,
  
  -- Rating 1–5
  rating int check (rating >= 1 and rating <= 5),
  
  -- Mood tags (stored as array)
  mood_tags text[],
  
  -- Free text note
  note text,
  
  -- When it happened
  occurred_at timestamptz default now(),
  created_at timestamptz default now()
);

-- STREAKS / MILESTONES (computed but can be cached)
create table public.milestones (
  id uuid default uuid_generate_v4() primary key,
  couple_id uuid references public.couples(id) on delete cascade,
  title text not null,
  description text,
  achieved_at timestamptz default now()
);

-- RLS Policies
alter table public.profiles enable row level security;
alter table public.couples enable row level security;
alter table public.entries enable row level security;
alter table public.milestones enable row level security;

-- Profiles: users can read/update their own
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

-- Couples: partners can view their couple
create policy "Partners can view their couple" on public.couples
  for select using (auth.uid() = partner_a or auth.uid() = partner_b);

create policy "Anyone can create a couple" on public.couples
  for insert with check (auth.uid() = partner_a);

create policy "Partners can update their couple" on public.couples
  for update using (auth.uid() = partner_a or auth.uid() = partner_b);

-- Entries: couple members can CRUD entries
create policy "Couple members can view entries" on public.entries
  for select using (
    couple_id in (
      select id from public.couples
      where partner_a = auth.uid() or partner_b = auth.uid()
    )
  );

create policy "Couple members can insert entries" on public.entries
  for insert with check (
    couple_id in (
      select id from public.couples
      where partner_a = auth.uid() or partner_b = auth.uid()
    )
  );

create policy "Couple members can delete entries" on public.entries
  for delete using (logged_by = auth.uid());

-- Milestones
create policy "Couple members can view milestones" on public.milestones
  for select using (
    couple_id in (
      select id from public.couples
      where partner_a = auth.uid() or partner_b = auth.uid()
    )
  );

-- Trigger: auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data->>'display_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
