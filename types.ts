export enum DojoMode {
  HYPE_MAN = 'Hype Man',
  STRICT_PROFESSOR = 'Strict Professor',
  ELI5 = 'ELI5',
}

export interface ImageState {
  dataUrl: string | null;
  source: 'camera' | 'upload' | null;
  timestamp: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correct_idx: number;
}

export interface LessonData {
  topic: string;
  explanation: string;
  analogy: string;
  quiz: QuizQuestion[];
  audio_script: string;
}