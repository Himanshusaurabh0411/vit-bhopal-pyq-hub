create extension if not exists pgcrypto;

create type swipe_action as enum ('like', 'pass', 'superlike');
create type match_status as enum ('active', 'unmatched', 'reported');
create type message_kind as enum ('text', 'image', 'voice', 'system');
create type moderation_status as enum ('clean', 'review', 'flagged', 'blocked');
create type report_status as enum ('open', 'reviewing', 'resolved', 'dismissed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  username text unique,
  birthdate date,
  gender text,
  city text,
  country text,
  bio text,
  education text,
  profession text,
  company text,
  goals text[] not null default '{}',
  traits text[] not null default '{}',
  social_links jsonb not null default '{}',
  completion integer not null default 8 check (completion between 0 and 100),
  verification_status text not null default 'unverified',
  onboarding_completed boolean not null default false,
  is_admin boolean not null default false,
  last_active_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profile_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  url text not null,
  cloudinary_public_id text,
  position integer not null default 0,
  is_primary boolean not null default false,
  moderation_status moderation_status not null default 'review',
  created_at timestamptz not null default now()
);

create table public.interests (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  category text,
  created_at timestamptz not null default now()
);

create table public.user_interests (
  user_id uuid not null references public.profiles(id) on delete cascade,
  interest_id uuid not null references public.interests(id) on delete cascade,
  weight integer not null default 1,
  created_at timestamptz not null default now(),
  primary key (user_id, interest_id)
);

create table public.preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  min_age integer not null default 21,
  max_age integer not null default 45,
  goals text[] not null default '{}',
  interest_filters text[] not null default '{}',
  max_distance_km integer default 80,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (min_age >= 18),
  check (max_age >= min_age)
);

create table public.privacy_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  show_age boolean not null default true,
  show_distance boolean not null default true,
  show_online_status boolean not null default true,
  incognito boolean not null default false,
  screenshot_alerts boolean not null default true,
  allow_message_images boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.swipes (
  id uuid primary key default gen_random_uuid(),
  swiper_id uuid not null references public.profiles(id) on delete cascade,
  target_id uuid not null references public.profiles(id) on delete cascade,
  action swipe_action not null,
  created_at timestamptz not null default now(),
  unique (swiper_id, target_id),
  check (swiper_id <> target_id)
);

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  user_low_id uuid not null references public.profiles(id) on delete cascade,
  user_high_id uuid not null references public.profiles(id) on delete cascade,
  compatibility_score integer not null default 0 check (compatibility_score between 0 and 100),
  explanation jsonb not null default '{}',
  status match_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_low_id, user_high_id),
  check (user_low_id < user_high_id)
);

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text,
  image_url text,
  voice_url text,
  kind message_kind not null default 'text',
  reactions jsonb not null default '{}',
  read_at timestamptz,
  moderation_status moderation_status not null default 'clean',
  created_at timestamptz not null default now(),
  check (body is not null or image_url is not null or voice_url is not null)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  details text,
  status report_status not null default 'open',
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  check (reporter_id <> target_id)
);

create table public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  text text not null,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table public.saved_posts (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table public.communities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  category text not null,
  description text not null,
  image_url text,
  is_private boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.community_members (
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member',
  joined_at timestamptz not null default now(),
  primary key (community_id, user_id)
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  community_id uuid references public.communities(id) on delete set null,
  host_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null,
  city text not null,
  starts_at timestamptz not null,
  cover_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.event_rsvps (
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'going',
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

create table public.engagement_rewards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null,
  points integer not null default 0,
  streak_day integer not null default 1,
  created_at timestamptz not null default now()
);

create index profiles_active_idx on public.profiles(last_active_at desc);
create index profiles_city_idx on public.profiles(city);
create index profile_photos_user_idx on public.profile_photos(user_id, position);
create index swipes_target_idx on public.swipes(target_id, action);
create index matches_user_low_idx on public.matches(user_low_id, status);
create index matches_user_high_idx on public.matches(user_high_id, status);
create index chat_messages_match_idx on public.chat_messages(match_id, created_at desc);
create index reports_status_idx on public.reports(status, created_at desc);
create index posts_author_idx on public.posts(author_id, created_at desc);
create index communities_category_idx on public.communities(category);
create index events_starts_at_idx on public.events(starts_at);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger touch_profiles_updated_at
before update on public.profiles
for each row execute function public.touch_updated_at();

create trigger touch_preferences_updated_at
before update on public.preferences
for each row execute function public.touch_updated_at();

create trigger touch_privacy_settings_updated_at
before update on public.privacy_settings
for each row execute function public.touch_updated_at();

create trigger touch_matches_updated_at
before update on public.matches
for each row execute function public.touch_updated_at();

create trigger touch_posts_updated_at
before update on public.posts
for each row execute function public.touch_updated_at();

create trigger touch_communities_updated_at
before update on public.communities
for each row execute function public.touch_updated_at();

create trigger touch_events_updated_at
before update on public.events
for each row execute function public.touch_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  default_name text;
begin
  default_name := coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1), 'New Vibe');

  insert into public.profiles (id, display_name, username)
  values (new.id, default_name, lower(regexp_replace(default_name, '[^a-zA-Z0-9]+', '-', 'g')) || '-' || substr(new.id::text, 1, 6))
  on conflict (id) do nothing;

  insert into public.preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.privacy_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.profile_age(profile public.profiles)
