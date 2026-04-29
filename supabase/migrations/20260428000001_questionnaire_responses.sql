create table public.questionnaire_responses (
  id                      uuid primary key default gen_random_uuid(),
  user_id                 uuid not null references auth.users(id) on delete cascade,
  created_at              timestamptz not null default now(),

  -- Disponibilité
  frequency_gym           integer not null check (frequency_gym between 0 and 7),
  frequency_home          integer not null check (frequency_home between 0 and 7),

  -- Niveau voie
  route_onsight           text not null,
  route_project           text not null,

  -- Niveau bloc
  bloc_system             text not null check (bloc_system in ('v-scale', 'fontainebleau')),
  bloc_onsight            text not null,
  bloc_project            text not null,

  -- Profil (voie et bloc uniquement — SAE/extérieur hors-scope MVP)
  experience_range        text not null check (experience_range in ('< 1 an', '1-3 ans', '3-5 ans', '5+ ans')),
  discipline_ranking      text[] not null check (discipline_ranking <@ ARRAY['voie','bloc']::text[]),

  -- Objectifs
  main_objective          text not null,
  training_axes           text[] not null check (array_length(training_axes, 1) >= 1),
  plan_duration_preference text not null check (plan_duration_preference in ('4w', '8w', '12w', 'ai-decides')),

  -- Équipements (hangboard, élastiques, poids, anneaux, pan, système, aucun)
  equipment_home          text[] not null check (equipment_home <@ ARRAY['hangboard','élastiques','poids','anneaux','pan','système','aucun']::text[])
);

create index questionnaire_responses_user_id_idx on public.questionnaire_responses(user_id);
create index questionnaire_responses_created_at_idx on public.questionnaire_responses(user_id, created_at desc);

alter table public.questionnaire_responses enable row level security;

create policy "Users can read own responses"
  on public.questionnaire_responses for select
  using (auth.uid() = user_id);

create policy "Users can insert own responses"
  on public.questionnaire_responses for insert
  with check (auth.uid() = user_id);
