import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import Anthropic from 'npm:@anthropic-ai/sdk'

const anthropic = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY')! })

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const REQUIRED_FIELDS = [
  'frequency_gym', 'frequency_home', 'route_onsight', 'route_project',
  'bloc_system', 'bloc_onsight', 'bloc_project', 'experience_range',
  'discipline_ranking', 'main_objective', 'training_axes',
]

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

  const authHeader = req.headers.get('Authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return Response.json({ error: 'unauthorized' }, { status: 401, headers: corsHeaders })
  }

  let body: { questionnaire: Record<string, unknown> }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'invalid_json' }, { status: 400, headers: corsHeaders })
  }

  const missing = REQUIRED_FIELDS.filter((k) => body.questionnaire?.[k] == null)
  if (missing.length) {
    return Response.json({ error: 'missing_fields', fields: missing }, { status: 400, headers: corsHeaders })
  }

  const q = body.questionnaire
  const prompt = `Tu es un expert en entraînement pour l'escalade.
Voici le profil d'un grimpeur :
- Fréquence salle : ${q.frequency_gym} séances/semaine, maison : ${q.frequency_home} séances/semaine
- Niveau voie : à vue ${q.route_onsight}, en projet ${q.route_project}
- Niveau bloc (${q.bloc_system}) : à vue ${q.bloc_onsight}, en projet ${q.bloc_project}
- Ancienneté : ${q.experience_range}
- Disciplines préférées (ordre) : ${(q.discipline_ranking as string[]).join(', ')}
- Objectif principal : ${q.main_objective}
- Axes de travail : ${(q.training_axes as string[]).join(', ')}
- Équipements maison : ${((q.equipment_home as string[]) ?? []).join(', ') || 'aucun'}

Quelle durée de plan d'entraînement recommandes-tu parmi 4, 8 ou 12 semaines ?
Réponds UNIQUEMENT en JSON valide avec ce format exact :
{"recommended_duration_weeks": <4|8|12>, "rationale": "<justification en 2-3 phrases en français>"}`

  try {
    const message = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 256,
      messages: [{ role: 'user', content: prompt }],
    })

    const text = (message.content[0] as { type: string; text: string }).text.trim()
    const result = JSON.parse(text) as { recommended_duration_weeks: number; rationale: string }

    if (![4, 8, 12].includes(result.recommended_duration_weeks)) {
      result.recommended_duration_weeks = 8
    }

    return Response.json(result, { headers: corsHeaders })
  } catch (err) {
    const error = err as Error
    if (error.name === 'AbortError' || error.message.includes('timeout')) {
      return Response.json({ error: 'ai_timeout' }, { status: 504, headers: corsHeaders })
    }
    console.error(error)
    return Response.json({ error: 'internal_error' }, { status: 500, headers: corsHeaders })
  }
})
