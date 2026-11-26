import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  redirect?: {
    type: 'subject' | 'chapter';
    target: string;
    buttonText: string;
  };
};

export type ChatSession = {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: number;
  isPinned: boolean;
  subject?: string;
  chapter?: string;
};

export type ExamResult = {
  id: string;
  subject: string;
  chapter?: string;
  syllabusType?: string;
  date: number;
  score: number;
  total: number;
  percentage: number;
  timeTaken: number;
  type: 'practice' | 'model_test';
};

export type Bookmark = {
  id: string;
  type: 'subject' | 'chapter' | 'question' | 'chat_answer';
  title: string;
  url: string;
  addedAt: number;
  context?: string;
};

export type RecentActivity = {
  id: string;
  type: 'subject' | 'chapter' | 'practice' | 'model_test' | 'chat';
  title: string;
  url: string;
  viewedAt: number;
};

export type Badge = {
  id: string;
  name: string;
  description: string;
  icon: string; // use lucide icon names
  earnedAt: number;
};

export type ChapterMastery = {
  subjectId: string;
  subjectName: string;
  chapter: string;
  bestScore: number;
  lastScore: number;
  total: number;
  bestPercentage: number;
  lastPercentage: number;
  attempts: number;
  lastDate: number;
  mastered: boolean;
};

interface UserState {
  chatSessions: Record<string, ChatSession>;
  examHistory: ExamResult[];
  bookmarks: Bookmark[];
  recentActivity: RecentActivity[];
  badges: Badge[];
  completedChapters: Record<string, boolean>;
  chapterMastery: Record<string, ChapterMastery>;
  
  // Chat Actions
  createChatSession: (title: string, context?: { subject?: string; chapter?: string }) => string;
  addChatMessage: (sessionId: string, message: Omit<ChatMessage, 'id' | 'timestamp'> & { id?: string }) => void;
  updateChatMessage: (sessionId: string, messageId: string, content: string) => void;
  updateChatTitle: (sessionId: string, title: string) => void;
  deleteChatSession: (sessionId: string) => void;
  togglePinChat: (sessionId: string) => void;

  // Exam Actions
  addExamResult: (result: Omit<ExamResult, 'id' | 'date'>) => void;
  
  // Bookmark Actions
  addBookmark: (bookmark: Omit<Bookmark, 'id' | 'addedAt'>) => void;
  removeBookmark: (id: string) => void;

  // Recent Activity
  addRecentActivity: (activity: Omit<RecentActivity, 'id' | 'viewedAt'>) => void;

  // Chapter Progress
  toggleChapterComplete: (subjectId: string, chapter: string) => void;
  recordChapterExamResult: (params: {
    subjectId: string;
    subjectName: string;
    chapter: string;
    score: number;
    total: number;
    percentage: number;
    timeTaken: number;
  }) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      chatSessions: {},
      examHistory: [],
      bookmarks: [],
      recentActivity: [],
      badges: [],
      completedChapters: {},
      chapterMastery: {},

      createChatSession: (title, context?: { subject?: string; chapter?: string }) => {
        const id = uuidv4();
        set((state) => ({
          chatSessions: {
            ...state.chatSessions,
            [id]: {
              id,
              title,
              messages: [],
              updatedAt: Date.now(),
              isPinned: false,
              subject: context?.subject,
              chapter: context?.chapter,
            },
          },
        }));
        return id;
      },

      addChatMessage: (sessionId, message) => {
        set((state) => {
          const session = state.chatSessions[sessionId];
          if (!session) return state;

          return {
            chatSessions: {
              ...state.chatSessions,
              [sessionId]: {
                ...session,
                messages: [
                  ...session.messages,
                  { ...message, id: message.id || uuidv4(), timestamp: Date.now() },
                ],
                updatedAt: Date.now(),
              },
            },
          };
        });
      },

      updateChatMessage: (sessionId, messageId, content) => {
        set((state) => {
          const session = state.chatSessions[sessionId];
          if (!session) return state;
          
          return {
            chatSessions: {
              ...state.chatSessions,
              [sessionId]: {
                ...session,
                messages: session.messages.map(msg => 
                  msg.id === messageId ? { ...msg, content } : msg
                ),
                updatedAt: Date.now(),
              }
            }
          }
        });
      },

      updateChatTitle: (sessionId, title) => {
        set((state) => {
          const session = state.chatSessions[sessionId];
          if (!session) return state;
          return {
            chatSessions: {
              ...state.chatSessions,
              [sessionId]: { ...session, title },
            },
          };
        });
      },

      deleteChatSession: (sessionId) => {
        set((state) => {
          const { [sessionId]: _, ...rest } = state.chatSessions;
          return { chatSessions: rest };
        });
      },

      togglePinChat: (sessionId) => {
        set((state) => {
          const session = state.chatSessions[sessionId];
          if (!session) return state;
          return {
            chatSessions: {
              ...state.chatSessions,
              [sessionId]: { ...session, isPinned: !session.isPinned },
            },
          };
        });
      },

