export interface EquationVariable {
  symbol: string;
  label: string;
  unit: string;
  defaultValue: number;
  min: number;
  max: number;
  step: number;
}

export interface SumarnkantState {
  index: number;
  label: string;
  formula: string;
  mathHTML: string;
  description: string;
}

export interface PhysicsEquation {
  id: string;
  title: string;
  originalFormula: string;
  category: 'Mechanics' | 'Electricity & Magnetism' | 'Thermodynamics & Matter' | 'Modern Physics & Curvature' | 'Classical Mechanics' | 'Thermodynamics' | string;
  variables: EquationVariable[];
  states: SumarnkantState[];
  calculusTitle: string;
  calculusUnityState: string;
  calculusGoverning: string;
  calculusExplanation: string;
  integrationTitle: string;
  integrationFormula: string;
  integrationExplanation: string;
  custom?: boolean;
}

export interface ProfessorMeetingNote {
  id: string;
  date: string;
  professorName: string;
  department: 'Mathematics' | 'Physics' | 'Multidisciplinary';
  topic: string;
  feedback: string;
  actionItems: string;
}

export interface RelationalPreset {
  id: string;
  name: string;
  equationId: string;
  simValues: Record<string, number>;
  equilibriumMode: boolean;
  createdAt: string;
}

