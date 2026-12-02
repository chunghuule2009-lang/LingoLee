import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Flame, Gem, Play, RotateCcw, Timer, Trophy, Volume2, Zap } from 'lucide-react';
import { ALL_WORDS } from '../data/curriculum';
import type { UserProgress, VocabWord } from '../types';
import { UserAvatar } from './UserAvatar';
import { Confetti } from './Confetti';
import { playComplete, playMatch, playTap, playWrong, speakEnglish } from '../utils/audio';

type Difficulty = 'easy' | 'medium' | 'hard';

interface SpeedMatchProps {
  progress: UserProgress;
  onFinish: (result: {
    difficulty: Difficulty;
    score: number;
    bestCombo: number;
    xpEarned: number;
    gemsEarned: number;
  }) => void;
  onBack?: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const DIFF_META: Record<Difficulty, { label: string; desc: string; maxUnit: number; color: string }> = {
  easy: { label: 'Dễ', desc: 'Chặng 1 – 5 · 150 từ giao tiếp cơ bản', maxUnit: 5, color: '#6366F1' },
  medium: { label: 'Trung bình', desc: 'Chặng 1 – 10 · 300 từ đời sống & giải trí', maxUnit: 10, color: '#0EA5E9' },
  hard: { label: 'Khó', desc: 'Toàn bộ 450 từ · 15 chủ đề tối đa', maxUnit: 15, color: '#F43F5E' },
};

const GAME_SECONDS = 60;

export function SpeedMatch({ progress, onFinish, onBack }: SpeedMatchProps) {
  const [phase, setPhase] = useState<'lobby' | 'playing' | 'result'>('lobby');
  const [diff, setDiff] = useState<Difficulty>('easy');
  const [timeLeft, setTimeLeft] = useState(GAME_SECONDS);
  const [score, setScore] = useState(0);
  const [matches, setMatches] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const [leftSlots, setLeftSlots] = useState<VocabWord[]>([]);
  const [rightSlots, setRightSlots] = useState<VocabWord[]>([]);
  const [clearedIds, setClearedIds] = useState<string[]>([]);
  const [selLeft, setSelLeft] = useState<string | null>(null);
  const [selRight, setSelRight] = useState<string | null>(null);
  const [wrongPair, setWrongPair] = useState<string | null>(null);

  const poolRef = useRef<VocabWord[]>([]);
  const poolCursorRef = useRef(0);
  const finishedRef = useRef(false);

  const wordPool = useMemo(
    () => ALL_WORDS.filter((w) => w.unitId <= DIFF_META[diff].maxUnit),
    [diff]
  );

  function drawWords(count: number, excludeIds: string[]): VocabWord[] {
    const out: VocabWord[] = [];
    let guard = 0;
    while (out.length < count && guard < 200) {
      guard++;
      if (poolCursorRef.current >= poolRef.current.length) {
        poolRef.current = shuffle(wordPool);
        poolCursorRef.current = 0;
      }
      const w = poolRef.current[poolCursorRef.current++];
      if (!excludeIds.includes(w.id) && !out.some((x) => x.id === w.id)) {
        out.push(w);
      }
    }
    return out;
  }

  function dealBoard() {
    const five = drawWords(5, []);
    setLeftSlots(shuffle(five));
    setRightSlots(shuffle(five));
    setClearedIds([]);
    setSelLeft(null);
    setSelRight(null);
  }

  function startGame() {
    playTap();
    poolRef.current = shuffle(wordPool);
    poolCursorRef.current = 0;
    finishedRef.current = false;
    setTimeLeft(GAME_SECONDS);
    setScore(0);
    setMatches(0);
    setCombo(0);
    setBestCombo(0);
    setIsNewRecord(false);
    dealBoard();
    setPhase('playing');
  }

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'playing' && timeLeft === 0 && !finishedRef.current) {
      finishedRef.current = true;
      playComplete();
      const prevHigh = progress.highScores[diff];
      setIsNewRecord(score > prevHigh && score > 0);
      const xpEarned = Math.max(10, Math.min(60, Math.round(score / 15)));
      const gemsEarned = Math.max(5, Math.min(35, Math.round(score / 30)));
      setPhase('result');
      onFinish({ difficulty: diff, score, bestCombo, xpEarned, gemsEarned });
    }
  }, [phase, timeLeft, score, bestCombo, diff, progress.highScores, onFinish]);

  function handleTap(side: 'left' | 'right', word: VocabWord) {
    if (clearedIds.includes(word.id) || wrongPair) return;
    if (side === 'left') speakEnglish(word.en);
    else playTap();

    const nextL = side === 'left' ? word.id : selLeft;
    const nextR = side === 'right' ? word.id : selRight;

    if (side === 'left') setSelLeft(word.id);
    if (side === 'right') setSelRight(word.id);

    if (nextL && nextR) {
      if (nextL === nextR) {
        const nextCombo = combo + 1;
        const mult = Math.min(5, 1 + Math.floor(nextCombo / 3));
        const pts = 10 * mult;
        setCombo(nextCombo);
        setBestCombo((b) => Math.max(b, nextCombo));
        setMatches((m) => m + 1);
        setScore((s) => s + pts);
        playMatch(nextCombo);

        const nextCleared = [...clearedIds, nextL];
        setSelLeft(null);
        setSelRight(null);

        if (nextCleared.length >= 5) {
          // Nạp ngay 5 cặp mới liên tục
          setClearedIds(nextCleared);
          setTimeout(() => dealBoard(), 220);
        } else {
          setClearedIds(nextCleared);
        }
      } else {
        playWrong();
        setCombo(0);
        setWrongPair(`${nextL}|${nextR}`);
        setTimeout(() => {
          setWrongPair(null);
          setSelLeft(null);
          setSelRight(null);
        }, 320);
      }
    }
  }

  // ==================== LOBBY ====================
  if (phase === 'lobby') {
    return (
      <div className="blitz-lobby page-enter">
        {onBack && (
          <div className="game-back-row">
            <button type="button" className="back-pill" onClick={() => { playTap(); onBack(); }}>
              <ArrowLeft size={16} /> Kho trò chơi
            </button>
          </div>
        )}
        <div className="blitz-hero">
          <div className="game-hero-orb">
            <Zap size={38} fill="currentColor" />
          </div>
          <h1>Đấu thẻ tốc độ 60s</h1>
          <p>Nối cặp từ Anh – Việt nhanh nhất có thể trong 60 giây để nhân điểm Combo và săn Kim cương!</p>
        </div>

        <div className="diff-grid">
          {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => {
            const meta = DIFF_META[d];
            const active = diff === d;
            return (
              <button
                key={d}
                type="button"
                className={`diff-card ${active ? 'active' : ''}`}
                style={{ '--diff-color': meta.color } as React.CSSProperties}
                onClick={() => { playTap(); setDiff(d); }}
              >
                <div className="dc-top">
                  <span className="dc-name">{meta.label}</span>
                  <span className="dc-best">
                    <Trophy size={13} /> {progress.highScores[d]}
                  </span>
                </div>
                <span className="dc-desc">{meta.desc}</span>
              </button>
            );
          })}
        </div>

        <button type="button" className="duo-btn brand full lg" onClick={startGame}>
          <Play size={20} fill="currentColor" /> BẮT ĐẦU
        </button>
      </div>
    );
  }

  // ==================== RESULT ====================
  if (phase === 'result') {
    const xpEarned = Math.max(10, Math.min(60, Math.round(score / 15)));
    const gemsEarned = Math.max(5, Math.min(35, Math.round(score / 30)));
    return (
      <div className="blitz-result page-enter">
        {isNewRecord && <Confetti />}
        <div className="victory-hero-badge">
          <UserAvatar
            name={progress.userName}
            avatarUrl={progress.avatarUrl}
            size={88}
            frame={progress.equippedFrame}
            isPro={progress.isPro}
          />
          <span className="vhb-trophy"><Trophy size={19} fill="#FDE047" color="#B45309" /></span>
        </div>
        {isNewRecord && <div className="record-badge">🎉 KỶ LỤC MỚI!</div>}
        <h1>{score} điểm</h1>
        <p className="muted">Đã nối đúng {matches} cặp · Combo cao nhất ×{bestCombo}</p>

        <div className="victory-stats">
          <div className="vs-card xp">
            <div className="vs-head">NHẬN XP</div>
            <div className="vs-val"><Zap size={19} fill="currentColor" /> +{xpEarned}</div>
          </div>
          <div className="vs-card gems">
            <div className="vs-head">KIM CƯƠNG</div>
            <div className="vs-val"><Gem size={19} /> +{gemsEarned}</div>
          </div>
          <div className="vs-card acc">
            <div className="vs-head">KỶ LỤC</div>
            <div className="vs-val"><Trophy size={19} /> {Math.max(score, progress.highScores[diff])}</div>
          </div>
        </div>

        <div className="result-btns">
          <button type="button" className="duo-btn brand full lg" onClick={startGame}>
            <RotateCcw size={18} /> CHƠI LẠI
          </button>
          <button type="button" className="duo-btn ghost full" onClick={() => setPhase('lobby')}>
            Đổi độ khó
          </button>
          {onBack && (
            <button type="button" className="duo-btn ghost full" onClick={() => { playTap(); onBack(); }}>
              <ArrowLeft size={16} /> Về Kho trò chơi
            </button>
          )}
        </div>
      </div>
    );
  }

  // ==================== PLAYING ====================
  const timePct = Math.round((timeLeft / GAME_SECONDS) * 100);
  const mult = Math.min(5, 1 + Math.floor(combo / 3));

  return (
    <div className="blitz-arena page-enter">
      <div className="blitz-hud">
        <div className={`hud-timer ${timeLeft <= 10 ? 'urgent' : ''}`}>
          <Timer size={19} />
          <b>{timeLeft}s</b>
        </div>

        <div className="hud-score">
          <span>ĐIỂM</span>
          <b>{score}</b>
        </div>

        <div className="hud-combo">
          {combo >= 2 ? (
            <span className="combo-pill">
              <Flame size={15} fill="currentColor" /> ×{mult} ({combo})
            </span>
          ) : (
            <button type="button" className="quit-sm" onClick={() => setPhase('lobby')}>Dừng</button>
          )}
        </div>
      </div>

      <div className="lp-track sm">
        <div className={`lp-fill ${timeLeft <= 10 ? 'danger' : 'hot'}`} style={{ width: `${timePct}%` }} />
      </div>

      <div className="match-cols blitz-cols">
        <div className="match-col">
          {leftSlots.map((w) => {
            const done = clearedIds.includes(w.id);
            const sel = selLeft === w.id;
            const err = wrongPair?.startsWith(`${w.id}|`);
            return (
              <button
                key={w.id}
                type="button"
                disabled={done}
                className={`match-card ${done ? 'done' : ''} ${sel ? 'selected' : ''} ${err ? 'wrong' : ''}`}
                onClick={() => handleTap('left', w)}
              >
                <Volume2 size={14} className="mc-sp" />
                <span>{w.en}</span>
              </button>
            );
          })}
        </div>
        <div className="match-col">
          {rightSlots.map((w) => {
            const done = clearedIds.includes(w.id);
            const sel = selRight === w.id;
            const err = wrongPair?.endsWith(`|${w.id}`);
            return (
              <button
                key={w.id}
                type="button"
                disabled={done}
                className={`match-card ${done ? 'done' : ''} ${sel ? 'selected' : ''} ${err ? 'wrong' : ''}`}
                onClick={() => handleTap('right', w)}
              >
                <span>{w.vi}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
