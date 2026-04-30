# Tasks: Questionnaire d'entrée — Génération de plan d'entraînement

**Input**: Design documents from `specs/001-intake-training-plan/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅
**Updated**: 2026-04-29 (révision wizard 5 étapes — section santé supprimée)

**Tests**: TDD obligatoire (Constitution — Principe III non-négociable). Les tests sont écrits en premier et doivent échouer avant toute implémentation.

**Organization**: Tâches groupées par User Story. Chaque story est indépendamment implémentable et testable.

## User Stories (spec.md)

| Story | Priorité | Description |
|-------|----------|-------------|
| US1 | P1 | Compléter le wizard 5 étapes et recevoir un plan d'entraînement |
| US2 | P1 | Naviguer librement entre les étapes du wizard (Retour, stepper) |
| US3 | P2 | Visualiser et naviguer dans le plan généré semaine par semaine |
| US4 | P3 | Modifier ses réponses et régénérer un nouveau plan |

## Format: `- [ ] [TaskID] [P?] [Story?] Description`

- **[P]**: Parallélisable (fichiers différents, pas de dépendances sur des tâches incomplètes)
- **[Story]**: User story concernée (US1, US2, US3, US4)
- **[X]** = complété, **[ ]** = à faire

---

## Phase 1: Setup (Infrastructure partagée)

**Purpose**: Structure de la feature, types partagés, données de référence

- [X] T001 Créer la structure de répertoires de la feature selon plan.md (`src/features/intake/components/sections/`, `src/features/intake/components/PlanView/`, `src/features/intake/hooks/`, `src/features/intake/services/`, `src/features/intake/types/`, `src/features/intake/data/`, `src/features/intake/__tests__/`)
- [X] T002 [P] Créer les types TypeScript partagés dans `src/features/intake/types/index.ts` (QuestionnaireFormData sans champs santé, TrainingPlan, TrainingWeek, TrainingSession, DurationRecommendation, GenerationState — cf. data-model.md)
- [X] T003 [P] Créer les listes de cotations dans `src/features/intake/data/grades.ts` (voie FR : 4–9c, V-scale : VB–V17, Fontainebleau : 3–9A — cf. research.md R-004)
- [X] T004 [P] Vérifier que `src/features/intake/__tests__/` est couvert par la config Vitest existante du projet

---

## Phase 2: Fondations (Prérequis bloquants)

**Purpose**: Base de données et squelettes des edge functions — DOIT être complète avant les User Stories

**⚠️ CRITIQUE**: Aucun travail sur les User Stories ne peut commencer avant la fin de cette phase

- [X] T005 Écrire et appliquer la migration Supabase pour la table `questionnaire_responses` sans colonnes santé (colonnes : id, user_id, created_at, frequency_gym, frequency_home, route_onsight, route_project, bloc_system, bloc_onsight, bloc_project, experience_range, discipline_ranking, main_objective, training_axes, plan_duration_preference, equipment_home — cf. data-model.md)
- [X] T006 [P] Écrire et appliquer la migration Supabase pour la table `training_plans` (colonnes, contraintes, index sur `user_id` et `status`)
- [X] T007 [P] Écrire et appliquer les migrations Supabase pour les tables `training_weeks` et `training_sessions` avec ON DELETE CASCADE
- [X] T008 Appliquer les politiques RLS sur les 4 tables (`auth.uid() = user_id` sur SELECT/INSERT/UPDATE — cf. research.md R-005 ; pour `training_weeks` et `training_sessions`, RLS via jointure)
- [X] T009 [P] Créer `src/features/intake/services/trainingPlanService.ts` avec les fonctions typées : `recommendDuration`, `generatePlan`, `getActivePlan`, `getLastQuestionnaireResponse`
- [X] T010 [P] Créer le squelette de `supabase/functions/recommend-duration/index.ts` avec gestion de l'authentification JWT et retour d'erreur 501 (not implemented)
- [X] T011 [P] Créer le squelette de `supabase/functions/generate-plan/index.ts` avec gestion de l'authentification JWT, validation des champs obligatoires, et retour d'erreur 501 (not implemented)

**Checkpoint**: Base de données migrée, RLS active, squelettes edge functions déployables localement

---

## Phase 3: User Story 1 — Remplir le wizard et recevoir un plan (Priority: P1) 🎯 MVP

**Goal**: L'utilisateur progresse à travers les 5 étapes, valide les champs obligatoires à chaque étape, confirme la durée (si IA choisit), et reçoit un plan d'entraînement persisté en base.

**Independent Test**: Remplir toutes les étapes avec des données réalistes → vérifier que le plan affiché contient `frequency_gym + frequency_home` séances par semaine sur la durée choisie.

### Tests US1 — Écrire en premier, vérifier qu'ils échouent (RED) ⚠️

- [X] T012 [P] [US1] Test: `IntakeQuestionnaire` rend l'étape 1 (Disponibilité) initialement dans `src/features/intake/__tests__/IntakeQuestionnaire.test.tsx`
- [X] T013 [P] [US1] Test: le stepper affiche "Étape 1 / 5" sur le premier rendu dans `src/features/intake/__tests__/IntakeQuestionnaire.test.tsx`
- [X] T014 [P] [US1] Test: `LevelSection` affiche le sélecteur de système de cotation bloc (V-scale / Fontainebleau) dans `src/features/intake/__tests__/IntakeQuestionnaire.test.tsx`
- [X] T015 [P] [US1] Test: `useTrainingPlan.generatePlan` appelle `trainingPlanService.generatePlan` et retourne le plan structuré dans `src/features/intake/__tests__/useTrainingPlan.test.ts`
- [X] T016 [P] [US1] Test: quand `planDurationPreference === 'ai-decides'`, `useTrainingPlan` appelle `recommendDuration` dans `src/features/intake/__tests__/useTrainingPlan.test.ts`
- [X] T017 [P] [US1] Test: `DurationConfirmModal` s'affiche avec la durée recommandée et la justification dans `src/features/intake/__tests__/DurationConfirmModal.test.tsx`
- [X] T018 [P] [US1] Test: `GenerationLoader` s'affiche pendant la génération et disparaît à la résolution dans `src/features/intake/__tests__/GenerationLoader.test.tsx`
- [X] T019 [P] [US1] Test: message d'erreur avec bouton "Réessayer" s'affiche quand `generatePlan` rejette dans `src/features/intake/__tests__/IntakeQuestionnaire.test.tsx`
- [X] T020 [P] [US1] Test: `trainingPlanService.generatePlan` envoie les champs du questionnaire dans le payload (sans champs santé) dans `src/features/intake/__tests__/trainingPlanService.test.ts`
- [ ] T021 [P] [US1] Test: contrat `recommend-duration` — retourne `{ recommended_duration_weeks, rationale }` pour un questionnaire valide dans `supabase/functions/recommend-duration/index.test.ts` (tests Deno — `deno test --allow-env`) ← débloqué Supabase cloud configuré
- [ ] T022 [P] [US1] Test: contrat `generate-plan` — retourne un plan avec `weeks.length === duration_weeks` et le bon nombre de séances salle/maison par semaine dans `supabase/functions/generate-plan/index.test.ts` (tests Deno — `deno test --allow-env`) ← débloqué Supabase cloud configuré

### Implémentation US1 (GREEN → REFACTOR)

- [X] T023 [P] [US1] Implémenter `AvailabilitySection` dans `src/features/intake/components/sections/AvailabilitySection.tsx` (inputs numériques `frequencyGym` et `frequencyHome`, range 0–7)
- [X] T024 [P] [US1] Implémenter `LevelSection` dans `src/features/intake/components/sections/LevelSection.tsx` (sélecteur système bloc, sélecteurs déroulants voie à vue / projet, bloc à vue / projet depuis `grades.ts`)
- [X] T025 [P] [US1] Implémenter `ProfileSection` dans `src/features/intake/components/sections/ProfileSection.tsx` (radio ancienneté, classement disciplines voie/bloc uniquement — cf. research.md R-006)
- [X] T026 [P] [US1] Implémenter `ObjectivesSection` dans `src/features/intake/components/sections/ObjectivesSection.tsx` (radio objectif principal, checkbox axes de travail ≥ 1, radio durée avec option "laisser l'IA décider")
- [X] T027 [P] [US1] Implémenter `EquipmentSection` dans `src/features/intake/components/sections/EquipmentSection.tsx` (checkbox 7 équipements : hangboard, élastiques, poids, anneaux, pan, système, aucun — cf. research.md R-007)
- [X] T028 [P] [US1] Implémenter `GenerationLoader` dans `src/features/intake/components/GenerationLoader.tsx` (indicateur animé + message d'attente)
- [X] T029 [US1] Implémenter `useQuestionnaire` dans `src/features/intake/hooks/useQuestionnaire.ts` (state complet `QuestionnaireFormData`, validation globale `attempt()`, `attemptStep(step)` par étape) — dépend T023–T027
- [X] T030 [US1] Implémenter l'edge function `recommend-duration` dans `supabase/functions/recommend-duration/index.ts` (validation JWT, validation champs, appel Claude API, retour `{ recommended_duration_weeks, rationale }` — cf. contracts/recommend-duration.md)
- [X] T031 [US1] Implémenter l'edge function `generate-plan` dans `supabase/functions/generate-plan/index.ts` (validation JWT, validation champs, archive plans actifs, appel Claude API, parse JSON, insert `training_plan` + `training_weeks` + `training_sessions` — cf. contracts/generate-plan.md)
- [X] T032 [US1] Implémenter `trainingPlanService` dans `src/features/intake/services/trainingPlanService.ts` (`recommendDuration` → edge function, `generatePlan` → edge function, timeout client 60s, propagation des erreurs typées) — dépend T030, T031
- [X] T033 [US1] Implémenter `DurationConfirmModal` dans `src/features/intake/components/DurationConfirmModal.tsx` (affiche durée recommandée + justification, bouton "Confirmer" + sélecteur pour changer, retourne `duration_weeks` choisi)
- [X] T034 [US1] Implémenter `useTrainingPlan` dans `src/features/intake/hooks/useTrainingPlan.ts` (orchestration : recommend si "ai-decides" → confirmation modale → generate → persist → retour plan) — dépend T032, T033

**Checkpoint**: US1 fonctionnelle — l'utilisateur peut remplir les 5 étapes et lancer la génération du plan

---

## Phase 4: User Story 2 — Naviguer entre les étapes du wizard (Priority: P1)

**Goal**: L'utilisateur peut revenir à l'étape précédente via « Retour », conservant ses données. Le stepper reflète l'étape courante.

**Independent Test**: Naviguer jusqu'à l'étape 3, cliquer « Retour » deux fois → vérifier que les données de chaque étape sont conservées et que le stepper met à jour.

### Tests US2 — Écrire en premier (RED) ⚠️

- [X] T035 [P] [US2] Test: la navigation vers l'étape 2 fonctionne en cliquant « Continuer » depuis l'étape 1 dans `src/features/intake/__tests__/IntakeQuestionnaire.test.tsx`
- [X] T036 [P] [US2] Test: le bouton « Retour » est visible à partir de l'étape 2 dans `src/features/intake/__tests__/IntakeQuestionnaire.test.tsx`
- [X] T037 [P] [US2] Test: les erreurs de validation s'affichent sur l'étape 2 quand les champs de grade sont vides et que l'utilisateur tente de continuer dans `src/features/intake/__tests__/IntakeQuestionnaire.test.tsx`
- [X] T038 [P] [US2] Test: `attemptStep(3)` retourne `false` si `experienceRange` est vide dans `src/features/intake/__tests__/useQuestionnaire.test.ts`
- [X] T039 [P] [US2] Test: `attemptStep(4)` retourne `false` si `mainObjective` est vide ou `trainingAxes` est vide dans `src/features/intake/__tests__/useQuestionnaire.test.ts`

### Implémentation US2 (GREEN → REFACTOR)

- [X] T040 [US2] Assembler `IntakeQuestionnaire` dans `src/features/intake/components/IntakeQuestionnaire.tsx` (wizard 5 étapes, stepper, `handleContinue` appelle `attemptStep`, `handleBack`, rendu conditionnel par étape, affichage erreur + retry) — dépend T029, T034

**Checkpoint**: US1 + US2 — wizard complet avec navigation et validation par étape

---

## Phase 5: User Story 3 — Visualiser le plan généré (Priority: P2)

**Goal**: Après génération, l'utilisateur consulte son plan semaine par semaine avec le détail de chaque séance. Lisible sur mobile ≥ 320px.

**Independent Test**: Charger `PlanView` avec un plan statique mocké → vérifier que toutes les semaines s'affichent avec leurs séances (objectif, type, durée, contexte salle/maison) sur 320px.

### Tests US3 — Écrire en premier (RED) ⚠️

- [X] T041 [P] [US3] Test: `PlanView` affiche le nombre correct de semaines avec leur thème dans `src/features/intake/__tests__/PlanView.test.tsx`
- [X] T042 [P] [US3] Test: `WeekCard` affiche toutes les séances avec contexte, type d'exercice, durée et objectif dans `src/features/intake/__tests__/PlanView.test.tsx`
- [X] T043 [P] [US3] Test: `SessionCard` distingue visuellement les séances "gym" et "home" dans `src/features/intake/__tests__/PlanView.test.tsx`
- [X] T044 [P] [US3] Test: `PlanView` est lisible à 320px de largeur (pas de débordement horizontal) dans `src/features/intake/__tests__/PlanView.test.tsx`

### Implémentation US3 (GREEN → REFACTOR)

- [X] T045 [P] [US3] Implémenter `SessionCard` dans `src/features/intake/components/PlanView/SessionCard.tsx` (badge contexte gym/home, type d'exercice, durée, objectif — Tailwind responsive)
- [X] T046 [P] [US3] Implémenter `WeekCard` dans `src/features/intake/components/PlanView/WeekCard.tsx` (numéro semaine, thème, liste des `SessionCard`)
- [ ] T047 [US3] Implémenter `PlanView` dans `src/features/intake/components/PlanView/PlanView.tsx` (liste des `WeekCard`, layout responsive mobile-first, scroll vertical, bouton "Modifier mes réponses") — dépend T045, T046 ← débloqué Supabase cloud configuré

**Checkpoint**: US1 + US2 + US3 — le plan est consultable semaine par semaine sur mobile

---

## Phase 6: User Story 4 — Modifier les réponses et régénérer (Priority: P3)

**Goal**: L'utilisateur peut relancer le wizard pré-rempli avec ses réponses précédentes, modifier ses paramètres et régénérer un plan qui remplace l'ancien.

**Independent Test**: Simuler un utilisateur avec un plan existant → cliquer « Modifier mes réponses » → vérifier que l'étape 1 du wizard est pré-remplie avec les valeurs sauvegardées.

### Tests US4 — Écrire en premier (RED) ⚠️

- [X] T048 [P] [US4] Test: `IntakeQuestionnaire` est pré-rempli quand `initialData` est fourni (chaque champ reflète la valeur initiale) dans `src/features/intake/__tests__/IntakeQuestionnaire.test.tsx`
- [X] T049 [P] [US4] Test: `trainingPlanService.generatePlan` archive le plan actif existant avant d'insérer le nouveau plan dans `src/features/intake/__tests__/trainingPlanService.test.ts`

### Implémentation US4 (GREEN → REFACTOR)

- [X] T050 [US4] Implémenter `trainingPlanService.getLastQuestionnaireResponse` dans `src/features/intake/services/trainingPlanService.ts` (fetch de la dernière `questionnaire_response` pour l'utilisateur courant depuis Supabase)
- [X] T051 [US4] Mettre à jour `useQuestionnaire` dans `src/features/intake/hooks/useQuestionnaire.ts` pour accepter `initialData?: Partial<QuestionnaireFormData>` et pré-remplir le state
- [X] T052 [US4] Connecter le bouton "Modifier mes réponses" dans `PlanView` (`src/features/intake/components/PlanView/PlanView.tsx`) — charge les réponses précédentes via `getLastQuestionnaireResponse` et navigue vers `IntakeQuestionnaire` avec `initialData` — dépend T047, T050, T051
- [X] T053 [US4] Vérifier et tester la logique d'archivage dans `supabase/functions/generate-plan/index.ts` : UPDATE `status='archived'` WHERE `user_id=... AND status='active'` avant le nouvel INSERT (cf. contracts/generate-plan.md)

**Checkpoint**: Les 4 User Stories opérationnelles

---

## Phase Finale: Polish & Transversal

**Purpose**: Qualité, accessibilité et validation end-to-end

- [ ] T054 [P] Audit WCAG AA sur tous les composants intake : labels des inputs, contrastes des couleurs ark-*, focus visible, ordre de tabulation (`src/features/intake/components/`) ← débloqué Supabase cloud configuré
- [X] T055 [P] Ajouter un `ErrorBoundary` autour de `IntakeQuestionnaire` et `PlanView` pour capturer les erreurs de rendu inattendues (créer `src/features/intake/components/IntakeErrorBoundary.tsx`)
- [X] T057 [P] Bug UX mobile — bouton CTA (Continuer/Générer) rendu en bas du flux de contenu, invisible sur certains viewports mobiles : déplacer vers une barre fixe `position: fixed; bottom: 0` avec safe-area-inset-bottom, et ajouter `padding-bottom` au contenu pour éviter le chevauchement (`src/features/intake/components/IntakeQuestionnaire.tsx`)
- [X] T058 [BUG] `questionnaire_responses` non persistées quand `generate-plan` échoue — INSERT se trouvait après `anthropic.messages.create()` dans le bloc try, donc une erreur AI (ex. 401 clé absente) empêchait la sauvegarde. Corrigé : INSERT déplacé avant l'appel Anthropic dans `supabase/functions/generate-plan/index.ts`, erreur DB retourne 500 immédiatement (2026-04-30)
- [ ] T056 Validation end-to-end du `quickstart.md` : lancer le projet localement avec Supabase local (`supabase start`), remplir le wizard complet avec des données réelles, vérifier le plan généré en base

---

## Dependencies & Execution Order

### Dépendances entre phases

- **Phase 1 (Setup)**: Aucune dépendance — démarrage immédiat
- **Phase 2 (Fondations)**: Dépend de Phase 1 — **BLOQUE toutes les User Stories**
- **Phase 3 (US1)**: Dépend de Phase 2 — tests d'abord (T021–T022), puis implémentation edge functions (T030–T031)
- **Phase 4 (US2)**: Peut commencer en parallèle avec Phase 3 (tests T038–T039 indépendants)
- **Phase 5 (US3)**: Peut commencer en parallèle dès Phase 2 terminée (testable avec plan mocké)
- **Phase 6 (US4)**: Nécessite US1 fonctionnel (plan à archiver) et US3 (PlanView pour bouton "Modifier")
- **Phase Finale**: Toutes les User Stories souhaitées terminées

### Dépendances inter-stories

```
US1 (P1) — fondation MVP
US2 (P1) — stepper + navigation Retour (déjà intégré dans IntakeQuestionnaire)
US3 (P2) — PlanView (indépendant techniquement, intègre le résultat de US1)
US4 (P3) — nécessite US1 (plan à archiver) et US3 (bouton "Modifier")
```

### Dépendances critiques dans US1

```
T021–T022 (tests edge functions) → doivent ÉCHOUER avant T030–T031
      ↓
