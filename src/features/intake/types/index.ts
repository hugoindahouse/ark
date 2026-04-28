export type BlocSystem = 'v-scale' | 'fontainebleau'
export type ExperienceRange = '< 1 an' | '1-3 ans' | '3-5 ans' | '5+ ans'
export type PlanDurationPreference = '4w' | '8w' | '12w' | 'ai-decides'
export type SessionContext = 'gym' | 'home'
export type PlanStatus = 'active' | 'archived'

export type TrainingAxis = 'résistance' | 'continuité' | 'doigts' | 'force' | 'gainage' | 'mental'
export type Discipline = 'voie' | 'bloc' | 'SAE' | 'extérieur'
export type MainObjective =
  | 'progresser en cotation'
  | 'préparer une sortie extérieure'
  | 'gagner en endurance'
  | 'reprendre après blessure'
  | "découvrir l'entraînement structuré"
export type KnownInjury = 'poulie' | 'coude' | 'épaule' | 'genou'
export type HomeEquipment = 'pan' | 'système' | 'hangboard' | 'anneaux' | 'aucun'

export interface QuestionnaireFormData {
  frequencyGym: number
  frequencyHome: number
  routeOnsight: string
  routeProject: string
  blocSystem: BlocSystem
  blocOnsight: string
  blocProject: string
  experienceRange: ExperienceRange
  disciplineRanking: Discipline[]
  mainObjective: MainObjective
  trainingAxes: TrainingAxis[]
  planDurationPreference: PlanDurationPreference
  injuries: KnownInjury[]
  injuriesOther: string
  equipmentHome: HomeEquipment[]
  healthConsent: boolean
}

export interface DurationRecommendation {
  recommendedDurationWeeks: number
  rationale: string
}

export interface TrainingSession {
  sessionNumber: number
  context: SessionContext
  exerciseType: string
  durationMinutes: number
  objective: string
}

export interface TrainingWeek {
  weekNumber: number
  theme: string
  sessions: TrainingSession[]
}

export interface TrainingPlan {
  id: string
  status: PlanStatus
  durationWeeks: number
  aiDurationRationale?: string
  createdAt: string
  weeks: TrainingWeek[]
}

export interface GeneratePlanResult {
  planId: string
  durationWeeks: number
  weeks: TrainingWeek[]
}

export type GenerationState = 'idle' | 'recommending' | 'generating' | 'error' | 'success'
