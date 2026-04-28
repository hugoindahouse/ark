import { useState } from 'react'
import type { QuestionnaireFormData, BlocSystem, ExperienceRange, Discipline, MainObjective, TrainingAxis, PlanDurationPreference, KnownInjury, HomeEquipment } from '../types'

const INITIAL: QuestionnaireFormData = {
  frequencyGym: 0,
  frequencyHome: 0,
  routeOnsight: '',
  routeProject: '',
  blocSystem: 'v-scale',
  blocOnsight: '',
  blocProject: '',
  experienceRange: '' as ExperienceRange,
  disciplineRanking: ['voie', 'bloc', 'SAE', 'extérieur'],
  mainObjective: '' as MainObjective,
  trainingAxes: [],
  planDurationPreference: '8w',
  injuries: [],
  injuriesOther: '',
  equipmentHome: [],
  healthConsent: false,
}

type Errors = Partial<Record<keyof QuestionnaireFormData, string>>

function validate(data: QuestionnaireFormData): Errors {
  const e: Errors = {}
  if (!data.routeOnsight) e.routeOnsight = 'Ce champ est obligatoire'
  if (!data.routeProject) e.routeProject = 'Ce champ est obligatoire'
  if (!data.blocOnsight) e.blocOnsight = 'Ce champ est obligatoire'
  if (!data.blocProject) e.blocProject = 'Ce champ est obligatoire'
  if (!data.experienceRange) e.experienceRange = 'Ce champ est obligatoire'
  if (!data.mainObjective) e.mainObjective = 'Ce champ est obligatoire'
  if (data.trainingAxes.length === 0) e.trainingAxes = 'Sélectionnez au moins un axe de travail'
  if (!data.healthConsent) e.healthConsent = 'Ce champ est obligatoire'
  return e
}

export function useQuestionnaire(initialData?: Partial<QuestionnaireFormData>) {
  const [data, setData] = useState<QuestionnaireFormData>({ ...INITIAL, ...initialData })
  const [errors, setErrors] = useState<Errors>({})
  const [submitted, setSubmitted] = useState(false)

  function set(field: keyof QuestionnaireFormData, value: unknown) {
    setData((prev) => {
      const next = { ...prev, [field]: value }
      if (submitted) setErrors(validate(next))
      return next
    })
  }

  function setField(field: string, value: unknown) {
    set(field as keyof QuestionnaireFormData, value)
  }

  function attempt(): QuestionnaireFormData | null {
    setSubmitted(true)
    const e = validate(data)
    setErrors(e)
    if (Object.keys(e).length > 0) return null
    return data
  }

  return { data, errors, set, setField, attempt }
}

export type { BlocSystem, ExperienceRange, Discipline, MainObjective, TrainingAxis, PlanDurationPreference, KnownInjury, HomeEquipment }