T030 (recommend-duration edge function)
T031 (generate-plan edge function)    } en parallèle
      ↓
T032 (trainingPlanService) → dépend T030 + T031 déployés localement
```

---

## État d'avancement

### Complété

| Phase | Complété | Total |
|-------|----------|-------|
| Phase 1 (Setup) | 4 / 4 | ✅ |
| Phase 2 (Fondations) | 7 / 7 | ✅ |
| Phase 3 (US1) | 10 / 12 | ⚠️ T021, T022 en cours |
| Phase 4 (US2) | 5 / 5 | ✅ |
| Phase 5 (US3) | 6 / 7 | ⚠️ T047 en cours |
| Phase 6 (US4) | 4 / 4 | ✅ |
| Phase Finale | 3 / 5 | ⚠️ T054 en cours, T056 à faire |

**38 / 38 tests Vitest passent** (2026-04-29)

### Restant à faire

1. **T021** — Tests Deno `recommend-duration` contre Supabase cloud (débloqué 2026-04-30)
2. **T022** — Tests Deno `generate-plan` contre Supabase cloud (débloqué 2026-04-30)
3. **T047** — Vérification `PlanView` avec données réelles depuis Supabase cloud (débloqué 2026-04-30)
4. **T054** — Audit WCAG AA complet sur les composants intake (débloqué 2026-04-30)
5. **T056** — Validation end-to-end manuelle (`supabase start` + remplir le wizard avec données réelles)

---

## Parallel Execution Examples

### Phase 2 — DB migrations (toutes en parallèle)

```bash
T005: migration questionnaire_responses (sans colonnes santé)
T006: migration training_plans
T007: migration training_weeks + training_sessions
T008: politiques RLS sur les 4 tables
T010: squelette recommend-duration
T011: squelette generate-plan
```

### Phase 3 US1 — Edge functions (en parallèle après migrations)

```bash
T021: test recommend-duration (RED)
T022: test generate-plan (RED)
      ↓