returns integer
language sql
stable
as $$
  select case
    when profile.birthdate is null then null
    else date_part('year', age(profile.birthdate))::integer
  end;
$$;

create or replace view public.admin_platform_analytics as
select
  (select count(*) from public.profiles)::integer as total_users,
  (select count(*) from public.profiles where onboarding_completed)::integer as onboarded_users,
  (select count(*) from public.profiles where verification_status = 'verified')::integer as verified_users,
  (select count(*) from public.swipes)::integer as total_swipes,
  (select count(*) from public.matches)::integer as total_matches,
  (select count(*) from public.matches where status = 'active')::integer as active_matches,
  (select count(*) from public.chat_messages)::integer as total_messages,
  (select count(*) from public.reports where status in ('open', 'reviewing'))::integer as open_reports,
  (select count(*) from public.blocks)::integer as blocked_pairs,
  (select count(*) from public.posts)::integer as total_posts,
  (select count(*) from public.communities)::integer as total_communities,
  (select count(*) from public.events)::integer as total_events;

alter table public.profiles enable row level security;
alter table public.profile_photos enable row level security;
alter table public.interests enable row level security;
alter table public.user_interests enable row level security;
alter table public.preferences enable row level security;
alter table public.privacy_settings enable row level security;
alter table public.swipes enable row level security;
alter table public.matches enable row level security;
alter table public.chat_messages enable row level security;
alter table public.reports enable row level security;
alter table public.blocks enable row level security;
alter table public.posts enable row level security;
alter table public.post_likes enable row level security;
alter table public.saved_posts enable row level security;
alter table public.post_comments enable row level security;
alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.events enable row level security;
alter table public.event_rsvps enable row level security;
alter table public.engagement_rewards enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists(select 1 from public.profiles where id = auth.uid() and is_admin = true);
$$;

create or replace function public.is_blocked_pair(left_id uuid, right_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.blocks
    where (blocker_id = left_id and blocked_id = right_id)
       or (blocker_id = right_id and blocked_id = left_id)
  );
$$;

create or replace function public.can_access_match(match_row public.matches)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() in (match_row.user_low_id, match_row.user_high_id) or public.is_admin();
$$;

create policy "profiles are visible to authenticated users unless blocked or incognito"
on public.profiles for select
to authenticated
using (
  public.is_admin()
  or id = auth.uid()
  or (
    onboarding_completed = true
    and not public.is_blocked_pair(auth.uid(), id)
    and not exists(select 1 from public.privacy_settings ps where ps.user_id = profiles.id and ps.incognito = true)
  )
);

create policy "users update their own profile"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy "admins update profiles"
on public.profiles for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "profile photos visible with profile"
on public.profile_photos for select
to authenticated
using (
  exists(select 1 from public.profiles p where p.id = profile_photos.user_id)
);

create policy "users manage their own photos"
on public.profile_photos for all
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "interests visible to authenticated users"
on public.interests for select
to authenticated
using (true);

create policy "admins can manage interests"
on public.interests for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "user interests visible to authenticated users"
on public.user_interests for select
to authenticated
using (true);

