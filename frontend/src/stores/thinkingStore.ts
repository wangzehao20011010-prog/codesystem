import { create } from 'zustand';

export interface ThinkingDimension {
  name: string;
  score: number;
  maxScore: number;
  feedback: string;
  suggestions: string[];
}

export interface AssessmentResult {
  id: string;
  userId: string;
  problemId: string;
  timestamp: string;
  dimensions: ThinkingDimension[];
  overallScore: number;
  aiInsights: {
    thinkingProcess: string;
    strengths: string[];
    weaknesses: string[];
    recommendations: string[];
  };
  codeQuality: {
    readability: number;
    efficiency: number;
    maintainability: number;
    innovation: number;
  };
}

export interface LearningProgress {
  userId: string;
  totalProblemsSolved: number;
  averageScore: number;
  thinkingGrowthScore: number;
  dimensionProgress: {
    [key: string]: {
      currentLevel: number;
      progress: number;
      history: { score: number; timestamp: string }[];
    };
  };
  lastActivity: string;
  streakDays: number;
}

interface ThinkingState {
  currentAssessment: AssessmentResult | null;
  learningProgress: LearningProgress | null;
  assessmentHistory: AssessmentResult[];
  
  // 动作
  setCurrentAssessment: (assessment: AssessmentResult) => void;
  setLearningProgress: (progress: LearningProgress) => void;
  addAssessmentToHistory: (assessment: AssessmentResult) => void;
  updateDimensionProgress: (dimension: string, score: number) => void;
  clearCurrentAssessment: () => void;
}

export const useThinkingStore = create<ThinkingState>((set) => ({
  currentAssessment: null,
  learningProgress: null,
  assessmentHistory: [],
  
  setCurrentAssessment: (assessment: AssessmentResult) => {
    set({ currentAssessment: assessment });
  },
  
  setLearningProgress: (progress: LearningProgress) => {
    set({ learningProgress: progress });
  },
  
  addAssessmentToHistory: (assessment: AssessmentResult) => {
    set((state) => ({
      assessmentHistory: [assessment, ...state.assessmentHistory],
    }));
  },
  
  updateDimensionProgress: (dimension: string, score: number) => {
    set((state) => {
      if (!state.learningProgress) return state;
      
      const updatedProgress = {
        ...state.learningProgress,
        dimensionProgress: {
          ...state.learningProgress.dimensionProgress,
          [dimension]: {
            ...state.learningProgress.dimensionProgress[dimension],
            history: [
              ...state.learningProgress.dimensionProgress[dimension].history,
              { score, timestamp: new Date().toISOString() }
            ],
          },
        },
      };
      
      return { learningProgress: updatedProgress };
    });
  },
  
  clearCurrentAssessment: () => {
    set({ currentAssessment: null });
  },
}));