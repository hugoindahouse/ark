create table public.training_plans (
  id                          uuid primary key default gen_random_uuid(),
  user_id                     uuid not null references auth.users(id) on delete cascade,
  questionnaire_response_id   uuid not null references public.questionnaire_responses(id) on delete cascade,
  status                      text not null check (status in ('active', 'archived')),
  duration_weeks              integer not null check (duration_weeks > 0),
  ai_duration_rationale       text,
  created_at                  timestamptz not null default now()
);

create index training_plans_user_id_idx on public.training_plans(user_id);
create index training_plans_user_status_idx on public.training_plans(user_id, status);

alter table public.training_plans enable row level security;

create policy "Users can read own plans"
  on public.training_plans for select
  using (auth.uid() = user_id);

create policy "Users can insert own plans"
  on public.training_plans for insert
  with check (auth.uid() = user_id);

create policy "Users can update own plans"
  on public.training_plans for update
  using (auth.uid() = user_id);
