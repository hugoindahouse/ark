/**
 * Tests de contrat : recommend-duration
 *
 * Exécution : deno test --allow-env supabase/functions/recommend-duration/index.test.ts
 * Prérequis  : supabase start + supabase functions serve (ou mock Anthropic via ANTHROPIC_API_KEY=test)
 *
 * Ces tests vérifient le contrat HTTP de la fonction (cf. contracts/recommend-duration.md).
 * Ils testent la validation d'entrée sans appeler l'API Claude.
 */
import { assertEquals } from 'https://deno.land/std@0.208.0/assert/mod.ts'

const BASE_URL = Deno.env.get('FUNCTION_URL') ?? 'http://localhost:54321/functions/v1/recommend-duration'
const FAKE_JWT = 'Bearer test-jwt'

const VALID_QUESTIONNAIRE = {
  frequency_gym: 2,
  frequency_home: 1,
  route_onsight: '6b',
  route_project: '7a',
  bloc_system: 'v-scale',
  bloc_onsight: 'V4',
  bloc_project: 'V6',
  experience_range: '3-5 ans',
  discipline_ranking: ['voie', 'bloc'],
  main_objective: 'progresser en cotation',
  training_axes: ['doigts', 'force'],
  equipment_home: ['hangboard'],
}

// ─── Validation ───────────────────────────────────────────────────────────────

Deno.test('recommend-duration: returns 401 without Authorization header', async () => {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questionnaire: VALID_QUESTIONNAIRE }),
  })
  assertEquals(res.status, 401)
  const body = await res.json()
  assertEquals(body.error, 'unauthorized')
})

Deno.test('recommend-duration: returns 400 when questionnaire fields are missing', async () => {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: FAKE_JWT },
    body: JSON.stringify({ questionnaire: { frequency_gym: 2 } }),
  })
  assertEquals(res.status, 400)
  const body = await res.json()
  assertEquals(body.error, 'missing_fields')
  assertEquals(Array.isArray(body.fields), true)
})

Deno.test('recommend-duration: responds to CORS preflight', async () => {
  const res = await fetch(BASE_URL, { method: 'OPTIONS' })
  assertEquals(res.status, 200)
  assertEquals(res.headers.get('Access-Control-Allow-Origin'), '*')
})

// ─── Contrat de réponse (nécessite ANTHROPIC_API_KEY valide) ─────────────────

Deno.test({
  name: 'recommend-duration: returns { recommended_duration_weeks, rationale } on valid input',
  // Ignoré si pas de clé Anthropic réelle
  ignore: !Deno.env.get('ANTHROPIC_API_KEY') || Deno.env.get('ANTHROPIC_API_KEY') === 'test',
  fn: async () => {
    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: FAKE_JWT },
      body: JSON.stringify({ questionnaire: VALID_QUESTIONNAIRE }),
    })
    assertEquals(res.status, 200)
    const body = await res.json() as { recommended_duration_weeks: number; rationale: string }
    assertEquals([4, 8, 12].includes(body.recommended_duration_weeks), true)
    assertEquals(typeof body.rationale, 'string')
    assertEquals(body.rationale.length > 0, true)
  },
})
