import { useState } from 'react';
import {
  BookOpen,
  Check,
  Crown,
  Flame,
  Globe,
  LogIn,
  Moon,
  Palette,
  RotateCcw,
  Sparkles,
  Sun,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { ALL_WORDS } from '../data/curriculum';
import type { AppLang, ThemeColor, UserProgress, VoiceAccent } from '../types';
import { getLevelInfo } from '../utils/storage';
import { getT, LANG_OPTIONS } from '../i18n/translations';
import { UserAvatar } from './UserAvatar';
import { DailyQuestsCard } from './DailyQuestsCard';
import { ThemePicker } from './ThemePicker';
import { playTap, speakEnglish } from '../utils/audio';

interface ProfileViewProps {
  progress: UserProgress;
  onUpdateName: (name: string) => void;
  onUploadAvatar: (dataUrl: string | null) => void;
  onUploadError: (msg: string) => void;
  onOpenAuth: () => void;
  onOpenPro: () => void;
  onToggleDark: () => void;
  onSelectThemeColor: (color: ThemeColor) => void;
  onSelectLanguage: (lang: AppLang) => void;
  onSelectAccent: (accent: VoiceAccent) => void;
  onToggleSound: () => void;
  onSetDailyGoal: (xp: number) => void;
  onClaimQuest: (questId: string, gemReward: number) => void;
  onResetAll: () => void;
}

const ACCENTS: { code: VoiceAccent; label: string; sample: string }[] = [
  { code: 'en-US', label: '🇺🇸 Anh – Mỹ (US)', sample: 'Welcome to LingoLee!' },
  { code: 'en-GB', label: '🇬🇧 Anh – Anh (UK)', sample: 'Brilliant job today!' },
  { code: 'en-AU', label: '🇦🇺 Anh – Úc (AU)', sample: 'Good day, mate!' },
];

export function ProfileView({
  progress,
  onUpdateName,
  onUploadAvatar,
  onUploadError,
  onOpenAuth,
  onOpenPro,
  onToggleDark,
  onSelectThemeColor,
  onSelectLanguage,
  onSelectAccent,
  onToggleSound,
  onSetDailyGoal,
  onClaimQuest,
  onResetAll,
}: ProfileViewProps) {
  const t = getT(progress.language);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(progress.userName);
  const [confirmReset, setConfirmReset] = useState(false);

  const lvl = getLevelInfo(progress.xp);
  const bestGameScore = Math.max(
    progress.highScores.easy,
    progress.highScores.medium,
    progress.highScores.hard,
    progress.highScores.scramble ?? 0,
    progress.highScores.quiz ?? 0,
    progress.highScores.memory ?? 0
  );

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const labels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    return { key, label: labels[d.getDay()], active: progress.studyHistory.includes(key) };
  });

  function saveName() {
    const clean = nameInput.trim();
    if (clean) onUpdateName(clean);
    setEditingName(false);
  }

  return (
    <div className="profile-wrap page-enter">
      {/* ---------- Thẻ hồ sơ + Tải ảnh đại diện thật + Tài khoản ---------- */}
      <section className="profile-hero">
        <div className="ph-avatar">
          <UserAvatar
            name={progress.userName}
            avatarUrl={progress.avatarUrl}
            size={88}
            frame={progress.equippedFrame}
            isPro={progress.isPro}
            editable
            onUploadPhoto={(url) => onUploadAvatar(url)}
            onUploadError={onUploadError}
          />
          <span className="lvl-pill">{t.level} {lvl.level}</span>
          {progress.avatarUrl && (
            <button
              type="button"
              className="rm-photo-btn"
              onClick={() => {
                playTap();
                onUploadAvatar(null);
              }}
            >
              <Trash2 size={12} /> Xóa ảnh
            </button>
          )}
        </div>

        <div className="ph-info">
          {editingName ? (
            <div className="name-edit-row">
              <input
                className="name-input"
                value={nameInput}
                maxLength={24}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveName()}
              />
              <button type="button" className="duo-btn brand sm" onClick={saveName}>{t.profileSave}</button>
            </div>
          ) : (
            <div className="name-row">
              <h1>
                {progress.userName}
                {progress.isPro && <span className="pro-chip">PRO</span>}
              </h1>
              <button type="button" className="link-btn" onClick={() => { setNameInput(progress.userName); setEditingName(true); }}>
                {t.profileChangeName}
              </button>
            </div>
          )}

          <div className="acc-status-row">
            <span className="muted" style={{ fontSize: '0.82rem' }}>
              {progress.accountEmail ? `${t.profileSignedIn}: ${progress.accountEmail}` : t.profileGuest}
            </span>
            <button type="button" className="duo-btn ghost xs" onClick={() => { playTap(); onOpenAuth(); }}>
              <LogIn size={14} /> {progress.accountId ? 'Chuyển / Đăng xuất' : t.profileLoginBtn}
            </button>
          </div>

          <div className="lvl-bar-wrap">
            <div className="lvl-bar-head">
              <span>{t.level} {lvl.level + 1}</span>
              <b>{lvl.current} / {lvl.needed} XP</b>
            </div>
            <div className="qi-track lg">
              <div className="qi-fill" style={{ width: `${lvl.pct}%`, background: 'var(--brand-grad)' }} />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- 4 Chỉ số ---------- */}
      <div className="stats-grid">
        <div className="stat-box">
          <Flame size={22} color="#F97316" fill="#F97316" />
          <b>{t.streakDays(progress.streak)}</b>
          <span>{t.statStreak}</span>
        </div>
        <div className="stat-box">
          <Zap size={22} color="#F59E0B" fill="#F59E0B" />
          <b>{progress.xp} XP</b>
          <span>{t.statXp}</span>
        </div>
        <div className="stat-box">
          <BookOpen size={22} color="#0EA5E9" />
          <b>{progress.masteredWords.length}/{ALL_WORDS.length}</b>
          <span>{t.statMastered}</span>
        </div>
        <div className="stat-box">
          <Trophy size={22} color="var(--brand)" />
          <b>{bestGameScore}</b>
          <span>{t.statBestGame}</span>
        </div>
      </div>

      {/* ---------- Lịch 7 ngày ---------- */}
      <section className="side-card">
        <div className="sc-head">
          <h3>{t.activity7d}</h3>
          <span className="streak-tag"><Flame size={15} fill="currentColor" /> {t.streakDays(progress.streak)}</span>
        </div>
        <div className="week-dots">
          {last7Days.map((d) => (
            <div key={d.key} className={`wd-item ${d.active ? 'on' : ''}`}>
              <div className="wd-circle">
                {d.active ? <Check size={16} strokeWidth={3} /> : null}
              </div>
              <span>{d.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Nhiệm vụ ngày trên mobile */}
      <div className="mobile-only-block">
        <DailyQuestsCard progress={progress} onClaimQuest={onClaimQuest} />
      </div>

      {/* ---------- Thẻ LingoLee Pro (Hoạt động thật!) ---------- */}
      <section className="pro-card">
        <div className="pro-badge"><Crown size={14} /> {progress.isPro ? 'LINGOLEE PRO · ĐANG BẬT' : 'LINGOLEE PRO'}</div>
        <h3>{progress.isPro ? t.proActiveTitle : t.proTitle}</h3>
        <ul className="pro-perks">
          <li><Sparkles size={15} /> Tim vô hạn (∞) — học sai không mất tim</li>
          <li><Sparkles size={15} /> Nhận ×2 XP &amp; Kim cương mọi bài học và trò chơi</li>
          <li><Sparkles size={15} /> Mở miễn phí toàn bộ 5 Khung Avatar VIP</li>
        </ul>
        <button type="button" className="duo-btn pro-btn full" onClick={() => { playTap(); onOpenPro(); }}>
          {progress.isPro ? t.proManageCta : t.proCta}
        </button>
      </section>

      {/* ---------- Đổi 5 ngôn ngữ hiển thị & 3 giọng đọc tiếng Anh ---------- */}
      <section className="side-card settings-box">
        <div className="sc-head" style={{ marginBottom: 4 }}>
          <h3 style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Globe size={19} color="var(--brand)" /> {t.langSection}
          </h3>
          <span className="muted" style={{ fontSize: '0.8rem' }}>5 ngôn ngữ</span>
        </div>
        <div className="lang-grid">
          {LANG_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              className={`lang-pill ${progress.language === opt.code ? 'active' : ''}`}
              onClick={() => {
                playTap();
                onSelectLanguage(opt.code);
              }}
            >
              <span>{opt.flag}</span>
              <b>{opt.label}</b>
            </button>
          ))}
        </div>

        <div className="sc-head" style={{ marginTop: 8, marginBottom: 4 }}>
          <h3 style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Volume2 size={18} color="var(--brand)" /> {t.accentSection}
          </h3>
        </div>
        <div className="accent-row">
          {ACCENTS.map((ac) => (
            <button
              key={ac.code}
              type="button"
              className={`lang-pill ${progress.voiceAccent === ac.code ? 'active' : ''}`}
              onClick={() => {
                onSelectAccent(ac.code);
                window.setTimeout(() => speakEnglish(ac.sample), 80);
              }}
            >
              <b>{ac.label}</b>
            </button>
          ))}
        </div>
      </section>

      {/* ---------- Đổi màu giao diện cá nhân ---------- */}
      <section className="side-card settings-box">
        <div className="sc-head" style={{ marginBottom: 4 }}>
          <h3 style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Palette size={19} color="var(--brand)" /> {t.themeSection}
          </h3>
          <span className="muted" style={{ fontSize: '0.8rem' }}>{t.stylesCount}</span>
        </div>
        <ThemePicker
          themeColor={progress.themeColor}
          darkMode={progress.darkMode}
          onSelectColor={onSelectThemeColor}
          onToggleDark={onToggleDark}
        />
      </section>

      {/* ---------- Cài đặt ---------- */}
      <section className="side-card settings-box">
        <h3>{t.settingsTitle}</h3>

        <div className="set-row">
          <div className="set-left">
            {progress.darkMode ? <Moon size={19} color="var(--brand)" /> : <Sun size={19} color="#F97316" />}
            <span>{t.darkMode}</span>
          </div>
          <button
            type="button"
            className={`toggle-sw ${progress.darkMode ? 'on' : ''}`}
            onClick={() => { playTap(); onToggleDark(); }}
            aria-label="Toggle Dark Mode"
          >
            <span />
          </button>
        </div>

        <div className="set-row">
          <div className="set-left">
            {progress.soundEnabled ? <Volume2 size={19} color="#0EA5E9" /> : <VolumeX size={19} color="var(--text-3)" />}
            <span>{t.soundFx}</span>
          </div>
          <button
            type="button"
            className={`toggle-sw ${progress.soundEnabled ? 'on' : ''}`}
            onClick={onToggleSound}
            aria-label="Toggle Sound"
          >
            <span />
          </button>
        </div>

        <div className="set-row wrap">
          <div className="set-left">
            <Zap size={19} color="#F59E0B" />
            <span>{t.dailyGoal}</span>
          </div>
          <div className="goal-pills">
            {[30, 50, 100].map((g) => (
              <button
                key={g}
                type="button"
                className={progress.dailyGoalXp === g ? 'active' : ''}
                onClick={() => { playTap(); onSetDailyGoal(g); }}
              >
                {g} XP
              </button>
            ))}
          </div>
        </div>

        <button type="button" className="duo-btn red-soft full" style={{ marginTop: 10 }} onClick={() => setConfirmReset(true)}>
          <RotateCcw size={16} /> {t.resetProgress}
        </button>
      </section>

      {confirmReset && (
        <div className="modal-mask" onClick={() => setConfirmReset(false)}>
          <div className="modal-card page-enter" onClick={(e) => e.stopPropagation()}>
            <h3>Đặt lại toàn bộ tiến trình?</h3>
            <p className="muted">XP, chuỗi ngày, bài đã hoàn thành và khung avatar sẽ quay về ban đầu.</p>
            <div className="modal-btns">
              <button type="button" className="duo-btn red full" onClick={() => { setConfirmReset(false); onResetAll(); }}>
                Đặt lại
              </button>
              <button type="button" className="duo-btn ghost full" onClick={() => setConfirmReset(false)}>
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