T030: implémenter recommend-duration
T031: implémenter generate-plan
```

---

## Implementation Strategy

### MVP First (US1 + US2 uniquement)

1. Compléter Phase 2 : migrations DB + RLS (T005–T008) ← **CRITIQUE**
2. Déployer squelettes edge functions localement (T010–T011)
3. Écrire tests d'intégration edge functions (T021–T022) → vérifier qu'ils échouent
4. Implémenter edge functions avec Anthropic SDK (T030–T031)
5. **STOP & VALIDER** : tester US1 + US2 de bout en bout avec Supabase local
6. Demo / déploiement possible

### Livraison incrémentale

1. Fondations DB → migrations + RLS prêts
2. US1 + US2 (edge functions) → **MVP déployable**
3. US3 → plan consultable sur mobile (déjà implémenté en frontend)
4. US4 → plan modifiable (déjà implémenté en frontend)
5. Polish → production-ready (WCAG, ErrorBoundary, E2E)

---

## Notes

- **[P]** = fichiers différents, pas de dépendances sur tâches incomplètes — exécution parallèle possible
- **TDD non-négociable** : chaque bloc de tests DOIT être écrit et DOIT échouer avant l'implémentation correspondante
- **38 / 38 tests Vitest passent** (2026-04-29)
- Les tests Deno des edge functions (T021, T022) s'exécutent avec `deno test --allow-env supabase/functions/*/index.test.ts` — exclus de Vitest via `vite.config.ts`
- Les edge functions sont testées avec le Supabase local (`supabase start` + `supabase functions serve`)
- S'arrêter à chaque **Checkpoint** pour valider la story indépendamment avant de continuer
