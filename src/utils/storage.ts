import type { AppLang, AvatarFrame, ThemeColor, UserAccount, UserProgress, VoiceAccent } from '../types';

const GUEST_STORAGE_KEY = 'lingolee_progress_v1';
const LEGACY_STORAGE_KEY = 'lingopop_progress_v1';
const ACCOUNTS_KEY = 'lingolee_accounts_v1';
const ACTIVE_ACCOUNT_KEY = 'lingolee_active_account_v1';
const HEART_REGEN_MS = 15 * 60 * 1000;

export interface ThemePreset {
  id: ThemeColor;
  name: string;
  swatch: string;
  accent: string;
  metaLight: string;
  metaDark: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'violet',
    name: 'Tím Ngân Hà',
    swatch: 'linear-gradient(135deg, #6366F1, #8B5CF6, #EC4899)',
    accent: '#6366F1',
    metaLight: '#F8F7FF',
    metaDark: '#0F1021',
  },
  {
    id: 'ocean',
    name: 'Xanh Đại Dương',
    swatch: 'linear-gradient(135deg, #0284C7, #0EA5E9, #06B6D4)',
    accent: '#0EA5E9',
    metaLight: '#F4FAFF',
    metaDark: '#0B1623',
  },
  {
    id: 'sunset',
    name: 'Hoàng Hôn Cam',
    swatch: 'linear-gradient(135deg, #EA580C, #F97316, #F43F5E)',
    accent: '#F97316',
    metaLight: '#FFF9F5',
    metaDark: '#1C1210',
  },
  {
    id: 'rose',
    name: 'Hồng Sakura',
    swatch: 'linear-gradient(135deg, #E11D48, #EC4899, #A855F7)',
    accent: '#EC4899',
    metaLight: '#FFF6F9',
    metaDark: '#1E1019',
  },
  {
    id: 'amber',
    name: 'Vàng Hổ Phách',
    swatch: 'linear-gradient(135deg, #D97706, #F59E0B, #EA580C)',
    accent: '#F59E0B',
    metaLight: '#FFFDF4',
    metaDark: '#1B160C',
  },
  {
    id: 'obsidian',
    name: 'Xám Tối Giản',
    swatch: 'linear-gradient(135deg, #334155, #475569, #0F172A)',
    accent: '#475569',
    metaLight: '#F8FAFC',
    metaDark: '#0F172A',
  },
];

export interface ShopFrameDef {
  id: AvatarFrame;
  name: string;
  desc: string;
  price: number;
  previewGrad: string;
}

export const SHOP_FRAMES: ShopFrameDef[] = [
  { id: 'neon', name: 'Viền Neon Xanh', desc: 'Ánh sáng công nghệ nổi bật quanh ảnh', price: 80, previewGrad: 'linear-gradient(135deg, #06B6D4, #3B82F6)' },
  { id: 'fire', name: 'Hào quang Lửa', desc: 'Rực cháy phong độ chuỗi ngày Streak', price: 110, previewGrad: 'linear-gradient(135deg, #F97316, #EF4444)' },
  { id: 'aurora', name: 'Cực quang Tím', desc: 'Hiệu ứng dải màu chuyển sắc sang trọng', price: 150, previewGrad: 'linear-gradient(135deg, #8B5CF6, #EC4899, #06B6D4)' },
  { id: 'gold', name: 'Vương miện Vàng', desc: 'Khung vàng kèm vương miện nhà vô địch', price: 220, previewGrad: 'linear-gradient(135deg, #FDE047, #F59E0B, #B45309)' },
  { id: 'diamond', name: 'Hào quang Kim Cương', desc: 'Đẳng cấp cao nhất trên Bảng xếp hạng', price: 320, previewGrad: 'linear-gradient(135deg, #38BDF8, #818CF8, #F472B6)' },
];

export function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function yesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function simpleHash(str: string): string {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function progressKeyFor(accountId: string | null): string {
  return accountId ? `lingolee_progress_acc_${accountId}` : GUEST_STORAGE_KEY;
}

export function getActiveAccountId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_ACCOUNT_KEY) || null;
  } catch {
    return null;
  }
}

export function setActiveAccountId(accountId: string | null) {
  try {
    if (accountId) localStorage.setItem(ACTIVE_ACCOUNT_KEY, accountId);
    else localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
  } catch {
    // ignore
  }
}

export function listAccounts(): UserAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UserAccount[]) : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: UserAccount[]) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore
  }
}

export function updateAccountProfile(accountId: string, patch: { name?: string; avatarUrl?: string | null }) {
  const accounts = listAccounts();
  const next = accounts.map((a) => (a.id === accountId ? { ...a, ...patch } : a));
  saveAccounts(next);
}

