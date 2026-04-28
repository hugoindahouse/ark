import type {
  QuestionnaireFormData,
  DurationRecommendation,
  GeneratePlanResult,
  TrainingPlan,
} from '../types'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string
const TIMEOUT_MS = 60_000

async function fetchWithTimeout(url: string, options: RequestInit): Promise<Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    return await fetch(url, { ...options, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

function authHeaders(token: string): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
    'apikey': SUPABASE_ANON_KEY,
  }
}

export async function recommendDuration(
  questionnaire: Omit<QuestionnaireFormData, 'planDurationPreference' | 'healthConsent'>,
  token: string,
): Promise<DurationRecommendation> {
  const res = await fetchWithTimeout(`${SUPABASE_URL}/functions/v1/recommend-duration`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ questionnaire }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error((err as { error?: string }).error ?? `HTTP ${res.status}`)
  }
  const data = await res.json() as { recommended_duration_weeks: number; rationale: string }
  return { recommendedDurationWeeks: data.recommended_duration_weeks, rationale: data.rationale }
}

export async function generatePlan(
  questionnaire: QuestionnaireFormData,
  durationWeeks: number,
  token: string,
  aiDurationRationale?: string,
): Promise<GeneratePlanResult> {
  if (!questionnaire.healthConsent) throw new Error('missing_consent')
  const res = await fetchWithTimeout(`${SUPABASE_URL}/functions/v1/generate-plan`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({
      questionnaire: {
        frequency_gym: questionnaire.frequencyGym,
        frequency_home: questionnaire.frequencyHome,
        route_onsight: questionnaire.routeOnsight,
        route_project: questionnaire.routeProject,
        bloc_system: questionnaire.blocSystem,
        bloc_onsight: questionnaire.blocOnsight,
        bloc_project: questionnaire.blocProject,
        experience_range: questionnaire.experienceRange,
        discipline_ranking: questionnaire.disciplineRanking,
        main_objective: questionnaire.mainObjective,
        training_axes: questionnaire.trainingAxes,
        injuries: questionnaire.injuries,
        injuries_other: questionnaire.injuriesOther || null,
        equipment_home: questionnaire.equipmentHome,
        health_consent: true,
      },
      duration_weeks: durationWeeks,
      ai_duration_rationale: aiDurationRationale ?? null,
    }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error((err as { error?: string }).error ?? `HTTP ${res.status}`)
  }
  const data = await res.json() as { plan_id: string; duration_weeks: number; weeks: GeneratePlanResult['weeks'] }
  return { planId: data.plan_id, durationWeeks: data.duration_weeks, weeks: data.weeks }
}

export async function getActivePlan(token: string): Promise<TrainingPlan | null> {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/training_plans?status=eq.active&order=created_at.desc&limit=1&select=*,training_weeks(week_number,theme,training_sessions(session_number,context,exercise_type,duration_minutes,objective))`,
    { headers: authHeaders(token) },
  )
  if (!res.ok) return null
  const rows = await res.json() as Array<Record<string, unknown>>
  if (!rows.length) return null
  const row = rows[0]
  return {
    id: row.id as string,
    status: row.status as TrainingPlan['status'],
    durationWeeks: row.duration_weeks as number,
    aiDurationRationale: row.ai_duration_rationale as string | undefined,
    createdAt: row.created_at as string,
    weeks: (row.training_weeks as Array<Record<string, unknown>>).map((w) => ({
      weekNumber: w.week_number as number,
      theme: w.theme as string,
      sessions: (w.training_sessions as Array<Record<string, unknown>>).map((s) => ({
        sessionNumber: s.session_number as number,
        context: s.context as 'gym' | 'home',
        exerciseType: s.exercise_type as string,
        durationMinutes: s.duration_minutes as number,
        objective: s.objective as string,
      })),
    })),
  }
}

export async function getLastQuestionnaireResponse(token: string): Promise<QuestionnaireFormData | null> {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/questionnaire_responses?order=created_at.desc&limit=1`,
    { headers: authHeaders(token) },
  )
  if (!res.ok) return null
  const rows = await res.json() as Array<Record<string, unknown>>
  if (!rows.length) return null
  const r = rows[0]
  return {
    frequencyGym: r.frequency_gym as number,
    frequencyHome: r.frequency_home as number,
    routeOnsight: r.route_onsight as string,
    routeProject: r.route_project as string,
    blocSystem: r.bloc_system as 'v-scale' | 'fontainebleau',
    blocOnsight: r.bloc_onsight as string,
    blocProject: r.bloc_project as string,
    experienceRange: r.experience_range as QuestionnaireFormData['experienceRange'],
    disciplineRanking: r.discipline_ranking as QuestionnaireFormData['disciplineRanking'],
    mainObjective: r.main_objective as QuestionnaireFormData['mainObjective'],
    trainingAxes: r.training_axes as QuestionnaireFormData['trainingAxes'],
    planDurationPreference: r.plan_duration_preference as QuestionnaireFormData['planDurationPreference'],
    injuries: r.injuries as QuestionnaireFormData['injuries'],
    injuriesOther: (r.injuries_other as string) ?? '',
    equipmentHome: r.equipment_home as QuestionnaireFormData['equipmentHome'],
    healthConsent: r.health_consent as boolean,
  }
}
