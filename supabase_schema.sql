-- Create a table for public profiles
create table profiles (
  id uuid references auth.users not null primary key,
  email text,
  full_name text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Set up Row Level Security (RLS)
alter table profiles enable row level security;

create policy "Public profiles are viewable by everyone." on profiles
  for select using (true);

create policy "Users can insert their own profile." on profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile." on profiles
  for update using (auth.uid() = id);

-- Create a table for interviews
create table interviews (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  role text not null,
  category text not null,
  experience text not null,
  overall_score integer,
  feedback_json jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table interviews enable row level security;

create policy "Users can view their own interviews." on interviews
  for select using (auth.uid() = user_id);

create policy "Users can insert their own interviews." on interviews
  for insert with check (auth.uid() = user_id);

-- Create a table for interview messages (transcript)
create table messages (
  id uuid default uuid_generate_v4() primary key,
  interview_id uuid references interviews on delete cascade not null,
  role text not null, -- 'user' or 'assistant'
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table messages enable row level security;

create policy "Users can view messages from their interviews." on messages
  for select using (
    exists (
      select 1 from interviews
      where interviews.id = messages.interview_id
      and interviews.user_id = auth.uid()
    )
  );

create policy "Users can insert messages to their interviews." on messages
  for insert with check (
    exists (
      select 1 from interviews
      where interviews.id = messages.interview_id
      and interviews.user_id = auth.uid()
    )
  );

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to call the function on signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