create policy "users manage own interests"
on public.user_interests for all
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "users manage own preferences"
on public.preferences for all
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "users manage own privacy settings"
on public.privacy_settings for all
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "users view own swipes"
on public.swipes for select
to authenticated
using (swiper_id = auth.uid() or target_id = auth.uid() or public.is_admin());

create policy "users create own swipes"
on public.swipes for insert
to authenticated
with check (swiper_id = auth.uid() and not public.is_blocked_pair(swiper_id, target_id));

create policy "users update own swipes"
on public.swipes for update
to authenticated
using (swiper_id = auth.uid())
with check (swiper_id = auth.uid());

create policy "participants view matches"
on public.matches for select
to authenticated
using (public.can_access_match(matches));

create policy "participants update active matches"
on public.matches for update
to authenticated
using (public.can_access_match(matches))
with check (public.can_access_match(matches));

create policy "participants view messages"
on public.chat_messages for select
to authenticated
using (
  exists(select 1 from public.matches m where m.id = chat_messages.match_id and public.can_access_match(m))
);

create policy "participants send messages"
on public.chat_messages for insert
to authenticated
with check (
  sender_id = auth.uid()
  and exists(
    select 1 from public.matches m
    where m.id = chat_messages.match_id
      and m.status = 'active'
      and auth.uid() in (m.user_low_id, m.user_high_id)
  )
);

create policy "participants update reads and reactions"
on public.chat_messages for update
to authenticated
using (
  exists(select 1 from public.matches m where m.id = chat_messages.match_id and public.can_access_match(m))
)
with check (
  exists(select 1 from public.matches m where m.id = chat_messages.match_id and public.can_access_match(m))
);

create policy "users create reports"
on public.reports for insert
to authenticated
with check (reporter_id = auth.uid());

create policy "users view own reports and admins view all"
on public.reports for select
to authenticated
using (reporter_id = auth.uid() or target_id = auth.uid() or public.is_admin());

create policy "admins update reports"
on public.reports for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "users manage own blocks"
on public.blocks for all
to authenticated
using (blocker_id = auth.uid())
with check (blocker_id = auth.uid());

create policy "authenticated users view posts"
on public.posts for select
to authenticated
using (true);

create policy "users manage own posts"
on public.posts for all
to authenticated
using (author_id = auth.uid() or public.is_admin())
with check (author_id = auth.uid() or public.is_admin());

create policy "users manage post likes"
on public.post_likes for all
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "users manage saved posts"
on public.saved_posts for all
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "authenticated users view comments"
on public.post_comments for select
to authenticated
using (true);

create policy "users create own comments"
on public.post_comments for insert
to authenticated
with check (author_id = auth.uid());

create policy "authenticated users view communities"
on public.communities for select
to authenticated
using (true);

create policy "users create communities"
on public.communities for insert
to authenticated
with check (owner_id = auth.uid());

create policy "owners and admins update communities"
on public.communities for update
to authenticated
using (owner_id = auth.uid() or public.is_admin())
with check (owner_id = auth.uid() or public.is_admin());

create policy "authenticated users view community members"
on public.community_members for select
to authenticated
using (true);

create policy "users manage own community membership"
on public.community_members for all
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "authenticated users view events"
on public.events for select
to authenticated
using (true);

create policy "users create hosted events"
on public.events for insert
to authenticated
with check (host_id = auth.uid());

create policy "hosts and admins update events"
on public.events for update
to authenticated
using (host_id = auth.uid() or public.is_admin())
with check (host_id = auth.uid() or public.is_admin());

create policy "users manage own rsvps"
on public.event_rsvps for all
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "users view own rewards"
on public.engagement_rewards for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy "users claim own rewards"
on public.engagement_rewards for insert
to authenticated
with check (user_id = auth.uid());

alter publication supabase_realtime add table public.chat_messages;
alter publication supabase_realtime add table public.matches;
alter publication supabase_realtime add table public.reports;
alter publication supabase_realtime add table public.posts;

insert into public.interests (name, category)
values
  ('Jazz', 'music'),
  ('Design', 'creative'),
  ('Climbing', 'outdoors'),
  ('Supper clubs', 'food'),
  ('Indie films', 'film'),
  ('Mindfulness', 'wellness'),
  ('Urban gardening', 'lifestyle'),
  ('Robotics', 'technology'),
  ('Running', 'fitness'),
  ('Climate', 'impact')
on conflict (name) do nothing;
