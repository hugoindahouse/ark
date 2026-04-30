import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import { createClient } from 'npm:@supabase/supabase-js'
import Anthropic from 'npm:@anthropic-ai/sdk'

const anthropic = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY')! })

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const REQUIRED_FIELDS = [
  'frequency_gym', 'frequency_home', 'route_onsight', 'route_project',
  'bloc_system', 'bloc_onsight', 'bloc_project', 'experience_range',
  'discipline_ranking', 'main_objective', 'training_axes', 'equipment_home',
]

type Session = {
  session_number: number
  context: 'gym' | 'home'
  exercise_type: string
  duration_minutes: number
  objective: string
}

type Week = {
  week_number: number
  theme: string
  sessions: Session[]
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

  const authHeader = req.headers.get('Authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return Response.json({ error: 'unauthorized' }, { status: 401, headers: corsHeaders })
  }
  const jwt = authHeader.replace('Bearer ', '')

  let body: { questionnaire: Record<string, unknown>; duration_weeks: number; ai_duration_rationale?: string }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'invalid_json' }, { status: 400, headers: corsHeaders })
  }

  if (![4, 8, 12].includes(body.duration_weeks)) {
    return Response.json({ error: 'invalid_duration', allowed: [4, 8, 12] }, { status: 400, headers: corsHeaders })
  }

  const missing = REQUIRED_FIELDS.filter((k) => body.questionnaire?.[k] == null)
  if (missing.length) {
    return Response.json({ error: 'missing_fields', fields: missing }, { status: 400, headers: corsHeaders })
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  const { data: { user } } = await supabase.auth.getUser(jwt)
  if (!user) return Response.json({ error: 'unauthorized' }, { status: 401, headers: corsHeaders })

  const q = body.questionnaire

  // Archive existing active plans for this user
  await supabase
    .from('training_plans')
    .update({ status: 'archived' })
    .eq('user_id', user.id)
    .eq('status', 'active')

  // Persist questionnaire response before calling the AI so it's saved even if generation fails
  const { data: qrData, error: qrError } = await supabase
    .from('questionnaire_responses')
    .insert({
      user_id: user.id,
      frequency_gym: q.frequency_gym,
      frequency_home: q.frequency_home,
      route_onsight: q.route_onsight,
      route_project: q.route_project,
      bloc_system: q.bloc_system,
      bloc_onsight: q.bloc_onsight,
      bloc_project: q.bloc_project,
      experience_range: q.experience_range,
      discipline_ranking: q.discipline_ranking,
      main_objective: q.main_objective,
      training_axes: q.training_axes,
      plan_duration_preference: q.plan_duration_preference ?? `${body.duration_weeks}w`,
      equipment_home: q.equipment_home,
    })
    .select('id')
    .single()

  if (qrError) {
    console.error(qrError)
    return Response.json({ error: 'db_error' }, { status: 500, headers: corsHeaders })
  }

  const systemPrompt = `Tu es un coach expert en entraînement pour l'escalade.
Tu génères des plans d'entraînement structurés, progressifs et adaptés au profil du grimpeur.
Tu dois toujours respecter la disponibilité déclarée (nombre de séances salle + maison par semaine).
Réponds UNIQUEMENT en JSON valide, sans texte avant ou après.`

  const userPrompt = `Génère un plan d'entraînement pour ce grimpeur :
- Fréquence : ${q.frequency_gym} séances salle/semaine, ${q.frequency_home} séances maison/semaine
- Niveau voie : à vue ${q.route_onsight}, projet ${q.route_project}
- Niveau bloc (${q.bloc_system}) : à vue ${q.bloc_onsight}, projet ${q.bloc_project}
- Ancienneté : ${q.experience_range}
- Disciplines préférées : ${(q.discipline_ranking as string[]).join(' > ')}
- Objectif : ${q.main_objective}
- Axes prioritaires : ${(q.training_axes as string[]).join(', ')}
- Durée : ${body.duration_weeks} semaines
- Équipements maison : ${((q.equipment_home as string[]) ?? []).join(', ') || 'aucun'}

Format de réponse JSON attendu :
{
  "weeks": [
    {
      "week_number": 1,
      "theme": "...",
      "sessions": [
        {
          "session_number": 1,
          "context": "gym",
          "exercise_type": "...",
          "duration_minutes": 90,
          "objective": "..."
        }
      ]
    }
  ]
}`

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 8000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    })

    const text = (message.content[0] as { type: string; text: string }).text.trim()
    const aiPlan = JSON.parse(text) as { weeks: Week[] }

    // Insert training plan
    const { data: planData, error: planError } = await supabase
      .from('training_plans')
      .insert({
        user_id: user.id,
        questionnaire_response_id: qrData.id,
        status: 'active',
        duration_weeks: body.duration_weeks,
        ai_duration_rationale: body.ai_duration_rationale ?? null,
      })
      .select('id')
      .single()

    if (planError) throw planError

    // Insert weeks and sessions
    for (const week of aiPlan.weeks) {
      const { data: weekData, error: weekError } = await supabase
        .from('training_weeks')
        .insert({ plan_id: planData.id, week_number: week.week_number, theme: week.theme })
        .select('id')
        .single()

      if (weekError) throw weekError

      const sessions = week.sessions.map((s) => ({
        week_id: weekData.id,
        session_number: s.session_number,
        context: s.context,
        exercise_type: s.exercise_type,
        duration_minutes: s.duration_minutes,
        objective: s.objective,
      }))

      const { error: sessError } = await supabase.from('training_sessions').insert(sessions)
      if (sessError) throw sessError
    }

    return Response.json({
      plan_id: planData.id,
      duration_weeks: body.duration_weeks,
      weeks: aiPlan.weeks,
    }, { headers: corsHeaders })

  } catch (err) {
    const error = err as Error
    if (error.name === 'AbortError') {
      return Response.json({ error: 'ai_timeout' }, { status: 504, headers: corsHeaders })
    }
    console.error(error)
    return Response.json({ error: 'internal_error' }, { status: 500, headers: corsHeaders })
  }
})
