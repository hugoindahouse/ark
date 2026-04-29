# Research: Questionnaire d'entrée — Génération de plan d'entraînement

**Date**: 2026-04-27 (mise à jour 2026-04-29) | **Branch**: `001-intake-training-plan`

## R-001 — Streaming vs réponse complète pour la génération IA

**Decision**: Réponse complète (non-streaming), avec indicateur de progression animé.

**Rationale**: Le plan généré est un objet JSON structuré (semaines → séances). Afficher un plan partiel en cours de streaming nécessiterait de parser du JSON incomplet, avec risque d'état incohérent. L'indicateur de progression couvre le besoin UX. Le timeout à 60s est acceptable pour une génération one-shot. Si la latence devient un problème post-MVP, le streaming pourra être ajouté sans changer le contrat.

**Alternatives considérées**:
- Streaming SSE : meilleure perception de performance, mais parsing JSON partiel complexe et risque d'erreurs d'hydratation React. Rejeté pour le MVP.
- Polling (génération asynchrone) : inutilement complexe pour une requête < 60s. Rejeté.

---

## R-002 — Stratégie de validation dans le wizard multi-étapes

**Decision**: Validation par étape côté client, avec une fonction `attemptStep(step: number)` dans le hook `useQuestionnaire`. La validation globale (`attempt()`) reste appelée à la soumission finale.

**Rationale**: Bloquer la navigation vers l'étape suivante si les champs de l'étape courante sont invalides réduit la charge cognitive et permet un feedback immédiat. Séparer la validation par étape (`attemptStep`) de la validation globale (`attempt`) conserve la testabilité unitaire de chaque règle. Les étapes 1 (Disponibilité) et 5 (Équipements) n'ont aucun champ obligatoire — `attemptStep` y retourne toujours `true`.

**Règles par étape**:
- Étape 1 : Aucune règle bloquante
- Étape 2 : `routeOnsight`, `routeProject`, `blocOnsight`, `blocProject` obligatoires
- Étape 3 : `experienceRange` obligatoire
- Étape 4 : `mainObjective` obligatoire, `trainingAxes` ≥ 1 obligatoire
- Étape 5 : Aucune règle bloquante

**Alternatives considérées**:
- Validation uniquement à la soumission finale : mauvaise UX (l'utilisateur découvrirait les erreurs trop tard). Rejeté.
- Validation inline (onChange) : trop agressif pour des sélecteurs déroulants. Rejeté.

---

## R-003 — Architecture edge functions : une vs deux fonctions

**Decision**: Deux edge functions distinctes — `recommend-duration` et `generate-plan`.

**Rationale**: Les deux interactions ont des moments et des responsabilités distincts. `recommend-duration` est appelée uniquement quand l'utilisateur choisit "laisser l'IA décider" et retourne un objet simple (durée + justification). `generate-plan` est la génération principale et retourne un plan complet. Les séparer permet de tester chacune indépendamment, de les déployer séparément, et de limiter la surface de chaque fonction (principe YAGNI).

**Alternatives considérées**:
- Fonction unique avec paramètre `action` : simplifie le déploiement mais complique le test et le routing interne. Rejeté.

---

## R-004 — Listes de cotations d'escalade

**Decision**: Listes statiques pré-définies stockées dans `src/features/intake/data/grades.ts`.

### Voie — Cotation française (ordre croissant)
```
4, 5, 5+, 6a, 6a+, 6b, 6b+, 6c, 6c+,
7a, 7a+, 7b, 7b+, 7c, 7c+,
8a, 8a+, 8b, 8b+, 8c, 8c+,
9a, 9a+, 9b, 9b+, 9c
```

### Bloc — V-scale (ordre croissant)
```
VB, V0, V1, V2, V3, V4, V5, V6, V7, V8,
V9, V10, V11, V12, V13, V14, V15, V16, V17
```

### Bloc — Fontainebleau (ordre croissant)
```
3, 3+, 4, 4+, 5, 5+,
6A, 6A+, 6B, 6B+, 6C, 6C+,
7A, 7A+, 7B, 7B+, 7C, 7C+,
8A, 8A+, 8B, 8B+, 8C, 8C+,
9A
```

**Rationale**: Les cotations sont stables (pas de mise à jour fréquente). Un fichier statique TypeScript est suffisant et évite une table de référence en base.

---

## R-005 — Row Level Security (RLS) Supabase

**Decision**: RLS activé sur toutes les tables liées à cette feature. Politique standard : `auth.uid() = user_id` pour les opérations SELECT, INSERT, UPDATE.

**Rationale**: Pattern de sécurité standard Supabase pour des données utilisateur. Garantit qu'un utilisateur ne peut accéder qu'à ses propres questionnaires et plans.

**Politiques à créer** :
- `questionnaire_responses`: SELECT, INSERT WHERE `user_id = auth.uid()`
- `training_plans`: SELECT, INSERT, UPDATE WHERE `user_id = auth.uid()`
- `training_weeks`: SELECT via `training_plan_id` (jointure avec plan appartenant à l'utilisateur)
- `training_sessions`: SELECT via `week_id` (jointure avec semaine appartenant à l'utilisateur)

**Note**: Les edge functions s'authentifient avec le JWT de l'utilisateur passé en header `Authorization: Bearer <token>`.

---

## R-006 — Disciplines : scope réduit à voie et bloc

**Decision**: Le champ `discipline_ranking` est restreint à `['voie', 'bloc']`. SAE et extérieur sont retirés.

**Rationale**: SAE et extérieur représentent des contextes d'entraînement très différents (compétition vs. escalade en falaise) qui nécessiteraient une personnalisation IA plus complexe. Pour le MVP, voie et bloc couvrent 95% des pratiques en salle. La simplification réduit également la taille du payload envoyé à l'IA.

**Impact**: Le type TypeScript `Discipline` est `'voie' | 'bloc'`. La contrainte en base est `CHECK discipline_ranking <@ ARRAY['voie','bloc']`.

---

## R-007 — Équipements maison : liste enrichie

**Decision**: La liste `equipment_home` passe de 5 à 7 options : `hangboard`, `élastiques`, `poids`, `anneaux`, `pan`, `système`, `aucun`.

**Rationale**: Les élastiques (résistance) et poids (renforcement) sont des équipements communs chez les grimpeurs sérieux qui permettent à l'IA de proposer des séances maison plus variées. La sélection de `aucun` désélectionne tout le reste (comportement exclusif).

**Alternatives considérées**:
- Liste ouverte (champ texte libre) : difficile à exploiter par l'IA. Rejeté.
