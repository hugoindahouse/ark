create table public.training_weeks (
  id          uuid primary key default gen_random_uuid(),
  plan_id     uuid not null references public.training_plans(id) on delete cascade,
  week_number integer not null check (week_number > 0),
  theme       text not null,
  unique (plan_id, week_number)
);

create index training_weeks_plan_id_idx on public.training_weeks(plan_id);

alter table public.training_weeks enable row level security;

create policy "Users can read own weeks"
  on public.training_weeks for select
  using (
    exists (
      select 1 from public.training_plans p
      where p.id = plan_id and p.user_id = auth.uid()
    )
  );

create policy "Users can insert own weeks"
  on public.training_weeks for insert
  with check (
    exists (
      select 1 from public.training_plans p
      where p.id = plan_id and p.user_id = auth.uid()
    )
  );

-- Sessions

create table public.training_sessions (
  id               uuid primary key default gen_random_uuid(),
  week_id          uuid not null references public.training_weeks(id) on delete cascade,
  session_number   integer not null check (session_number > 0),
  context          text not null check (context in ('gym', 'home')),
  exercise_type    text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  objective        text not null,
  unique (week_id, session_number)
);

create index training_sessions_week_id_idx on public.training_sessions(week_id);

alter table public.training_sessions enable row level security;

create policy "Users can read own sessions"
  on public.training_sessions for select
  using (
    exists (
      select 1
      from public.training_weeks w
      join public.training_plans p on p.id = w.plan_id
      where w.id = week_id and p.user_id = auth.uid()
    )
  );

create policy "Users can insert own sessions"
  on public.training_sessions for insert
  with check (
    exists (
      select 1
      from public.training_weeks w
      join public.training_plans p on p.id = w.plan_id
      where w.id = week_id and p.user_id = auth.uid()
    )
  );
