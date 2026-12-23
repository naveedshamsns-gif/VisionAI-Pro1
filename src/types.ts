export interface QualityAssessment {
  score: number;
  clarity: string;
  lighting: string;
  composition: string;
}

export interface ColorsInfo {
  dominantColors: string[];
  description: string;
}

export interface PromptData {
  generatedPrompt: string;
  negativePrompt: string;
  imageStyle: string;
  lightingDescription: string;
  cameraAndComposition: string;
  aspectRatio: string;
}

export interface AnalysisData {
  generalDescription: string;
  objectsDetection: string[];
  peopleAndSubject: string;
  colorsAndCombination: ColorsInfo;
  backgroundAnalysis: string;
  qualityAssessment: QualityAssessment;
  resolutionAndDimensions: string;
  textDetection: string;
  sceneAndEnvironment: string;
  categoryClassification: string;
  detailedObservations: string[];
  improvementSuggestions: string[];
  promptData: PromptData;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  fileName: string;
  fileSize: string;
  dimensions: string;
  thumbnail: string; // base64 or image url
  category: string;
  analysis: AnalysisData;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: number;
}