      addExamResult: (result) => {
        set((state) => {
          const newHistory = [
            { ...result, id: uuidv4(), date: Date.now() },
            ...state.examHistory,
          ];
          
          let newBadges = [...(state.badges || [])];
          const hasBadge = (id: string) => newBadges.some(b => b.id === id);
          
          if (newHistory.length === 1 && !hasBadge('early_bird')) {
            newBadges.push({ id: 'early_bird', name: 'Early Bird', description: 'Completed your first exam.', icon: 'Award', earnedAt: Date.now() });
          }
          if (newHistory.length === 5 && !hasBadge('quiz_master')) {
            newBadges.push({ id: 'quiz_master', name: 'Quiz Master', description: 'Completed 5 exams.', icon: 'Trophy', earnedAt: Date.now() });
          }
          if (result.percentage === 100 && !hasBadge('perfect_score')) {
            newBadges.push({ id: 'perfect_score', name: 'Perfect Score', description: 'Got 100% on an exam.', icon: 'Star', earnedAt: Date.now() });
          }

          return {
            examHistory: newHistory,
            badges: newBadges
          };
        });
      },

      addBookmark: (bookmark) => {
        set((state) => {
          // Check if it already exists
          const exists = state.bookmarks.find(b => b.url === bookmark.url);
          if (exists) return state;
          
          return {
            bookmarks: [
              { ...bookmark, id: uuidv4(), addedAt: Date.now() },
              ...state.bookmarks,
            ],
          };
        });
      },

      removeBookmark: (id) => {
        set((state) => ({
          bookmarks: state.bookmarks.filter((b) => b.id !== id),
        }));
      },

      addRecentActivity: (activity) => {
        set((state) => {
          // Remove if exists to move to top
          const filtered = state.recentActivity.filter(a => a.url !== activity.url);
          const newActivity = { ...activity, id: uuidv4(), viewedAt: Date.now() };
          
          // Keep only last 20
          const updated = [newActivity, ...filtered].slice(0, 20);
          
          return { recentActivity: updated };
        });
      },

      toggleChapterComplete: (subjectId, chapter) => {
        const key = `${subjectId}:${chapter}`;
        set((state) => {
          const prev = state.completedChapters || {};
          return {
            completedChapters: {
              ...prev,
              [key]: !prev[key],
            },
          };
        });
      },

      recordChapterExamResult: ({ subjectId, subjectName, chapter, score, total, percentage, timeTaken }) => {
        const key = `${subjectId}:${chapter}`;
        set((state) => {
          const prevMastery = state.chapterMastery || {};
          const existing = prevMastery[key];
          const bestPercentage = existing ? Math.max(existing.bestPercentage, percentage) : percentage;
          const bestScore = existing ? Math.max(existing.bestScore, score) : score;
          const mastered = bestPercentage >= 80;

          const updatedMastery: Record<string, ChapterMastery> = {
            ...prevMastery,
            [key]: {
              subjectId,
              subjectName,
              chapter,
              bestScore,
              lastScore: score,
              total,
              bestPercentage,
              lastPercentage: percentage,
              attempts: (existing?.attempts || 0) + 1,
              lastDate: Date.now(),
              mastered,
            },
          };

          const newCompleted = { ...(state.completedChapters || {}) };
          if (mastered) {
            newCompleted[key] = true;
          }

          const newHistory = [
            {
              id: uuidv4(),
              subject: subjectName,
              chapter,
              score,
              total,
              percentage,
              timeTaken,
              date: Date.now(),
              type: 'practice' as const,
            },
            ...state.examHistory,
          ];

          let newBadges = [...(state.badges || [])];
          const hasBadge = (id: string) => newBadges.some((b) => b.id === id);

          if (newHistory.length === 1 && !hasBadge('early_bird')) {
            newBadges.push({
              id: 'early_bird',
              name: 'প্রথম পদক্ষেপ (Early Bird)',
              description: 'প্রথম অধ্যায় মাস্টারি পরীক্ষা সম্পন্ন করেছ।',
              icon: 'Award',
              earnedAt: Date.now(),
            });
          }
          if (mastered && !hasBadge('chapter_master')) {
            newBadges.push({
              id: 'chapter_master',
              name: 'অধ্যায় মাস্টার (80%+)',
              description: 'যেকোনো অধ্যায়ের মাস্টারি পরীক্ষায় 80%+ নম্বর অর্জন করেছ।',
              icon: 'Trophy',
              earnedAt: Date.now(),
            });
          }
          if (percentage === 100 && !hasBadge('perfect_score')) {
            newBadges.push({
              id: 'perfect_score',
              name: '100% পারফেক্ট স্কোর',
              description: 'অধ্যায় মাস্টারি পরীক্ষায় 100% নম্বর পেয়েছ!',
              icon: 'Star',
              earnedAt: Date.now(),
            });
          }

          return {
            chapterMastery: updatedMastery,
            completedChapters: newCompleted,
            examHistory: newHistory,
            badges: newBadges,
          };
        });
      },
    }),
    {
      name: 'ai-ssc-tutor-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
