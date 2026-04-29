import { useState } from 'react'
import type { QuestionnaireFormData, BlocSystem, ExperienceRange, Discipline, MainObjective, TrainingAxis, PlanDurationPreference, HomeEquipment } from '../types'

const INITIAL: QuestionnaireFormData = {
  frequencyGym: 0,
  frequencyHome: 0,
  routeOnsight: '',
  routeProject: '',
  blocSystem: 'v-scale',
  blocOnsight: '',
  blocProject: '',
  experienceRange: '' as ExperienceRange,
  disciplineRanking: ['voie', 'bloc'],
  mainObjective: '' as MainObjective,
  trainingAxes: [],
  planDurationPreference: '8w',
  equipmentHome: [],
}

type Errors = Partial<Record<keyof QuestionnaireFormData, string>>

/** Validate only the fields belonging to the given wizard step (1-indexed). */
function validateStep(data: QuestionnaireFormData, step: number): Errors {
  const e: Errors = {}
  if (step === 2) {
    if (!data.routeOnsight) e.routeOnsight = 'Ce champ est obligatoire'
    if (!data.routeProject) e.routeProject = 'Ce champ est obligatoire'
    if (!data.blocOnsight) e.blocOnsight = 'Ce champ est obligatoire'
    if (!data.blocProject) e.blocProject = 'Ce champ est obligatoire'
  }
  if (step === 3) {
    if (!data.experienceRange) e.experienceRange = 'Ce champ est obligatoire'
  }
  if (step === 4) {
    if (!data.mainObjective) e.mainObjective = 'Ce champ est obligatoire'
    if (data.trainingAxes.length === 0) e.trainingAxes = 'Sélectionnez au moins un axe de travail'
  }
  return e
}

function validate(data: QuestionnaireFormData): Errors {
  return {
    ...validateStep(data, 2),
    ...validateStep(data, 3),
    ...validateStep(data, 4),
  }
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

  /** Validate a single wizard step. Returns true if no errors for that step. */
  function attemptStep(step: number): boolean {
    const e = validateStep(data, step)
    setErrors(e)
    return Object.keys(e).length === 0
  }

  /** Full validation for final submission. */
  function attempt(): QuestionnaireFormData | null {
    setSubmitted(true)
    const e = validate(data)
    setErrors(e)
    if (Object.keys(e).length > 0) return null
    return data
  }

  return { data, errors, set, setField, attempt, attemptStep }
}

export type { BlocSystem, ExperienceRange, Discipline, MainObjective, TrainingAxis, PlanDurationPreference, HomeEquipment }
