# Quickstart: Questionnaire d'entrée — Génération de plan d'entraînement

**Branch**: `001-intake-training-plan`

## Prérequis

- Node.js ≥ 18 + pnpm
- Supabase CLI (`brew install supabase/tap/supabase`)
- Compte Anthropic avec clé API

## Lancer le projet en développement

```bash
# Installer les dépendances
pnpm install

# Démarrer Supabase local
supabase start

# Appliquer les migrations
supabase db push

# Variables d'environnement (créer .env.local)
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=<anon key affiché par supabase start>

# Variables pour les edge functions (supabase/functions/.env)
ANTHROPIC_API_KEY=<votre clé Anthropic>

# Démarrer les edge functions en local
supabase functions serve

# Lancer le frontend
pnpm dev
```

## Lancer les tests (TDD — obligatoire)

```bash
# Lancer tous les tests
pnpm test

# Mode watch (développement)
pnpm test --watch

# Couverture
pnpm test --coverage
```

## Points d'entrée de la feature

- Page questionnaire : `/intake` (ou route configurée dans le router)
- Composant racine : `src/features/intake/components/IntakeQuestionnaire.tsx`
- Edge function durée : `supabase/functions/recommend-duration/`
- Edge function plan : `supabase/functions/generate-plan/`

## Flux de développement (TDD)

1. Écrire le test (red)
2. Faire passer le test avec le minimum de code (green)
3. Refactoriser si nécessaire (refactor)
4. Commiter

## Déploiement

```bash
# Déployer les edge functions
supabase functions deploy recommend-duration
supabase functions deploy generate-plan

# Le frontend est déployé automatiquement via Vercel (push sur main)
```
