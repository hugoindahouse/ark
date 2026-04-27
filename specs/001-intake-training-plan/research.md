# Research: Questionnaire d'entrée — Génération de plan d'entraînement

**Date**: 2026-04-27 | **Branch**: `001-intake-training-plan`

## R-001 — Streaming vs réponse complète pour la génération IA

**Decision**: Réponse complète (non-streaming), avec indicateur de progression animé.

**Rationale**: Le plan généré est un objet JSON structuré (semaines → séances). Afficher un plan partiel en cours de streaming nécessiterait de parser du JSON incomplet, avec risque d'état incohérent. L'indicateur de progression couvre le besoin UX. Le timeout à 60s est acceptable pour une génération one-shot. Si la latence devient un problème post-MVP, le streaming pourra être ajouté sans changer le contrat.

**Alternatives considérées**:
- Streaming SSE : meilleure perception de performance, mais parsing JSON partiel complexe et risque d'erreurs d'hydratation React. Rejeté pour le MVP.
- Polling (génération asynchrone) : inutilement complexe pour une requête < 60s. Rejeté.

---

## R-002 — Consentement RGPD pour données de santé (Article 9)

**Decision**: Checkbox de consentement explicite intégrée au formulaire, juste avant le bouton de soumission. Texte clair mentionnant que les données de santé (blessures/fragilités) sont transmises à un service d'IA externe (Anthropic). La soumission est bloquée tant que la case n'est pas cochée.

**Rationale**: Les données de blessures constituent des données de santé au sens de l'Article 9 du RGPD. Le consentement explicite est la base légale la plus appropriée pour un MVP. Un bandeau informatif seul serait insuffisant. Un écran de consentement séparé ajouterait de la friction sans bénéfice supplémentaire au stade MVP.

**Alternatives considérées**:
- Écran de consentement dédié (pré-questionnaire) : plus visible mais plus de friction. Rejeté (YAGNI).
- Anonymisation avant envoi à l'IA : rendrait les données de santé inutilisables pour la personnalisation. Rejeté (contradictoire avec l'objectif).
- Consentement implicite (mentions légales) : non conforme au RGPD Article 9 pour données de santé. Rejeté.

**Texte de consentement recommandé** :
> "J'accepte que mes informations de santé (blessures et fragilités) soient transmises à un service d'intelligence artificielle externe (Anthropic) afin de personnaliser mon plan d'entraînement."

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

**Rationale**: Les cotations sont stables (pas de mise à jour fréquente). Un fichier statique TypeScript est suffisant et évite une table de référence en base. La liste Fontainebleau et V-scale couvrent les grades pratiqués du débutant au niveau élite.

---

## R-005 — Row Level Security (RLS) Supabase

**Decision**: RLS activé sur toutes les tables liées à cette feature. Politique standard : `auth.uid() = user_id` pour les opérations SELECT, INSERT, UPDATE.

**Rationale**: Pattern de sécurité standard Supabase pour des données utilisateur. Garantit qu'un utilisateur ne peut accéder qu'à ses propres questionnaires et plans, même en cas de bug applicatif.

**Politiques à créer** :
- `questionnaire_responses`: SELECT, INSERT WHERE `user_id = auth.uid()`
- `training_plans`: SELECT, INSERT, UPDATE WHERE `user_id = auth.uid()`
- `training_weeks`: SELECT via `training_plan_id` (jointure avec plan appartenant à l'utilisateur)
- `training_sessions`: SELECT via `week_id` (jointure avec semaine appartenant à l'utilisateur)

**Note**: Les edge functions s'authentifient avec le JWT de l'utilisateur passé en header `Authorization: Bearer <token>`. Le service role key n'est pas utilisé côté client.