export function registerAccount(input: {
  name: string;
  email: string;
  password: string;
  avatarUrl: string | null;
  carryGuestProgress?: UserProgress;
}): { ok: true; account: UserAccount; progress: UserProgress } | { ok: false; error: string } {
  const cleanName = input.name.trim();
  const cleanEmail = input.email.trim().toLowerCase();
  if (cleanName.length < 2) return { ok: false, error: 'Tên hiển thị cần ít nhất 2 ký tự.' };
  if (cleanEmail.length < 4) return { ok: false, error: 'Vui lòng nhập Email hoặc SĐT hợp lệ.' };
  if (input.password.length < 4) return { ok: false, error: 'Mật khẩu cần tối thiểu 4 ký tự.' };

  const accounts = listAccounts();
  if (accounts.some((a) => a.email === cleanEmail)) {
    return { ok: false, error: 'Email / SĐT này đã được đăng ký. Hãy chuyển sang Đăng nhập!' };
  }

  const account: UserAccount = {
    id: `acc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    email: cleanEmail,
    name: cleanName,
    passwordHash: simpleHash(input.password),
    avatarUrl: input.avatarUrl,
    createdAt: Date.now(),
  };

  saveAccounts([account, ...accounts]);
  setActiveAccountId(account.id);

  const base = input.carryGuestProgress && !input.carryGuestProgress.accountId
    ? { ...input.carryGuestProgress }
    : createDefaultProgress();

  const nextProgress: UserProgress = {
    ...base,
    userName: cleanName,
    avatarUrl: input.avatarUrl ?? base.avatarUrl,
    accountId: account.id,
    accountEmail: cleanEmail,
  };
  saveProgress(nextProgress);
  return { ok: true, account, progress: nextProgress };
}

export function loginAccount(
  email: string,
  password: string
): { ok: true; account: UserAccount; progress: UserProgress } | { ok: false; error: string } {
  const cleanEmail = email.trim().toLowerCase();
  const accounts = listAccounts();
  const found = accounts.find((a) => a.email === cleanEmail);
  if (!found) return { ok: false, error: 'Không tìm thấy tài khoản này.' };
  if (found.passwordHash !== simpleHash(password)) {
    return { ok: false, error: 'Mật khẩu chưa chính xác.' };
  }
  setActiveAccountId(found.id);
  const loaded = loadProgressForAccount(found.id, found);
  return { ok: true, account: found, progress: loaded };
}

export function switchSavedAccount(accountId: string): UserProgress | null {
  const found = listAccounts().find((a) => a.id === accountId);
  if (!found) return null;
  setActiveAccountId(found.id);
  return loadProgressForAccount(found.id, found);
}

export function removeSavedAccount(accountId: string) {
  const next = listAccounts().filter((a) => a.id !== accountId);
  saveAccounts(next);
  try {
    localStorage.removeItem(progressKeyFor(accountId));
    if (getActiveAccountId() === accountId) {
      setActiveAccountId(null);
    }
  } catch {
    // ignore
  }
}

export function logoutToGuest(): UserProgress {
  setActiveAccountId(null);
  return loadProgressForAccount(null);
}

export function createDefaultProgress(): UserProgress {
  return {
    userName: 'Người chơi mới',
    avatarUrl: null,
    accountId: null,
    accountEmail: null,
    isPro: false,
    proPlan: null,
    proExpiresAt: null,
    xp: 0,
    weeklyXp: 0,
    gems: 120,
    hearts: 5,
    maxHearts: 5,
    lastHeartTimestamp: Date.now(),
    streak: 0,
    lastStudyDate: null,
    streakFreezes: 1,
    studyHistory: [],
    completedLessons: {},
    masteredWords: [],
    reviewWords: [],
    ownedFrames: ['none'],
    equippedFrame: 'none',
    highScores: { easy: 0, medium: 0, hard: 0, scramble: 0, quiz: 0, memory: 0 },
    dailyQuest: {
      date: todayKey(),
      xpEarned: 0,
      lessonsCompleted: 0,
      bestCombo: 0,
      claimedIds: [],
    },
    dailyGoalXp: 50,
    soundEnabled: true,
    darkMode: false,
    themeColor: 'violet',
    language: 'vi',
    voiceAccent: 'en-US',
  };
}

export function loadProgressForAccount(accountId: string | null, account?: UserAccount): UserProgress {
  const def = createDefaultProgress();
  try {
    const key = progressKeyFor(accountId);
    const raw =
      localStorage.getItem(key) ??
      (!accountId ? localStorage.getItem(LEGACY_STORAGE_KEY) : null);

    if (!raw) {
      if (account) {
        return {
          ...def,
          userName: account.name,
          avatarUrl: account.avatarUrl,
          accountId: account.id,
          accountEmail: account.email,
        };
      }
      return def;
    }

    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const validTheme = THEME_PRESETS.some((t) => t.id === parsed.themeColor)
      ? (parsed.themeColor as ThemeColor)
      : def.themeColor;
    const validLang: AppLang = (['vi', 'en', 'ja', 'ko', 'zh'] as AppLang[]).includes(parsed.language as AppLang)
      ? (parsed.language as AppLang)
      : def.language;
    const validAccent: VoiceAccent = (['en-US', 'en-GB', 'en-AU'] as VoiceAccent[]).includes(parsed.voiceAccent as VoiceAccent)
      ? (parsed.voiceAccent as VoiceAccent)
      : def.voiceAccent;

    const merged: UserProgress = {
      ...def,
      ...parsed,
      accountId: accountId ?? parsed.accountId ?? null,
      accountEmail: account?.email ?? parsed.accountEmail ?? null,
      themeColor: validTheme,
      language: validLang,
      voiceAccent: validAccent,
      ownedFrames: Array.isArray(parsed.ownedFrames) && parsed.ownedFrames.length > 0 ? parsed.ownedFrames : ['none'],
      equippedFrame: parsed.equippedFrame ?? 'none',
      highScores: { ...def.highScores, ...(parsed.highScores || {}) },
      dailyQuest: parsed.dailyQuest?.date === todayKey()
        ? { ...def.dailyQuest, ...parsed.dailyQuest }
        : def.dailyQuest,
    };

    // Kiểm tra hết hạn Pro nếu có
    if (merged.isPro && merged.proExpiresAt && Date.now() > merged.proExpiresAt) {
      merged.isPro = false;
      merged.proPlan = null;
      merged.proExpiresAt = null;
    }

    if (merged.hearts < merged.maxHearts) {
      const elapsed = Date.now() - (merged.lastHeartTimestamp || Date.now());
      const gained = Math.floor(elapsed / HEART_REGEN_MS);
      if (gained > 0) {
        merged.hearts = Math.min(merged.maxHearts, merged.hearts + gained);
        merged.lastHeartTimestamp = Date.now();
      }
    }

    const today = todayKey();
    const yest = yesterdayKey();
    if (merged.lastStudyDate && merged.lastStudyDate !== today && merged.lastStudyDate !== yest) {
      if (merged.streakFreezes > 0 && merged.streak > 0) {
        merged.streakFreezes -= 1;
        merged.lastStudyDate = yest;
      } else {
        merged.streak = 0;
      }
    }

    return merged;
  } catch {
    return def;
  }
}

export function loadProgress(): UserProgress {
  const activeId = getActiveAccountId();
  const found = activeId ? listAccounts().find((a) => a.id === activeId) : undefined;
  return loadProgressForAccount(found ? found.id : null, found);
}

export function saveProgress(p: UserProgress) {
  try {
    localStorage.setItem(progressKeyFor(p.accountId), JSON.stringify(p));
    if (p.accountId) {
      updateAccountProfile(p.accountId, { name: p.userName, avatarUrl: p.avatarUrl });
    }
  } catch {
    // ignore storage quota errors
  }
}

export function getLevelInfo(xp: number): { level: number; current: number; needed: number; pct: number } {
  let level = 1;
  let remaining = xp;
  let needed = 100;
  while (remaining >= needed && level < 50) {
    remaining -= needed;
    level += 1;
    needed = 100 + (level - 1) * 40;
  }
  return { level, current: remaining, needed, pct: Math.min(100, Math.round((remaining / needed) * 100)) };
}

export function recordStudyActivity(p: UserProgress, xpDelta: number, gemDelta: number, bestCombo = 0, lessonCompleted = false): UserProgress {
  const mult = p.isPro ? 2 : 1;
  const finalXp = xpDelta * mult;
  const finalGems = gemDelta * mult;
  const today = todayKey();
  const yest = yesterdayKey();

  let newStreak = p.streak;
  if (p.lastStudyDate !== today) {
    if (p.lastStudyDate === yest || p.streak === 0) {
      newStreak = p.streak + 1;
    } else {
      newStreak = 1;
    }
  }

  const history = p.studyHistory.includes(today)
    ? p.studyHistory
    : [...p.studyHistory.slice(-29), today];

  const dq = p.dailyQuest.date === today
    ? p.dailyQuest
    : { date: today, xpEarned: 0, lessonsCompleted: 0, bestCombo: 0, claimedIds: [] };

  return {
    ...p,
    xp: p.xp + finalXp,
    weeklyXp: p.weeklyXp + finalXp,
    gems: p.gems + finalGems,
    streak: newStreak,
    lastStudyDate: today,
    studyHistory: history,
    dailyQuest: {
      ...dq,
      xpEarned: dq.xpEarned + finalXp,
      lessonsCompleted: dq.lessonsCompleted + (lessonCompleted ? 1 : 0),
      bestCombo: Math.max(dq.bestCombo, bestCombo),
    },
  };
}
