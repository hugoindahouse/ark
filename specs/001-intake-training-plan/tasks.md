# Tasks: Questionnaire d'entrée — Génération de plan d'entraînement

**Input**: Design documents from `specs/001-intake-training-plan/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅

**Tests**: TDD obligatoire (Constitution — Principe III non-négociable). Les tests sont écrits en premier et doivent échouer avant toute implémentation.

**Organization**: Tâches groupées par User Story. Chaque story est indépendamment implémentable et testable.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Parallélisable (fichiers différents, pas de dépendances sur des tâches incomplètes)
- **[Story]**: User story concernée (US1, US2, US3)

---

## Phase 1: Setup (Infrastructure partagée)

**Purpose**: Initialisation de la structure feature et des données de référence

- [X] T001 Créer la structure de répertoires de la feature selon plan.md (`src/features/intake/components/sections/`, `src/features/intake/components/PlanView/`, `src/features/intake/hooks/`, `src/features/intake/services/`, `src/features/intake/types/`, `src/features/intake/data/`, `src/features/intake/__tests__/`)
- [X] T002 [P] Créer les types TypeScript partagés dans `src/features/intake/types/index.ts` (QuestionnaireFormData, TrainingPlan, TrainingWeek, TrainingSession, DurationRecommendation, et tous les types union — cf. data-model.md)
- [X] T003 [P] Créer les listes de cotations dans `src/features/intake/data/grades.ts` (voie FR : 4–9c, V-scale : VB–V17, Fontainebleau : 3–9A — cf. research.md R-004)
- [X] T004 [P] Configurer Vitest pour la feature : vérifier que `src/features/intake/__tests__/` est couvert par la config Vitest existante du projet

---

## Phase 2: Fondations (Prérequis bloquants)

**Purpose**: Base de données et squelettes des edge functions — DOIT être complète avant toute User Story

**⚠️ CRITIQUE**: Aucun travail sur les User Stories ne peut commencer avant la fin de cette phase

- [X] T005 Écrire et appliquer la migration Supabase pour la table `questionnaire_responses` avec toutes ses colonnes, contraintes CHECK et index (cf. data-model.md)
- [X] T006 [P] Écrire et appliquer la migration Supabase pour la table `training_plans` (colonnes, contraintes, index sur `user_id` et `status`)
- [X] T007 [P] Écrire et appliquer les migrations Supabase pour les tables `training_weeks` et `training_sessions` avec ON DELETE CASCADE
- [X] T008 Appliquer les politiques RLS sur les 4 tables (`auth.uid() = user_id` sur SELECT/INSERT/UPDATE — cf. research.md R-005)
- [X] T009 [P] Créer le squelette de `src/features/intake/services/trainingPlanService.ts` avec les signatures de fonctions typées : `recommendDuration`, `generatePlan`, `getActivePlan`, `getLastQuestionnaireResponse` (corps vides retournant des erreurs)
- [X] T010 [P] Créer le squelette de l'edge function `supabase/functions/recommend-duration/index.ts` avec gestion de l'authentification JWT et retour d'erreur 501 (not implemented)
- [X] T011 [P] Créer le squelette de l'edge function `supabase/functions/generate-plan/index.ts` avec gestion de l'authentification JWT, validation `health_consent`, et retour d'erreur 501 (not implemented)

**Checkpoint**: Base de données migrée, RLS active, squelettes edge functions déployables localement

---

## Phase 3: User Story 1 — Remplir le questionnaire et recevoir un plan (Priority: P1) 🎯 MVP

**Goal**: L'utilisateur remplit les 11 champs obligatoires, donne son consentement RGPD, choisit ou confirme la durée du plan, et reçoit un plan d'entraînement structuré persisté en base.

**Independent Test**: Remplir le questionnaire complet avec des données de test réalistes → vérifier que le plan affiché contient `frequency_gym + frequency_home` séances par semaine sur la durée choisie.

### Tests US1 — Écrire en premier, vérifier qu'ils échouent (RED) ⚠️

> **TDD — Constitution Principe III**: Écrire TOUS ces tests avant toute implémentation. Chaque test DOIT échouer avant que le code correspondant soit écrit.

- [X] T012 [P] [US1] Test: `IntakeQuestionnaire` rend les 6 sections avec tous les champs obligatoires et le checkbox de consentement dans `src/features/intake/__tests__/IntakeQuestionnaire.test.tsx`
- [X] T013 [P] [US1] Test: la soumission est bloquée et les champs manquants sont mis en évidence quand des champs obligatoires sont vides dans `src/features/intake/__tests__/IntakeQuestionnaire.test.tsx`
- [X] T014 [P] [US1] Test: la soumission est bloquée quand `healthConsent` est `false` dans `src/features/intake/__tests__/IntakeQuestionnaire.test.tsx`
- [X] T015 [P] [US1] Test: `LevelSection` affiche un second sélecteur de système (V-scale / Font) avant les sélecteurs de grade bloc dans `src/features/intake/__tests__/IntakeQuestionnaire.test.tsx`
- [X] T016 [P] [US1] Test: `useTrainingPlan.generatePlan` appelle `trainingPlanService.generatePlan` et retourne le plan structuré dans `src/features/intake/__tests__/useTrainingPlan.test.ts`
- [X] T017 [P] [US1] Test: quand `planDurationPreference === 'ai-decides'`, `DurationConfirmModal` s'affiche avec la durée recommandée et la justification dans `src/features/intake/__tests__/DurationConfirmModal.test.tsx`
- [X] T018 [P] [US1] Test: `GenerationLoader` s'affiche pendant la génération et disparaît à la résolution dans `src/features/intake/__tests__/GenerationLoader.test.tsx`
- [X] T019 [P] [US1] Test: message d'erreur avec bouton "Réessayer" s'affiche quand `trainingPlanService.generatePlan` rejette dans `src/features/intake/__tests__/IntakeQuestionnaire.test.tsx`
- [X] T020 [P] [US1] Test: `trainingPlanService.generatePlan` envoie `health_consent: true` dans le payload et rejette si `false` dans `src/features/intake/__tests__/trainingPlanService.test.ts`
- [ ] T021 [P] [US1] Test: contrat `recommend-duration` — retourne `{ recommended_duration_weeks, rationale }` pour un questionnaire valide (test d'intégration edge function en local Supabase dans `supabase/functions/recommend-duration/index.test.ts`)
- [ ] T022 [P] [US1] Test: contrat `generate-plan` — retourne un plan avec `weeks.length === duration_weeks` et le bon nombre de séances salle/maison par semaine (test d'intégration edge function dans `supabase/functions/generate-plan/index.test.ts`)

### Implémentation US1 (GREEN → REFACTOR)

- [X] T023 [P] [US1] Implémenter `HealthConsentBanner` dans `src/features/intake/components/HealthConsentBanner.tsx` (texte RGPD + checkbox contrôlé)
- [X] T024 [P] [US1] Implémenter `AvailabilitySection` dans `src/features/intake/components/sections/AvailabilitySection.tsx` (inputs numériques `frequencyGym` et `frequencyHome`, range 0–7)
- [X] T025 [P] [US1] Implémenter `LevelSection` dans `src/features/intake/components/sections/LevelSection.tsx` (sélecteur système bloc, sélecteurs déroulants voie à vue / projet, bloc à vue / projet depuis `grades.ts`)
- [X] T026 [P] [US1] Implémenter `ProfileSection` dans `src/features/intake/components/sections/ProfileSection.tsx` (radio ancienneté, drag-or-select discipline ranking)
- [X] T027 [P] [US1] Implémenter `ObjectivesSection` dans `src/features/intake/components/sections/ObjectivesSection.tsx` (radio objectif principal, checkbox axes de travail ≥ 1, radio durée avec option "laisser l'IA décider")
- [X] T028 [P] [US1] Implémenter `HealthSection` dans `src/features/intake/components/sections/HealthSection.tsx` (checkbox blessures + option "aucune" + champ libre, logique mutuellement exclusive "aucune")
- [X] T029 [P] [US1] Implémenter `EquipmentSection` dans `src/features/intake/components/sections/EquipmentSection.tsx` (checkbox équipements + option "aucun")
- [X] T030 [P] [US1] Implémenter `GenerationLoader` dans `src/features/intake/components/GenerationLoader.tsx` (indicateur animé + message d'attente)
- [X] T031 [US1] Implémenter `useQuestionnaire` dans `src/features/intake/hooks/useQuestionnaire.ts` (state complet `QuestionnaireFormData`, validation de tous les champs obligatoires, gestion `healthConsent`) — dépend T023–T029
- [X] T032 [US1] Implémenter l'edge function `recommend-duration` dans `supabase/functions/recommend-duration/index.ts` (validation JWT, appel Claude API, retour `{ recommended_duration_weeks, rationale }` — cf. contracts/recommend-duration.md)
- [X] T033 [US1] Implémenter l'edge function `generate-plan` dans `supabase/functions/generate-plan/index.ts` (validation JWT + `health_consent`, archive plans actifs, appel Claude API, parse JSON, insert `training_plan` + `training_weeks` + `training_sessions` — cf. contracts/generate-plan.md)
- [X] T034 [US1] Implémenter `trainingPlanService` dans `src/features/intake/services/trainingPlanService.ts` (`recommendDuration` → edge function, `generatePlan` → edge function, timeout client 60s, propagation des erreurs typées) — dépend T032, T033
- [X] T035 [US1] Implémenter `DurationConfirmModal` dans `src/features/intake/components/DurationConfirmModal.tsx` (affiche durée recommandée + justification, bouton "Confirmer" + sélecteur pour changer, retourne `duration_weeks` choisi)
- [X] T036 [US1] Implémenter `useTrainingPlan` dans `src/features/intake/hooks/useTrainingPlan.ts` (orchestration : recommend si "ai-decides" → confirmation modale → generate → persist → retour plan) — dépend T034, T035
- [X] T037 [US1] Assembler `IntakeQuestionnaire` dans `src/features/intake/components/IntakeQuestionnaire.tsx` (compose toutes les sections, `useQuestionnaire`, `HealthConsentBanner`, `useTrainingPlan`, `DurationConfirmModal`, `GenerationLoader`, affichage erreur + retry) — dépend T023–T036

**Checkpoint**: User Story 1 entièrement fonctionnelle et testable — l'utilisateur peut remplir le questionnaire et recevoir un plan

---

## Phase 4: User Story 2 — Visualiser et naviguer dans le plan (Priority: P2)

**Goal**: Après génération, l'utilisateur consulte son plan semaine par semaine avec le détail de chaque séance. L'interface est utilisable sur mobile (≥ 320px).

**Independent Test**: Charger `PlanView` avec un plan statique mockée → vérifier que toutes les semaines s'affichent avec leurs séances, contexte (salle/maison), type, durée et objectif.

### Tests US2 — Écrire en premier (RED) ⚠️

- [X] T038 [P] [US2] Test: `PlanView` affiche le nombre correct de semaines avec leur thème dans `src/features/intake/__tests__/PlanView.test.tsx`
- [X] T039 [P] [US2] Test: `WeekCard` affiche toutes les séances avec contexte, type d'exercice, durée et objectif dans `src/features/intake/__tests__/PlanView.test.tsx`
- [X] T040 [P] [US2] Test: `SessionCard` distingue visuellement les séances "gym" et "home" dans `src/features/intake/__tests__/PlanView.test.tsx`
- [X] T041 [P] [US2] Test: `PlanView` est lisible à 320px de largeur (pas de débordement horizontal) dans `src/features/intake/__tests__/PlanView.test.tsx`

### Implémentation US2 (GREEN → REFACTOR)

- [X] T042 [P] [US2] Implémenter `SessionCard` dans `src/features/intake/components/PlanView/SessionCard.tsx` (badge contexte gym/home, type d'exercice, durée, objectif — Tailwind responsive)
- [X] T043 [P] [US2] Implémenter `WeekCard` dans `src/features/intake/components/PlanView/WeekCard.tsx` (numéro semaine, thème, liste des `SessionCard`)
- [X] T044 [US2] Implémenter `PlanView` dans `src/features/intake/components/PlanView/PlanView.tsx` (liste des `WeekCard`, layout responsive mobile-first, scroll vertical) — dépend T042, T043
- [X] T045 [US2] Connecter `PlanView` à `useTrainingPlan.getActivePlan` pour charger le plan depuis Supabase par `plan_id` et l'afficher après génération (US1) ou au retour sur la page — dépend T036, T044

**Checkpoint**: User Stories 1 et 2 opérationnelles — l'utilisateur peut remplir le questionnaire, recevoir un plan et le consulter sur mobile

---

## Phase 5: User Story 3 — Modifier les réponses et régénérer (Priority: P3)

**Goal**: L'utilisateur peut revenir sur le questionnaire pré-rempli avec ses réponses précédentes, les modifier et régénérer un plan qui remplace l'ancien.

**Independent Test**: Simuler un utilisateur avec un plan existant → cliquer "Modifier mes réponses" → vérifier que le questionnaire est pré-rempli avec les valeurs sauvegardées.

### Tests US3 — Écrire en premier (RED) ⚠️

- [X] T046 [P] [US3] Test: `IntakeQuestionnaire` est pré-rempli quand `initialData` est fourni (chaque champ reflète la valeur initiale) dans `src/features/intake/__tests__/IntakeQuestionnaire.test.tsx`
- [ ] T047 [P] [US3] Test: `trainingPlanService.generatePlan` archive le plan actif existant avant d'insérer le nouveau plan dans `src/features/intake/__tests__/trainingPlanService.test.ts`

### Implémentation US3 (GREEN → REFACTOR)

- [X] T048 [US3] Implémenter `trainingPlanService.getLastQuestionnaireResponse` dans `src/features/intake/services/trainingPlanService.ts` (fetch de la dernière `questionnaire_response` pour l'utilisateur courant depuis Supabase)
- [X] T049 [US3] Mettre à jour `useQuestionnaire` dans `src/features/intake/hooks/useQuestionnaire.ts` pour accepter `initialData?: Partial<QuestionnaireFormData>` et pré-remplir le state
- [X] T050 [US3] Ajouter le bouton "Modifier mes réponses" dans `PlanView` (`src/features/intake/components/PlanView/PlanView.tsx`) qui charge les réponses précédentes via `getLastQuestionnaireResponse` et navigue vers `IntakeQuestionnaire` avec `initialData` — dépend T044, T048, T049
- [X] T051 [US3] Vérifier et tester manuellement la logique d'archivage dans `supabase/functions/generate-plan/index.ts` : le plan précédent passe en `archived` avant le nouvel INSERT (couvert par le contrat generate-plan.md)

**Checkpoint**: Les 3 User Stories sont opérationnelles et indépendamment testables

---

## Phase Finale: Polish & Transversal

**Purpose**: Qualité, accessibilité et validation end-to-end

- [X] T052 [P] Audit WCAG AA sur tous les composants intake : vérifier labels, contrastes, focus visible, order de tabulation (`src/features/intake/components/`)
- [X] T053 [P] Ajouter un `ErrorBoundary` autour de `IntakeQuestionnaire` et `PlanView` pour capturer les erreurs de rendu inattendues (créer `src/features/intake/components/IntakeErrorBoundary.tsx`)
- [ ] T054 Validation end-to-end du `quickstart.md` : lancer le projet localement, remplir le questionnaire complet avec des données réelles, vérifier le plan généré en base Supabase

---

## Dependencies & Execution Order

### Dépendances entre phases

- **Phase 1 (Setup)**: Aucune dépendance — démarrage immédiat
- **Phase 2 (Fondations)**: Dépend de Phase 1 — **BLOQUE toutes les User Stories**
- **Phase 3 (US1)**: Dépend de Phase 2 — Tests d'abord (T012–T022), puis implémentation
- **Phase 4 (US2)**: Dépend de Phase 2 — Peut commencer en parallèle avec US1 après Phase 2
- **Phase 5 (US3)**: Dépend de Phase 2 — Dépend fonctionnellement de US1 (plan existant requis)
- **Phase Finale (Polish)**: Dépend de toutes les User Stories souhaitées

### Dépendances entre User Stories

- **US1 (P1)**: Aucune dépendance inter-story — fondation du MVP
- **US2 (P2)**: Indépendante techniquement (testable avec plan mocké), intègre le résultat de US1
- **US3 (P3)**: Nécessite US1 (plan à archiver) et US2 (PlanView pour bouton "Modifier")

### Au sein de US1

```
T012–T022 (tests) → tous en parallel → tous doivent ÉCHOUER
       ↓
