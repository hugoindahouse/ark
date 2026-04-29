# Contract: generate-plan

**Edge function**: `supabase/functions/generate-plan/index.ts`
**Déclencheur**: Appelée après l'étape 5 du wizard avec durée confirmée (FR-013b, FR-016)

## Requête

```
POST /functions/v1/generate-plan
Authorization: Bearer <user-jwt>
Content-Type: application/json
```

```json
{
  "questionnaire": {
    "frequency_gym": 2,
    "frequency_home": 1,
    "route_onsight": "6b",
    "route_project": "7a",
    "bloc_system": "v-scale",
    "bloc_onsight": "V4",
    "bloc_project": "V6",
    "experience_range": "3-5 ans",
    "discipline_ranking": ["voie", "bloc"],
    "main_objective": "progresser en cotation",
    "training_axes": ["doigts", "force"],
    "equipment_home": ["hangboard", "élastiques"]
  },
  "duration_weeks": 8,
  "ai_duration_rationale": "Avec 3 séances par semaine..."
}
```

| Champ | Type | Requis | Description |
|-------|------|--------|-------------|
| `questionnaire` | `object` | Oui | Réponses complètes au questionnaire |
| `questionnaire.frequency_gym` | `integer` | Oui | Séances salle/semaine (0–7) |
| `questionnaire.frequency_home` | `integer` | Oui | Séances maison/semaine (0–7) |
| `questionnaire.route_onsight` | `string` | Oui | Grade à vue voie (cotation FR) |
| `questionnaire.route_project` | `string` | Oui | Grade en projet voie (cotation FR) |
| `questionnaire.bloc_system` | `string` | Oui | `"v-scale"` ou `"fontainebleau"` |
| `questionnaire.bloc_onsight` | `string` | Oui | Grade à vue bloc |
| `questionnaire.bloc_project` | `string` | Oui | Grade en projet bloc |
| `questionnaire.experience_range` | `string` | Oui | Ancienneté (l'une des 4 valeurs prédéfinies) |
| `questionnaire.discipline_ranking` | `string[]` | Oui | `["voie"]`, `["bloc"]` ou `["voie","bloc"]` |
| `questionnaire.main_objective` | `string` | Oui | Objectif principal (valeur de la liste prédéfinie) |
| `questionnaire.training_axes` | `string[]` | Oui | ≥ 1 axe parmi les 6 disponibles |
| `questionnaire.equipment_home` | `string[]` | Oui | Équipements maison (peut être vide ou `["aucun"]`) |
| `duration_weeks` | `integer` | Oui | Durée confirmée : 4, 8 ou 12 |
| `ai_duration_rationale` | `string \| null` | Non | Justification IA si durée proposée par IA |

**Authentification**: JWT utilisateur valide obligatoire.

## Réponse — Succès (200)

```json
{
  "plan_id": "550e8400-e29b-41d4-a716-446655440000",
  "duration_weeks": 8,
  "weeks": [
    {
      "week_number": 1,
      "theme": "Mise en place — Évaluation et fondamentaux",
      "sessions": [
        {
          "session_number": 1,
          "context": "gym",
          "exercise_type": "Bloc technique",
          "duration_minutes": 90,
          "objective": "Évaluer le niveau actuel sur blocs variés, focus technique de pieds"
        },
        {
          "session_number": 2,
          "context": "gym",
          "exercise_type": "Endurance de force",
          "duration_minutes": 90,
          "objective": "Circuits 4x4 sur zone de confort, récupération active"
        },
        {
          "session_number": 3,
          "context": "home",
          "exercise_type": "Doigts — hangboard",
          "duration_minutes": 30,
          "objective": "Activation des fléchisseurs, séries courtes à prise large"
        }
      ]
    }
  ]
}
```

| Champ | Type | Description |
|-------|------|-------------|
| `plan_id` | `string (uuid)` | ID du plan persisté en base |
| `duration_weeks` | `integer` | Durée effective du plan |
| `weeks` | `array` | Tableau de `duration_weeks` semaines |
| `weeks[].week_number` | `integer` | Numéro de semaine (1-based) |
| `weeks[].theme` | `string` | Focus global de la semaine |
| `weeks[].sessions` | `array` | Séances de la semaine |
| `sessions[].session_number` | `integer` | Numéro de séance dans la semaine |
| `sessions[].context` | `"gym" \| "home"` | Contexte de la séance |
| `sessions[].exercise_type` | `string` | Type d'exercice |
| `sessions[].duration_minutes` | `integer` | Durée indicative en minutes |
| `sessions[].objective` | `string` | Objectif principal de la séance |

**Invariants** :
- `weeks.length === duration_weeks`
- `sum(sessions where context="gym") / week ≈ frequency_gym` (±1 toléré)
- `sum(sessions where context="home") / week ≈ frequency_home` (±1 toléré)

## Comportement côté edge function

1. Valider les champs obligatoires — rejeter avec 400 si manquants
2. Archiver les plans `active` existants de l'utilisateur (`UPDATE training_plans SET status='archived' WHERE user_id=... AND status='active'`)
3. Appeler l'API Claude avec le prompt système escalade + les réponses du questionnaire
4. Parser la réponse JSON de l'IA
5. Insérer `training_plan`, `training_weeks`, `training_sessions` en base
6. Retourner le plan complet

## Réponse — Erreurs

| Code | Body | Condition |
|------|------|-----------|
| 400 | `{ "error": "invalid_duration", "allowed": [4, 8, 12] }` | Durée non valide |
| 400 | `{ "error": "missing_fields", "fields": ["..."] }` | Champs questionnaire manquants |
| 401 | `{ "error": "unauthorized" }` | JWT absent ou invalide |
| 504 | `{ "error": "ai_timeout" }` | L'IA n'a pas répondu dans le délai (60s) |
| 500 | `{ "error": "internal_error" }` | Erreur inattendue |

## Comportement côté client

- Délai maximum d'attente : 60 secondes (SC-006)
- En cas de 504 ou 500 : afficher message d'erreur + bouton "Réessayer" (FR-021)
- En cas de succès : naviguer vers l'affichage du plan
