# Contract: recommend-duration

**Edge function**: `supabase/functions/recommend-duration/index.ts`
**Déclencheur**: Appelée uniquement lorsque l'utilisateur sélectionne "laisser l'IA décider" (FR-010b)

## Requête

```
POST /functions/v1/recommend-duration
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
    "discipline_ranking": ["bloc", "voie", "extérieur", "SAE"],
    "main_objective": "progresser en cotation",
    "training_axes": ["doigts", "force"],
    "plan_duration_preference": "ai-decides",
    "injuries": ["poulie"],
    "injuries_other": null,
    "equipment_home": ["hangboard"]
  }
}
```

**Champs requis**: tous les champs de `questionnaire` sauf `plan_duration_preference` (ignoré ici).
**Authentification**: JWT utilisateur valide obligatoire. Requête rejetée avec 401 si absent ou invalide.

## Réponse — Succès (200)

```json
{
  "recommended_duration_weeks": 8,
  "rationale": "Avec 3 séances par semaine et un objectif de progression en cotation, 8 semaines permettent un cycle complet : 4 semaines de développement force/doigts, 2 semaines d'endurance spécifique, 2 semaines de performance et récupération."
}
```

| Champ | Type | Description |
|-------|------|-------------|
| `recommended_duration_weeks` | `integer` | Valeur parmi 4, 8 ou 12 |
| `rationale` | `string` | Justification courte (1-3 phrases) en français |

## Réponse — Erreurs

| Code | Body | Condition |
|------|------|-----------|
| 400 | `{ "error": "missing_fields", "fields": ["..."] }` | Champs obligatoires manquants |
| 401 | `{ "error": "unauthorized" }` | JWT absent ou invalide |
| 504 | `{ "error": "ai_timeout" }` | L'IA n'a pas répondu dans le délai imparti |
| 500 | `{ "error": "internal_error" }` | Erreur inattendue |

## Comportement côté client

- Délai maximum d'attente côté client : 60 secondes
- En cas d'erreur : afficher le message d'erreur FR-019 avec option "réessayer"
- L'utilisateur peut ensuite choisir une durée fixe en alternative (4, 8 ou 12 semaines)
