export type EnglishLevel = "beginner" | "intermediate" | "advanced";

export type LearningGoal = "daily" | "work" | "interview" | "expression";

export interface UserProfile {
  englishLevel: EnglishLevel;
  learningGoals: LearningGoal[];
  onboardingCompleted: boolean;
}

export const LEARNING_GOAL_LABEL: Record<LearningGoal, string> = {
  daily: "내 일상을 영어로 말하고 싶어요.",
  work: "업무 내용을 영어로 표현하고 싶어요.",
  interview: "영어 면접을 준비하고 있어요.",
  expression: "영어 표현을 꾸준히 쌓고 싶어요.",
};

export const ENGLISH_LEVEL_LABEL: Record<EnglishLevel, string> = {
  beginner: "초급",
  intermediate: "중급",
  advanced: "고급",
};

export const ENGLISH_LEVEL_DESCRIPTION: Record<
  EnglishLevel,
  { description: string; example: string }
> = {
  beginner: {
    description: "짧고 쉬운 문장, 기본적인 일상 동사 중심",
    example: "I updated my presentation.",
  },
  intermediate: {
    description: "자연스러운 일상 및 업무 표현, 동사구와 표현 청크 중심",
    example: "I revised my presentation based on feedback.",
  },
  advanced: {
    description: "구체적이고 자연스러운 표현, 업무와 학업 맥락을 포함",
    example: "I refined the presentation to make the key message clearer.",
  },
};
