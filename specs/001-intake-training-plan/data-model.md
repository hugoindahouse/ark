# Data Model: Questionnaire d'entrée — Génération de plan d'entraînement

**Date**: 2026-04-27 (mise à jour 2026-04-29) | **Branch**: `001-intake-training-plan`

## Schéma PostgreSQL (Supabase)

### Table: `questionnaire_responses`

Stocke les réponses complètes d'un utilisateur au questionnaire. Une nouvelle ligne est créée à chaque soumission (pré-remplissage = lecture de la dernière ligne pour `user_id`).

| Colonne | Type | Contraintes | Description |
|---------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Identifiant unique |
| `user_id` | `uuid` | FK → `auth.users.id`, NOT NULL | Utilisateur propriétaire |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | Horodatage de soumission |
| `frequency_gym` | `integer` | NOT NULL, CHECK 0–7 | Séances salle/semaine |
| `frequency_home` | `integer` | NOT NULL, CHECK 0–7 | Séances maison/semaine |
| `route_onsight` | `text` | NOT NULL | Grade à vue en voie (cotation FR) |
| `route_project` | `text` | NOT NULL | Grade en projet en voie (cotation FR) |
| `bloc_system` | `text` | NOT NULL, CHECK IN ('v-scale', 'fontainebleau') | Système de cotation bloc choisi |
| `bloc_onsight` | `text` | NOT NULL | Grade à vue en bloc |
| `bloc_project` | `text` | NOT NULL | Grade en projet en bloc |
| `experience_range` | `text` | NOT NULL, CHECK IN ('< 1 an', '1-3 ans', '3-5 ans', '5+ ans') | Ancienneté |
| `discipline_ranking` | `text[]` | NOT NULL, CHECK `discipline_ranking <@ ARRAY['voie','bloc']` | Disciplines classées par préférence |
| `main_objective` | `text` | NOT NULL | Objectif principal |
| `training_axes` | `text[]` | NOT NULL, CHECK array_length ≥ 1 | Axes de travail sélectionnés |
| `plan_duration_preference` | `text` | NOT NULL, CHECK IN ('4w', '8w', '12w', 'ai-decides') | Durée souhaitée |
| `equipment_home` | `text[]` | NOT NULL, CHECK `equipment_home <@ ARRAY['hangboard','élastiques','poids','anneaux','pan','système','aucun']` | Équipements maison disponibles |

**RLS**: `user_id = auth.uid()` sur SELECT, INSERT.

---

### Table: `training_plans`

Un utilisateur n'a qu'un seul plan `active` à la fois. La transition `active` → `archived` se fait automatiquement lors de la création d'un nouveau plan.

| Colonne | Type | Contraintes | Description |
|---------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Identifiant unique |
| `user_id` | `uuid` | FK → `auth.users.id`, NOT NULL | Utilisateur propriétaire |
| `questionnaire_response_id` | `uuid` | FK → `questionnaire_responses.id`, NOT NULL | Réponses source |
| `status` | `text` | NOT NULL, CHECK IN ('active', 'archived') | Statut du plan |
| `duration_weeks` | `integer` | NOT NULL, CHECK > 0 | Durée en semaines |
| `ai_duration_rationale` | `text` | NULL | Justification IA si durée choisie par IA |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | Date de génération |

**RLS**: `user_id = auth.uid()` sur SELECT, INSERT, UPDATE.

**Contrainte applicative** : avant INSERT d'un nouveau plan `active`, UPDATE tous les plans `active` existants de l'utilisateur vers `archived`.

---

### Table: `training_weeks`

| Colonne | Type | Contraintes | Description |
|---------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Identifiant unique |
| `plan_id` | `uuid` | FK → `training_plans.id`, NOT NULL, ON DELETE CASCADE | Plan parent |
| `week_number` | `integer` | NOT NULL, CHECK > 0 | Numéro de semaine (1-based) |
| `theme` | `text` | NOT NULL | Thème ou focus global de la semaine |

**RLS**: accès SELECT via jointure `plan_id → training_plans.user_id = auth.uid()`.

---

### Table: `training_sessions`

| Colonne | Type | Contraintes | Description |
|---------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Identifiant unique |
| `week_id` | `uuid` | FK → `training_weeks.id`, NOT NULL, ON DELETE CASCADE | Semaine parent |
| `session_number` | `integer` | NOT NULL, CHECK > 0 | Numéro de séance dans la semaine |
| `context` | `text` | NOT NULL, CHECK IN ('gym', 'home') | Salle ou maison |
| `exercise_type` | `text` | NOT NULL | Type d'exercice |
| `duration_minutes` | `integer` | NOT NULL, CHECK > 0 | Durée indicative en minutes |
| `objective` | `text` | NOT NULL | Objectif principal de la séance |

