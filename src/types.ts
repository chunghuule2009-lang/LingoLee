export interface VocabWord {
  id: string;
  en: string;
  ipa: string;
  vi: string;
  exampleEn: string;
  exampleVi: string;
  unitId: number;
  lessonId: string;
}

export interface SentenceExercise {
  en: string;
  vi: string;
  distractors: string[];
}

export interface Lesson {
  id: string;
  unitId: number;
  order: number;
  title: string;
  subtitle: string;
  words: VocabWord[];
  sentences: SentenceExercise[];
  xpReward: number;
  gemReward: number;
}

export interface Unit {
  id: number;
  title: string;
  subtitle: string;
  color: string;
  colorDark: string;
  icon: string;
  lessons: Lesson[];
}

export type AvatarFrame = 'none' | 'neon' | 'fire' | 'aurora' | 'gold' | 'diamond';
export type ThemeColor = 'violet' | 'ocean' | 'sunset' | 'rose' | 'amber' | 'obsidian';
export type AppLang = 'vi' | 'en' | 'ja' | 'ko' | 'zh';
export type VoiceAccent = 'en-US' | 'en-GB' | 'en-AU';

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  avatarUrl: string | null;
  createdAt: number;
}

export interface LessonCompletion {
  stars: number;
  bestAccuracy: number;
  timesCompleted: number;
}

export interface DailyQuestProgress {
  date: string;
  xpEarned: number;
  lessonsCompleted: number;
  bestCombo: number;
  claimedIds: string[];
}

export interface UserProgress {
  userName: string;
  avatarUrl: string | null;
  accountId: string | null;
  accountEmail: string | null;
  isPro: boolean;
  proPlan: 'trial' | 'monthly' | 'yearly' | null;
  proExpiresAt: number | null;
  xp: number;
  weeklyXp: number;
  gems: number;
  hearts: number;
  maxHearts: number;
  lastHeartTimestamp: number;
  streak: number;
  lastStudyDate: string | null;
  streakFreezes: number;
  studyHistory: string[];
  completedLessons: Record<string, LessonCompletion>;
  masteredWords: string[];
  reviewWords: string[];
  ownedFrames: AvatarFrame[];
  equippedFrame: AvatarFrame;
  highScores: {
    easy: number;
    medium: number;
    hard: number;
    scramble: number;
    quiz: number;
    memory: number;
  };
  dailyQuest: DailyQuestProgress;
  dailyGoalXp: number;
  soundEnabled: boolean;
  darkMode: boolean;
  themeColor: ThemeColor;
  language: AppLang;
  voiceAccent: VoiceAccent;
}

export type AppTab = 'learn' | 'games' | 'vocab' | 'league' | 'profile';
