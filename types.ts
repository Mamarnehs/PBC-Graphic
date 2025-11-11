export enum Tool {
  BRAINSTORM = 'BRAINSTORM',
  IMAGE_GEN = 'IMAGE_GEN',
  TEXT_HELPER = 'TEXT_HELPER',
  TECH_QA = 'TECH_QA',
}

export interface Message {
  sender: 'user' | 'ai';
  text: string;
}

export interface GenerationHistoryItem {
  prompt: string;
  images: string[];
  timestamp: number;
  
  // Distinguishes between generation and editing
  type: 'generate' | 'edit';

  // Edit-specific properties
  originalImage?: string;

  // Generation-specific properties
  numImages?: number;
  aspectRatio?: string;
  stylePreset?: string;
  negativePrompt?: string;
}
