import { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  Crown,
  Flame,
  Gamepad2,
  Gem,
  Globe,
  Heart,
  Home,
  Infinity as InfinityIcon,
  Palette,
  Trophy,
  User,
} from 'lucide-react';
import type { AppLang, AppTab, AvatarFrame, Lesson, ThemeColor, UserProgress, VoiceAccent } from './types';
import {
  THEME_PRESETS,
  createDefaultProgress,
  getLevelInfo,
  loadProgress,
  recordStudyActivity,
  saveProgress,
} from './utils/storage';
import { getT, LANG_OPTIONS } from './i18n/translations';
import { playTap, setSoundEnabled, setVoiceAccent } from './utils/audio';
import { SplashScreen } from './components/SplashScreen';
import { LearningPath } from './components/LearningPath';
import { LessonPlayer } from './components/LessonPlayer';
import { GamesHub } from './components/GamesHub';
import { VocabHub } from './components/VocabHub';
import { LeaderboardShop } from './components/LeaderboardShop';
import { ProfileView } from './components/ProfileView';
import { DailyQuestsCard } from './components/DailyQuestsCard';
import { BrandLogo } from './components/BrandLogo';
import { UserAvatar } from './components/UserAvatar';
import { ThemePicker } from './components/ThemePicker';
import { AuthModal } from './components/AuthModal';
import { ProModal } from './components/ProModal';

