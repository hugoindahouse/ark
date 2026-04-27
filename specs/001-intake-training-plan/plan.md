# Implementation Plan: Questionnaire d'entrée — Génération de plan d'entraînement

**Branch**: `001-intake-training-plan` | **Date**: 2026-04-27 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `specs/001-intake-training-plan/spec.md`

## Summary

L'utilisateur remplit un questionnaire en 11 champs (disponibilité, niveau, profil, objectifs, santé, équipements) puis reçoit un plan d'entraînement personnalisé généré par l'IA Claude via une Supabase edge function. La feature inclut une étape intermédiaire de confirmation de durée lorsque l'utilisateur choisit "laisser l'IA décider", un consentement explicite RGPD avant soumission des données de santé, et un affichage du plan semaine par semaine persisté en base.

## Technical Context

**Language/Version**: TypeScript (React 18 frontend, Deno edge functions)
**Primary Dependencies**: React + Vite + Tailwind CSS (frontend), Supabase JS client v2, Anthropic SDK (edge function), Vitest + React Testing Library
**Storage**: Supabase PostgreSQL avec Row Level Security
**Testing**: Vitest + React Testing Library (TDD obligatoire — voir Constitution)
**Target Platform**: Web app responsive (mobile-first, ≥ 320px), déployée sur Vercel
**Project Type**: Web application (SPA React + Supabase edge functions serverless)
**Performance Goals**: Affichage du plan < 30s (nominal), timeout erreur à 60s (SC-002, SC-006)
**Constraints**: Mobile-first ≥ 320px, WCAG AA, RGPD (données de santé — consentement explicite), pas de mode offline pour cette feature
**Scale/Scope**: MVP — utilisateurs individuels, un plan actif par utilisateur

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Statut | Justification |
|----------|--------|---------------|
| I. Component-First | ✅ PASS | La feature est un composant autonome (`intake/`) testable et déployable indépendamment. Aucune dépendance implicite avec les autres features. |
| II. AI-Augmented, Human-Controlled | ✅ PASS | L'IA génère le plan mais l'utilisateur confirme ou modifie la durée (étape FR-010b). Le plan est explicable (thème + objectif par séance). |
| III. Test-First (NON-NÉGOCIABLE) | ✅ PASS | Les tasks imposent l'ordre Red-Green-Refactor. Aucune implémentation sans test préalable. |
| IV. Mobile-Friendly Web | ✅ PASS | Breakpoints Tailwind, contrainte ≥ 320px sur tous les composants. |
| V. Simplicité & YAGNI | ✅ PASS | Pas d'historique multi-plans, pas d'édition manuelle, pas de mode offline — hors-scope explicitement justifié dans la spec. |

**Violations**: Aucune.

## Project Structure

### Documentation (this feature)

```text
specs/001-intake-training-plan/
├── plan.md              # Ce fichier
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/           # Phase 1
│   ├── recommend-duration.md
│   └── generate-plan.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
src/
└── features/
    └── intake/
        ├── components/
        │   ├── IntakeQuestionnaire.tsx       # Formulaire principal (multi-section)
        │   ├── sections/
        │   │   ├── AvailabilitySection.tsx
        │   │   ├── LevelSection.tsx
        │   │   ├── ProfileSection.tsx
        │   │   ├── ObjectivesSection.tsx
        │   │   ├── HealthSection.tsx
        │   │   └── EquipmentSection.tsx
        │   ├── DurationConfirmModal.tsx      # Étape intermédiaire FR-010b
        │   ├── HealthConsentBanner.tsx       # Consentement RGPD FR-011b
        │   ├── PlanView/
        │   │   ├── PlanView.tsx              # Vue d'ensemble du plan
        │   │   ├── WeekCard.tsx              # Carte semaine avec thème
        │   │   └── SessionCard.tsx           # Détail d'une séance
        │   └── GenerationLoader.tsx          # Indicateur de progression FR-013
        ├── hooks/
        │   ├── useQuestionnaire.ts           # State + validation du formulaire
        │   └── useTrainingPlan.ts            # Génération + persistance du plan
        ├── services/
        │   └── trainingPlanService.ts        # Appels edge functions + Supabase
        ├── types/
        │   └── index.ts                      # Types TypeScript partagés
        └── data/
            └── grades.ts                     # Listes de cotations (voie FR, V-scale, Font)

supabase/
└── functions/
    ├── recommend-duration/
    │   └── index.ts                          # Edge function : recommandation durée IA
    └── generate-plan/
        └── index.ts                          # Edge function : génération plan complet IA

src/features/intake/
└── __tests__/
    ├── IntakeQuestionnaire.test.tsx
    ├── DurationConfirmModal.test.tsx
    ├── PlanView.test.tsx
    └── trainingPlanService.test.ts
```

**Structure Decision**: Feature module isolé sous `src/features/intake/` (Component-First). Deux edge functions séparées (recommend-duration + generate-plan) pour respecter la séparation des responsabilités et permettre le test indépendant de l'étape de confirmation de durée.

## Complexity Tracking

Aucune violation de la constitution — section non requise.
