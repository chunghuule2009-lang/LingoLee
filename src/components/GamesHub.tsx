import { useState } from 'react';
import { Bomb, Brain, Play, Target, Trophy, Zap } from 'lucide-react';
import { ALL_WORDS } from '../data/curriculum';
import type { UserProgress } from '../types';
import { getT } from '../i18n/translations';
import { BrandLogo } from './BrandLogo';
import { SpeedMatch } from './SpeedMatch';
import { WordScrambleGame } from './WordScrambleGame';
import { LightningQuizGame } from './LightningQuizGame';
import { MemoryFlipGame } from './MemoryFlipGame';
import { playTap } from '../utils/audio';

type ActiveGame = null | 'blitz' | 'scramble' | 'quiz' | 'memory';

interface GamesHubProps {
  progress: UserProgress;
  onFinishBlitz: (result: {
    difficulty: 'easy' | 'medium' | 'hard';
    score: number;
    bestCombo: number;
    xpEarned: number;
    gemsEarned: number;
  }) => void;
  onFinishArcade: (
    game: 'scramble' | 'quiz' | 'memory',
    result: { score: number; bestCombo: number; xpEarned: number; gemsEarned: number }
  ) => void;
}

export function GamesHub({ progress, onFinishBlitz, onFinishArcade }: GamesHubProps) {
  const [activeGame, setActiveGame] = useState<ActiveGame>(null);
  const t = getT(progress.language);

  if (activeGame === 'blitz') {
    return (
      <SpeedMatch
        progress={progress}
        onFinish={onFinishBlitz}
        onBack={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === 'scramble') {
    return (
      <WordScrambleGame
        progress={progress}
        onFinish={(res) => onFinishArcade('scramble', res)}
        onBack={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === 'quiz') {
    return (
      <LightningQuizGame
        progress={progress}
        onFinish={(res) => onFinishArcade('quiz', res)}
        onBack={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === 'memory') {
    return (
      <MemoryFlipGame
        progress={progress}
        onFinish={(res) => onFinishArcade('memory', res)}
        onBack={() => setActiveGame(null)}
      />
    );
  }

  const bestBlitz = Math.max(progress.highScores.easy, progress.highScores.medium, progress.highScores.hard);

  const games: {
    id: Exclude<ActiveGame, null>;
    title: string;
    desc: string;
    best: number;
    color: string;
    grad: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'blitz',
      title: 'Đấu thẻ tốc độ 60s',
      desc: 'Nối cặp Anh – Việt thần tốc trong 60 giây, x5 Combo & săn Kim cương.',
      best: bestBlitz,
      color: '#6366F1',
      grad: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
      icon: <Zap size={24} fill="currentColor" />,
    },
    {
      id: 'scramble',
      title: 'Gỡ bom từ vựng',
      desc: 'Ghép đúng các chữ cái bị xáo trộn trước khi quả bom đếm ngược 18s phát nổ!',
      best: progress.highScores.scramble ?? 0,
      color: '#F43F5E',
      grad: 'linear-gradient(135deg, #F43F5E, #EC4899)',
      icon: <Bomb size={24} />,
    },
    {
      id: 'quiz',
      title: 'Trắc nghiệm tia chớp',
      desc: `10 giây mỗi câu · 3 mạng · Trộn đủ Nghe & Dịch từ toàn bộ ${ALL_WORDS.length} từ vựng.`,
      best: progress.highScores.quiz ?? 0,
      color: '#F59E0B',
      grad: 'linear-gradient(135deg, #F59E0B, #F97316)',
      icon: <Target size={24} />,
    },
    {
      id: 'memory',
      title: 'Lật ô trí nhớ 4×4',
      desc: 'Lật tìm 8 cặp từ Anh – Việt ẩn sau 16 thẻ 3D, vừa nghe phát âm vừa nhớ lâu.',
      best: progress.highScores.memory ?? 0,
      color: '#0EA5E9',
      grad: 'linear-gradient(135deg, #0EA5E9, #6366F1)',
      icon: <Brain size={24} />,
    },
  ];

  return (
    <div className="arcade-wrap page-enter">
      <div className="arcade-banner">
        <div>
          <h1>{t.arcadeTitle}</h1>
          <p>{t.arcadeDesc(ALL_WORDS.length)}</p>
        </div>
        <div className="arcade-banner-mark">
          <BrandLogo size={64} />
        </div>
      </div>

      <div className="arcade-grid">
        {games.map((g) => (
          <button
            key={g.id}
            type="button"
            className="arcade-card"
            style={{ '--ac-color': g.color } as React.CSSProperties}
            onClick={() => {
              playTap();
              setActiveGame(g.id);
            }}
          >
            <div className="ac-head">
              <div className="ac-icon" style={{ background: g.grad }}>
                {g.icon}
              </div>
              <span className="ac-best">
                <Trophy size={12} /> {g.best}
              </span>
            </div>
            <div className="ac-title">{g.title}</div>
            <div className="ac-desc">{g.desc}</div>
            <div className="ac-cta">
              <Play size={14} fill="currentColor" /> {t.playNow}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
