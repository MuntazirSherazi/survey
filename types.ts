export enum QuestionType {
  SHORT_TEXT = 'SHORT_TEXT',
  LONG_TEXT = 'LONG_TEXT',
  MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
  CHECKBOX = 'CHECKBOX',
  DROPDOWN = 'DROPDOWN',
  RATING = 'RATING',
  DATE = 'DATE',
}

export interface QuestionOption {
  id: string;
  label: string;
}

export interface LogicRule {
  dependsOnQuestionId: string;
  dependsOnOptionId: string; // The option that triggers visibility
}

export interface Question {
  id: string;
  type: QuestionType;
  title: string;
  description?: string;
  required: boolean;
  options?: QuestionOption[]; // For MCQ, Checkbox, Dropdown
  logic?: LogicRule; // Simple "Show if" logic
}

export interface SurveySettings {
  isAnonymous: boolean;
  allowMultipleResponses: boolean;
  startDate?: string;
  endDate?: string;
  password?: string;
}

export interface Survey {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  settings: SurveySettings;
  createdAt: string;
  updatedAt: string;
  status: 'draft' | 'published' | 'closed';
  responsesCount: number;
}

export interface Answer {
  questionId: string;
  value: string | string[] | number; // String for text, array for checkbox, number for rating
}

export interface SurveyResponse {
  id: string;
  surveyId: string;
  submittedAt: string;
  answers: Answer[];
  respondentId?: string; // Hashed if anonymous
}

export type ViewMode = 'dashboard' | 'builder' | 'preview' | 'analytics';

export interface DragItem {
  index: number;
  id: string;
  type: string;
}