export function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [showSplash, setShowSplash] = useState(true);
  const [tab, setTab] = useState<AppTab>('learn');
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [showThemePop, setShowThemePop] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProModal, setShowProModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const t = getT(progress.language);

  useEffect(() => {
    saveProgress(progress);
    setSoundEnabled(progress.soundEnabled);
    setVoiceAccent(progress.voiceAccent);
    document.documentElement.dataset.theme = progress.darkMode ? 'dark' : 'light';
    document.documentElement.dataset.color = progress.themeColor;
    document.documentElement.lang = progress.language;
    const preset = THEME_PRESETS.find((th) => th.id === progress.themeColor) ?? THEME_PRESETS[0];
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', progress.darkMode ? preset.metaDark : preset.metaLight);
  }, [progress]);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2400);
  }

  function handleSelectThemeColor(color: ThemeColor) {
    const preset = THEME_PRESETS.find((th) => th.id === color);
    setProgress((p) => ({ ...p, themeColor: color }));
    if (preset) showToast(`Đã đổi sang màu ${preset.name}`);
  }

  function handleSelectLanguage(lang: AppLang) {
    const opt = LANG_OPTIONS.find((l) => l.code === lang);
    setProgress((p) => ({ ...p, language: lang }));
    if (opt) showToast(`${opt.flag} ${opt.label}`);
  }

  function handleSelectAccent(accent: VoiceAccent) {
    setProgress((p) => ({ ...p, voiceAccent: accent }));
    showToast(`Giọng đọc: ${accent}`);
  }

  function handleActivatePro(plan: 'trial' | 'monthly' | 'yearly') {
    const days = plan === 'trial' ? 7 : plan === 'monthly' ? 30 : 365;
    const expires = Date.now() + days * 24 * 60 * 60 * 1000;
    setProgress((p) => ({
      ...p,
      isPro: true,
      proPlan: plan,
      proExpiresAt: expires,
      hearts: p.maxHearts,
    }));
    showToast('👑 Đã kích hoạt LingoLee Pro (Tim ∞ · ×2 XP)!');
  }

  function handleCancelPro() {
    setProgress((p) => ({ ...p, isPro: false, proPlan: null, proExpiresAt: null }));
    showToast('Đã chuyển về gói LingoLee Thường.');
  }

  function handleLoseHeart() {
    setProgress((p) => {
      if (p.isPro) return p;
      return {
        ...p,
        hearts: Math.max(0, p.hearts - 1),
        lastHeartTimestamp: Date.now(),
      };
    });
  }

  function handleRefillHearts(): boolean {
    if (progress.isPro || progress.gems < 50) return false;
    setProgress((p) => ({
      ...p,
      gems: p.gems - 50,
      hearts: p.maxHearts,
      lastHeartTimestamp: Date.now(),
    }));
    showToast('Đã hồi đầy 5 tim!');
    return true;
  }

  function handleCompleteLesson(result: {
    lessonId: string;
    accuracy: number;
    xpEarned: number;
    gemsEarned: number;
    bestCombo: number;
    learnedWordIds: string[];
  }) {
    setProgress((prev) => {
      const updated = recordStudyActivity(prev, result.xpEarned, result.gemsEarned, result.bestCombo, true);
      const stars = result.accuracy === 100 ? 3 : result.accuracy >= 80 ? 2 : 1;
      const old = updated.completedLessons[result.lessonId];
      const mergedWords = Array.from(new Set([...updated.masteredWords, ...result.learnedWordIds]));
      return {
        ...updated,
        completedLessons: {
          ...updated.completedLessons,
          [result.lessonId]: {
            stars: Math.max(old?.stars ?? 0, stars),
            bestAccuracy: Math.max(old?.bestAccuracy ?? 0, result.accuracy),
            timesCompleted: (old?.timesCompleted ?? 0) + 1,
          },
        },
        masteredWords: mergedWords,
      };
    });
  }

  function handleFinishBlitz(result: {
    difficulty: 'easy' | 'medium' | 'hard';
    score: number;
    bestCombo: number;
    xpEarned: number;
    gemsEarned: number;
  }) {
    setProgress((prev) => {
      const updated = recordStudyActivity(prev, result.xpEarned, result.gemsEarned, result.bestCombo, false);
      return {
        ...updated,
        highScores: {
          ...updated.highScores,
          [result.difficulty]: Math.max(updated.highScores[result.difficulty], result.score),
        },
      };
    });
  }

  function handleFinishArcade(
    game: 'scramble' | 'quiz' | 'memory',
    result: { score: number; bestCombo: number; xpEarned: number; gemsEarned: number }
  ) {
    setProgress((prev) => {
      const updated = recordStudyActivity(prev, result.xpEarned, result.gemsEarned, result.bestCombo, false);
      return {
        ...updated,
        highScores: {
          ...updated.highScores,
          [game]: Math.max(updated.highScores[game] ?? 0, result.score),
        },
      };
    });
  }

  function handleMarkWord(wordId: string, mastered: boolean) {
    setProgress((p) => {
      const masteredWords = mastered
        ? Array.from(new Set([...p.masteredWords, wordId]))
        : p.masteredWords.filter((id) => id !== wordId);
      const reviewWords = !mastered
        ? Array.from(new Set([...p.reviewWords, wordId]))
        : p.reviewWords.filter((id) => id !== wordId);
      return { ...p, masteredWords, reviewWords };
    });
  }

  function handleClaimQuest(questId: string, gemReward: number) {
    setProgress((p) => {
      if (p.dailyQuest.claimedIds.includes(questId)) return p;
      return {
        ...p,
        gems: p.gems + gemReward,
        dailyQuest: {
          ...p.dailyQuest,
          claimedIds: [...p.dailyQuest.claimedIds, questId],
        },
      };
    });
    showToast(`Nhận thưởng +${gemReward} Kim cương!`);
  }

  function handleBuyFreeze() {
    if (progress.gems < 80 || progress.streakFreezes >= 3) return;
    setProgress((p) => ({ ...p, gems: p.gems - 80, streakFreezes: p.streakFreezes + 1 }));
    showToast('Đã mua 1 Đóng băng Streak!');
  }

  function handleBuyOrEquipFrame(frame: AvatarFrame, price: number) {
    setProgress((p) => {
      const owned = p.isPro || p.ownedFrames.includes(frame);
      if (!owned) {
        if (p.gems < price) return p;
        return {
          ...p,
          gems: p.gems - price,
          ownedFrames: [...p.ownedFrames, frame],
          equippedFrame: frame,
        };
      }
      return { ...p, equippedFrame: frame };
    });
    showToast(price > 0 ? 'Đã mở khóa Khung Avatar VIP!' : 'Đã đổi Khung Avatar!');
  }

  const lvl = getLevelInfo(progress.xp);
  const navItems: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: 'learn', label: t.navLearn, icon: <Home size={22} /> },
    { id: 'games', label: t.navGames, icon: <Gamepad2 size={22} /> },
    { id: 'vocab', label: t.navVocab, icon: <BookOpen size={22} /> },
    { id: 'league', label: t.navLeague, icon: <Trophy size={22} /> },
    { id: 'profile', label: t.navProfile, icon: <User size={22} /> },
  ];

  const currentLangOpt = LANG_OPTIONS.find((l) => l.code === progress.language) ?? LANG_OPTIONS[0];

  return (
    <>
      {showSplash && <SplashScreen lang={progress.language} onDone={() => setShowSplash(false)} />}

      <div className="lp-shell">
        {/* ==================== SIDEBAR TRÁI (MÁY TÍNH) ==================== */}
        <aside className="lp-sidebar">
          <div className="lp-brand" onClick={() => setTab('learn')}>
            <BrandLogo size={38} />
            <span className="lp-brand-text">LingoLee</span>
          </div>

          <nav className="lp-nav">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`lp-nav-btn ${tab === item.id ? 'active' : ''}`}
                onClick={() => { playTap(); setTab(item.id); }}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          {/* Đổi màu & ngôn ngữ nhanh ngay trên sidebar */}
          <div className="side-theme-bar">
            <div className="st-head">
              <span><Palette size={14} /> {t.changeColor}</span>
              <div style={{ display: 'flex', gap: 5 }}>
                <button
                  type="button"
                  className="st-dark-pill"
                  onClick={() => {
                    playTap();
                    const idx = LANG_OPTIONS.findIndex((l) => l.code === progress.language);
                    const next = LANG_OPTIONS[(idx + 1) % LANG_OPTIONS.length];
                    handleSelectLanguage(next.code);
                  }}
                  title="Đổi ngôn ngữ nhanh"
                >
                  {currentLangOpt.flag} {currentLangOpt.short}
                </button>
                <button
                  type="button"
                  className="st-dark-pill"
                  onClick={() => {
                    playTap();
                    setProgress((p) => ({ ...p, darkMode: !p.darkMode }));
                  }}
                >
                  {progress.darkMode ? t.light : t.dark}
                </button>
              </div>
            </div>
            <div className="st-dots">
              {THEME_PRESETS.map((preset) => {
                const active = progress.themeColor === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    className={`st-dot ${active ? 'active' : ''}`}
                    style={{ background: preset.swatch }}
                    onClick={() => {
                      playTap();
                      handleSelectThemeColor(preset.id);
                    }}
                    title={preset.name}
                    aria-label={preset.name}
                  >
                    {active && <Check size={12} strokeWidth={3.4} color="#fff" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Thẻ tài khoản + cấp độ */}
          <button
            type="button"
            className="lp-side-lvl side-user-btn"
            onClick={() => {
              playTap();
              setShowAuthModal(true);
            }}
          >
            <div className="su-row">
              <UserAvatar
                name={progress.userName}
                avatarUrl={progress.avatarUrl}
                size={34}
                frame={progress.equippedFrame}
                isPro={progress.isPro}
              />
              <div className="su-meta">
                <b>
                  {progress.userName}
                  {progress.isPro && <Crown size={12} color="#F59E0B" fill="#F59E0B" style={{ marginLeft: 4 }} />}
                </b>
                <span>{t.level} {lvl.level} · {progress.xp} XP</span>
              </div>
            </div>
            <div className="qi-track" style={{ marginTop: 8 }}>
              <div className="qi-fill" style={{ width: `${lvl.pct}%`, background: 'var(--brand-grad)' }} />
            </div>
          </button>
        </aside>

        {/* ==================== TOP BAR DI ĐỘNG ==================== */}
        <header className="lp-mobile-top">
          <div className="mt-brand" onClick={() => setTab('learn')}>
            <BrandLogo size={29} />
            <span>LingoLee</span>
          </div>
          <div className="status-pills">
            <button
              type="button"
              className="mt-palette-btn"
              onClick={() => {
                playTap();
                const idx = LANG_OPTIONS.findIndex((l) => l.code === progress.language);
                const next = LANG_OPTIONS[(idx + 1) % LANG_OPTIONS.length];
                handleSelectLanguage(next.code);
              }}
              aria-label="Đổi ngôn ngữ"
              title="Đổi ngôn ngữ"
            >
              <Globe size={15} />
            </button>
            <button
              type="button"
              className={`mt-palette-btn ${showThemePop ? 'active' : ''}`}
              onClick={() => {
                playTap();
                setShowThemePop((v) => !v);
              }}
              aria-label="Đổi màu giao diện"
              title="Đổi màu giao diện"
            >
              <Palette size={15} />
            </button>
            <span className="sp streak"><Flame size={16} fill="currentColor" /> {progress.streak}</span>
            <span className="sp gems"><Gem size={15} /> {progress.gems}</span>
            <span className="sp hearts">
              <Heart size={16} fill="currentColor" />
              {progress.isPro ? <InfinityIcon size={15} /> : progress.hearts}
            </span>
          </div>

          {showThemePop && (
            <div className="theme-popover page-enter">
              <ThemePicker
                compact
                themeColor={progress.themeColor}
                darkMode={progress.darkMode}
                onSelectColor={(c) => {
                  handleSelectThemeColor(c);
                  setShowThemePop(false);
                }}
                onToggleDark={() => setProgress((p) => ({ ...p, darkMode: !p.darkMode }))}
              />
            </div>
          )}
        </header>

        {/* ==================== NỘI DUNG CHÍNH ==================== */}
        <main className="lp-center" onClick={() => showThemePop && setShowThemePop(false)}>
          {tab === 'learn' && <LearningPath progress={progress} onStartLesson={(l) => setActiveLesson(l)} />}
          {tab === 'games' && (
            <GamesHub
              progress={progress}
              onFinishBlitz={handleFinishBlitz}
              onFinishArcade={handleFinishArcade}
            />
          )}
          {tab === 'vocab' && <VocabHub progress={progress} onMarkWord={handleMarkWord} />}
          {tab === 'league' && (
            <LeaderboardShop
              progress={progress}
              onBuyHeartRefill={handleRefillHearts}
              onBuyFreeze={handleBuyFreeze}
              onBuyOrEquipFrame={handleBuyOrEquipFrame}
            />
          )}
          {tab === 'profile' && (
            <ProfileView
              progress={progress}
              onUpdateName={(name) => setProgress((p) => ({ ...p, userName: name }))}
              onUploadAvatar={(url) => {
                setProgress((p) => ({ ...p, avatarUrl: url }));
                showToast(url ? 'Đã cập nhật ảnh đại diện mới!' : 'Đã gỡ ảnh đại diện.');
              }}
              onUploadError={(msg) => showToast(msg)}
              onOpenAuth={() => setShowAuthModal(true)}
              onOpenPro={() => setShowProModal(true)}
              onToggleDark={() => setProgress((p) => ({ ...p, darkMode: !p.darkMode }))}
              onSelectThemeColor={handleSelectThemeColor}
              onSelectLanguage={handleSelectLanguage}
              onSelectAccent={handleSelectAccent}
              onToggleSound={() => setProgress((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
              onSetDailyGoal={(xp) => setProgress((p) => ({ ...p, dailyGoalXp: xp }))}
              onClaimQuest={handleClaimQuest}
              onResetAll={() => {
                const keepAcc = {
                  accountId: progress.accountId,
                  accountEmail: progress.accountEmail,
                  userName: progress.accountId ? progress.userName : 'Người chơi mới',
                  avatarUrl: progress.accountId ? progress.avatarUrl : null,
                };
                setProgress({ ...createDefaultProgress(), ...keepAcc });
                showToast('Đã đặt lại tiến trình học.');
              }}
            />
          )}
        </main>

        {/* ==================== CỘT PHẢI (MÁY TÍNH) ==================== */}
        <aside className="lp-right">
          <div className="desktop-status">
            <span className="sp streak" title="Chuỗi ngày"><Flame size={19} fill="currentColor" /> {progress.streak}</span>
            <span className="sp gems" title="Kim cương"><Gem size={18} /> {progress.gems}</span>
            <span className="sp hearts" title={progress.isPro ? 'Tim vô hạn PRO' : 'Tim'}>
              <Heart size={19} fill="currentColor" />
              {progress.isPro ? <InfinityIcon size={18} /> : progress.hearts}
            </span>
          </div>

          <DailyQuestsCard progress={progress} onClaimQuest={handleClaimQuest} />

          <div className="side-card promo-blitz">
            <div className="pb-top">
              <div>
                <h3>{t.promoTitle}</h3>
                <p className="muted">{t.promoDesc}</p>
              </div>
              <Gamepad2 size={30} color="var(--brand)" />
            </div>
            <button type="button" className="duo-btn brand full sm" onClick={() => { playTap(); setTab('games'); }}>
              {t.promoCta}
            </button>
          </div>

          {!progress.isPro && (
            <div className="side-card promo-pro-mini">
              <div className="pb-top">
                <div>
                  <h3 style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Crown size={17} color="#F59E0B" fill="#F59E0B" /> LingoLee Pro
                  </h3>
                  <p className="muted">Tim ∞ · ×2 XP · Mở toàn bộ khung VIP</p>
                </div>
              </div>
              <button type="button" className="duo-btn gold full sm" onClick={() => { playTap(); setShowProModal(true); }}>
                DÙNG THỬ MIỄN PHÍ
              </button>
            </div>
          )}
        </aside>

        {/* ==================== MENU DƯỚI ĐÁY (IPHONE) ==================== */}
        <nav className="lp-bottom-nav" aria-label="Menu chính">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`bn-item ${tab === item.id ? 'active' : ''}`}
              onClick={() => { playTap(); setTab(item.id); }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* ==================== MÀN HÌNH HỌC TOÀN MÀN HÌNH ==================== */}
      {activeLesson && (
        <LessonPlayer
          lesson={activeLesson}
          hearts={progress.hearts}
          gems={progress.gems}
          isPro={progress.isPro}
          userName={progress.userName}
          avatarUrl={progress.avatarUrl}
          frame={progress.equippedFrame}
          onLoseHeart={handleLoseHeart}
          onRefillHearts={handleRefillHearts}
          onComplete={handleCompleteLesson}
          onExit={() => setActiveLesson(null)}
        />
      )}

      {showAuthModal && (
        <AuthModal
          currentProgress={progress}
          onAuthComplete={(nextProgress, msg) => {
            setProgress(nextProgress);
            showToast(msg);
          }}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      {showProModal && (
        <ProModal
          isPro={progress.isPro}
          proPlan={progress.proPlan}
          proExpiresAt={progress.proExpiresAt}
          onActivatePro={handleActivatePro}
          onCancelPro={handleCancelPro}
          onClose={() => setShowProModal(false)}
        />
      )}

      {toast && <div className="lp-toast">{toast}</div>}
    </>
  );
}

export default App;
