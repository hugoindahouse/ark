/**
 * Tests de contrat : generate-plan
 *
 * Exécution : deno test --allow-env supabase/functions/generate-plan/index.test.ts
 * Prérequis  : supabase start + supabase functions serve + ANTHROPIC_API_KEY configuré
 *              (cf. quickstart.md pour le setup complet)
 *
 * Ces tests vérifient le contrat HTTP (cf. contracts/generate-plan.md) :
 * - Validation d'entrée (401, 400)
 * - Structure de la réponse (200) : weeks.length === duration_weeks, séances gym/home respectées
 */
import { assertEquals, assertGreater } from 'https://deno.land/std@0.208.0/assert/mod.ts'

const BASE_URL = Deno.env.get('FUNCTION_URL') ?? 'http://localhost:54321/functions/v1/generate-plan'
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
  plan_duration_preference: '8w',
}

// ─── Validation ───────────────────────────────────────────────────────────────

Deno.test('generate-plan: returns 401 without Authorization header', async () => {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questionnaire: VALID_QUESTIONNAIRE, duration_weeks: 8 }),
  })
  assertEquals(res.status, 401)
  const body = await res.json()
  assertEquals(body.error, 'unauthorized')
})

Deno.test('generate-plan: returns 400 on invalid duration', async () => {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: FAKE_JWT },
    body: JSON.stringify({ questionnaire: VALID_QUESTIONNAIRE, duration_weeks: 6 }),
  })
  assertEquals(res.status, 400)
  const body = await res.json()
  assertEquals(body.error, 'invalid_duration')
  assertEquals(body.allowed, [4, 8, 12])
})

Deno.test('generate-plan: returns 400 when questionnaire fields are missing', async () => {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: FAKE_JWT },
    body: JSON.stringify({ questionnaire: { frequency_gym: 2 }, duration_weeks: 8 }),
  })
  assertEquals(res.status, 400)
  const body = await res.json()
  assertEquals(body.error, 'missing_fields')
  assertEquals(Array.isArray(body.fields), true)
})

Deno.test('generate-plan: responds to CORS preflight', async () => {
  const res = await fetch(BASE_URL, { method: 'OPTIONS' })
  assertEquals(res.status, 200)
  assertEquals(res.headers.get('Access-Control-Allow-Origin'), '*')
})

// ─── Invariants du plan (nécessite ANTHROPIC_API_KEY + Supabase local) ────────

Deno.test({
  name: 'generate-plan: weeks.length === duration_weeks',
  ignore: !Deno.env.get('ANTHROPIC_API_KEY') || Deno.env.get('ANTHROPIC_API_KEY') === 'test',
  fn: async () => {
    const durationWeeks = 4
    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: FAKE_JWT },
      body: JSON.stringify({ questionnaire: VALID_QUESTIONNAIRE, duration_weeks: durationWeeks }),
    })
    assertEquals(res.status, 200)
    const body = await res.json() as { plan_id: string; duration_weeks: number; weeks: unknown[] }
    assertEquals(body.duration_weeks, durationWeeks)
    assertEquals(body.weeks.length, durationWeeks)
    assertEquals(typeof body.plan_id, 'string')
    assertGreater(body.plan_id.length, 0)
  },
})

Deno.test({
  name: 'generate-plan: chaque semaine a les bonnes séances gym/home (±1)',
  ignore: !Deno.env.get('ANTHROPIC_API_KEY') || Deno.env.get('ANTHROPIC_API_KEY') === 'test',
  fn: async () => {
    const freqGym = 2
    const freqHome = 1
    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: FAKE_JWT },
      body: JSON.stringify({
        questionnaire: { ...VALID_QUESTIONNAIRE, frequency_gym: freqGym, frequency_home: freqHome },
        duration_weeks: 4,
      }),
    })
    assertEquals(res.status, 200)
    const body = await res.json() as {
      weeks: Array<{ sessions: Array<{ context: string }> }>
    }
    for (const week of body.weeks) {
      const gym = week.sessions.filter((s) => s.context === 'gym').length
      const home = week.sessions.filter((s) => s.context === 'home').length
      assertEquals(Math.abs(gym - freqGym) <= 1, true, `gym sessions per week: expected ~${freqGym}, got ${gym}`)
      assertEquals(Math.abs(home - freqHome) <= 1, true, `home sessions per week: expected ~${freqHome}, got ${home}`)
    }
  },
})
