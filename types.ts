export interface SEOData {
  title: string;
  description: string;
  tags: string[];
  hashtags: string[];
}

export interface ScriptContent {
  language: 'English' | 'Hindi' | 'Marathi';
  script: string;
  seo: SEOData;
}

export interface GenerationState {
  status: 'idle' | 'generating_english' | 'generating_hindi' | 'generating_marathi' | 'complete' | 'error';
  error?: string;
  progress: number; // 0 to 100
}

export interface AppData {
  bookName: string;
  english: ScriptContent | null;
  hindi: ScriptContent | null;
  marathi: ScriptContent | null;
}