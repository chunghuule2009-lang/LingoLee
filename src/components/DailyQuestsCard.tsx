import { Check, Flame, Gem, Gift, Zap, BookOpen } from 'lucide-react';
import type { UserProgress } from '../types';
import { getT } from '../i18n/translations';
import { playGem } from '../utils/audio';

interface DailyQuestsCardProps {
  progress: UserProgress;
  onClaimQuest: (questId: string, gemReward: number) => void;
}

export function DailyQuestsCard({ progress, onClaimQuest }: DailyQuestsCardProps) {
  const dq = progress.dailyQuest;
  const t = getT(progress.language);

  const quests = [
    {
      id: 'q_xp',
      title: t.questXp(progress.dailyGoalXp),
      current: Math.min(dq.xpEarned, progress.dailyGoalXp),
      target: progress.dailyGoalXp,
      reward: 25,
      color: '#F59E0B',
      bg: '#F59E0B22',
      icon: <Zap size={18} fill="currentColor" />,
    },
    {
      id: 'q_lesson',
      title: t.questLesson,
      current: Math.min(dq.lessonsCompleted, 1),
      target: 1,
      reward: 20,
      color: 'var(--brand)',
      bg: 'var(--brand-soft)',
      icon: <BookOpen size={18} />,
    },
    {
      id: 'q_combo',
      title: t.questCombo,
      current: Math.min(dq.bestCombo, 4),
      target: 4,
      reward: 30,
      color: '#F97316',
      bg: '#F9731622',
      icon: <Flame size={18} fill="currentColor" />,
    },
  ];

  return (
    <div className="side-card">
      <div className="sc-head">
        <h3>{t.dailyQuests}</h3>
        <Gift size={18} color="#F97316" />
      </div>

      <div className="quest-list">
        {quests.map((q) => {
          const pct = Math.min(100, Math.round((q.current / q.target) * 100));
          const done = q.current >= q.target;
          const claimed = dq.claimedIds.includes(q.id);

          return (
            <div key={q.id} className="quest-item">
              <div className="qi-icon" style={{ color: q.color, background: q.bg }}>
                {q.icon}
              </div>
              <div className="qi-body">
                <div className="qi-top">
                  <span className="qi-title">{q.title}</span>
                  <span className="qi-num">{q.current}/{q.target}</span>
                </div>
                <div className="qi-track">
                  <div className="qi-fill" style={{ width: `${pct}%`, background: q.color }} />
                </div>
              </div>
              {claimed ? (
                <span className="qi-claimed" title="Done"><Check size={16} /></span>
              ) : done ? (
                <button
                  type="button"
                  className="duo-btn gold xs"
                  onClick={() => {
                    playGem();
                    onClaimQuest(q.id, q.reward);
                  }}
                >
                  +{q.reward} <Gem size={12} />
                </button>
              ) : (
                <span className="qi-reward">+{q.reward} 💎</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