**RLS**: accès SELECT via jointure `week_id → training_weeks.plan_id → training_plans.user_id = auth.uid()`.

---

## Types TypeScript (`src/features/intake/types/index.ts`)

```typescript
export type BlocSystem = 'v-scale' | 'fontainebleau'
export type ExperienceRange = '< 1 an' | '1-3 ans' | '3-5 ans' | '5+ ans'
export type PlanDurationPreference = '4w' | '8w' | '12w' | 'ai-decides'
export type SessionContext = 'gym' | 'home'
export type PlanStatus = 'active' | 'archived'

export type TrainingAxis = 'résistance' | 'continuité' | 'doigts' | 'force' | 'gainage' | 'mental'
export type Discipline = 'voie' | 'bloc'
export type MainObjective =
  | 'progresser en cotation'
  | 'préparer une sortie extérieure'
  | 'gagner en endurance'
  | 'reprendre après blessure'
  | "découvrir l'entraînement structuré"
export type HomeEquipment = 'hangboard' | 'élastiques' | 'poids' | 'anneaux' | 'pan' | 'système' | 'aucun'

export interface QuestionnaireFormData {
  frequencyGym: number
  frequencyHome: number
  routeOnsight: string
  routeProject: string
  blocSystem: BlocSystem
  blocOnsight: string
  blocProject: string
  experienceRange: ExperienceRange
  disciplineRanking: Discipline[]
  mainObjective: MainObjective
  trainingAxes: TrainingAxis[]
  planDurationPreference: PlanDurationPreference
  equipmentHome: HomeEquipment[]
}

export interface DurationRecommendation {
  recommendedDurationWeeks: number
  rationale: string
}

export interface TrainingSession {
  sessionNumber: number
  context: SessionContext
  exerciseType: string
  durationMinutes: number
  objective: string
}

export interface TrainingWeek {
  weekNumber: number
  theme: string
  sessions: TrainingSession[]
}

export interface TrainingPlan {
  id: string
  status: PlanStatus
  durationWeeks: number
  aiDurationRationale?: string
  createdAt: string
  weeks: TrainingWeek[]
}

export interface GeneratePlanResult {
  planId: string
  durationWeeks: number
  weeks: TrainingWeek[]
}

export type GenerationState = 'idle' | 'recommending' | 'generating' | 'error' | 'success'
```

---

## Diagramme de relations

```
auth.users
    │
    ├──< questionnaire_responses (user_id)
    │
    └──< training_plans (user_id)
              │
              ├── questionnaire_response_id ──> questionnaire_responses
              │
              └──< training_weeks (plan_id)
                        │
                        └──< training_sessions (week_id)
```

## Transitions d'état du TrainingPlan

```
[Wizard étape 5 → bouton "Générer"]
      │
      ▼
[recommend-duration] (si plan_duration_preference = 'ai-decides')
      │
      ▼
[DurationConfirmModal — utilisateur confirme ou modifie]
      │
      ▼
[generate-plan edge function]
      │
      ▼
INSERT training_plan (status = 'active')
      │
      ├── Archive plans actifs précédents (UPDATE status = 'archived')
      │
      └── INSERT training_weeks + training_sessions
              │
              ▼
        [PlanView affiché à l'utilisateur]
```

## Flux de validation wizard (côté client)

```
Étape 1 (Disponibilité)
  → attemptStep(1) : toujours true
  → passe à l'étape 2

Étape 2 (Niveau)
  → attemptStep(2) : vérifie routeOnsight, routeProject, blocOnsight, blocProject
  → si invalide : affiche erreurs, bloque la navigation

Étape 3 (Profil)
  → attemptStep(3) : vérifie experienceRange
  → si invalide : affiche erreurs, bloque la navigation

Étape 4 (Objectifs)
  → attemptStep(4) : vérifie mainObjective, trainingAxes.length ≥ 1
  → si invalide : affiche erreurs, bloque la navigation

Étape 5 (Équipements)
  → bouton "Générer" → attempt() : validation globale
  → si invalide : affiche erreurs (cas rare, étapes 2-4 déjà validées)
  → si valide : soumet
```