T023–T030 (composants atomiques) → en parallel
       ↓
T031 (useQuestionnaire) → dépend T023–T029
T032 (edge function recommend-duration) → parallel aux composants
T033 (edge function generate-plan) → parallel aux composants
       ↓
T034 (trainingPlanService) → dépend T032, T033
T035 (DurationConfirmModal) → dépend T031
       ↓
T036 (useTrainingPlan) → dépend T034, T035
       ↓
T037 (IntakeQuestionnaire assemblage) → dépend tout
```

---

## Parallel Example: User Story 1

```bash
# Écrire tous les tests US1 en parallel (tous doivent échouer) :
T012: IntakeQuestionnaire renders 11 fields
T013: submission blocked on missing fields
T014: submission blocked on no consent
T015: LevelSection bloc system selector
T016: useTrainingPlan calls service
T017: DurationConfirmModal appears for ai-decides
T018: GenerationLoader shows/hides
T019: error message + retry on failure
T020: health_consent in payload
T021: recommend-duration contract
T022: generate-plan contract

# Implémenter les composants atomiques en parallel :
T023: HealthConsentBanner
T024: AvailabilitySection
T025: LevelSection
T026: ProfileSection
T027: ObjectivesSection
T028: HealthSection
T029: EquipmentSection
T030: GenerationLoader
T032: recommend-duration edge function
T033: generate-plan edge function
```

## Parallel Example: User Story 2

```bash
# Tests et composants en parallel :
T038–T041: tous les tests PlanView en parallel
T042: SessionCard
T043: WeekCard
```

---

## Implementation Strategy

### MVP First (User Story 1 uniquement)

1. Compléter Phase 1: Setup (T001–T004)
2. Compléter Phase 2: Fondations (T005–T011) ← CRITIQUE
3. Écrire tests US1 (T012–T022) → vérifier qu'ils échouent
4. Implémenter US1 (T023–T037) → faire passer les tests
5. **STOP & VALIDER**: Tester US1 de bout en bout
6. Demo/déploiement possible

### Livraison incrémentale

1. Setup + Fondations → base prête
2. US1 → test indépendant → **MVP déployable**
3. US2 → test indépendant → plan consultable sur mobile
4. US3 → test indépendant → plan modifiable
5. Polish → production-ready

---

## Notes

- **[P]** = fichiers différents, pas de dépendances sur tâches incomplètes
- **TDD non-négociable** : chaque bloc de tests DOIT être écrit et DOIT échouer avant l'implémentation correspondante
- Commiter après chaque tâche ou groupe logique
- S'arrêter à chaque **Checkpoint** pour valider la story indépendamment
- Les edge functions sont testées avec le Supabase local (`supabase start` + `supabase functions serve`)
