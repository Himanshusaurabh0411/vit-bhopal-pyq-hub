-- Optional local seed. Create users through Supabase Auth first, then update their profiles here.
-- This file intentionally avoids fake auth.users inserts so production projects stay safe.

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
