import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Flame, Gem, Heart, RotateCcw, Timer, Trophy, Volume2, Zap } from 'lucide-react';
import { ALL_WORDS } from '../data/curriculum';
import type { UserProgress, VocabWord } from '../types';
import { UserAvatar } from './UserAvatar';
import { Confetti } from './Confetti';
import { playComplete, playCorrect, playTap, playWrong, speakEnglish } from '../utils/audio';

interface LightningQuizGameProps {
  progress: UserProgress;
  onFinish: (result: { score: number; bestCombo: number; xpEarned: number; gemsEarned: number }) => void;
  onBack: () => void;
}

type QuizMode = 'en_to_vi' | 'vi_to_en' | 'listen_to_vi';

interface QuizRound {
  mode: QuizMode;
  target: VocabWord;
  options: VocabWord[];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuizRound(usedIds: string[]): QuizRound {
  const fresh = ALL_WORDS.filter((w) => !usedIds.includes(w.id));
  const source = fresh.length >= 4 ? fresh : ALL_WORDS;
  const target = source[Math.floor(Math.random() * source.length)];
  const distractors = shuffle(ALL_WORDS.filter((w) => w.id !== target.id && w.vi !== target.vi)).slice(0, 3);
  const modes: QuizMode[] = ['en_to_vi', 'vi_to_en', 'listen_to_vi'];
  const mode = modes[Math.floor(Math.random() * modes.length)];
  return { mode, target, options: shuffle([target, ...distractors]) };
}

const QUESTION_SECONDS = 10;
const MAX_LIVES = 3;
const MAX_QUESTIONS = 15;

export function LightningQuizGame({ progress, onFinish, onBack }: LightningQuizGameProps) {
  const [usedIds, setUsedIds] = useState<string[]>([]);
  const [round, setRound] = useState<QuizRound>(() => buildQuizRound([]));
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS);
  const [lives, setLives] = useState(MAX_LIVES);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [done, setDone] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const finishedRef = useRef(false);

  const finishGame = useCallback(
    (finalScore: number, finalBestCombo: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      playComplete();
      setIsNewRecord(finalScore > (progress.highScores.quiz ?? 0) && finalScore > 0);
      const xpEarned = Math.max(12, Math.min(70, Math.round(finalScore / 15)));
      const gemsEarned = Math.max(5, Math.min(35, Math.round(finalScore / 28)));
      setDone(true);
      onFinish({ score: finalScore, bestCombo: finalBestCombo, xpEarned, gemsEarned });
    },
    [onFinish, progress.highScores.quiz]
  );

  // Speak English automatically on listening round
  useEffect(() => {
    if (done) return;
    if (round.mode === 'listen_to_vi' || round.mode === 'en_to_vi') {
      const t = window.setTimeout(() => speakEnglish(round.target.en), 150);
      return () => window.clearTimeout(t);
    }
  }, [round, done]);

  // Countdown per question
  useEffect(() => {
    if (done || locked) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => (t <= 1 ? 0 : t - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [done, locked]);

  const advanceNext = useCallback(
    (nextLives: number, nextScore: number, nextBest: number, nextUsed: string[]) => {
      if (nextLives <= 0 || qIndex + 1 >= MAX_QUESTIONS) {
        finishGame(nextScore, nextBest);
        return;
      }
      setQIndex((q) => q + 1);
      setUsedIds(nextUsed);
      setRound(buildQuizRound(nextUsed));
      setPickedId(null);
      setLocked(false);
      setTimeLeft(QUESTION_SECONDS);
    },
    [qIndex, finishGame]
  );

  // Handle timeout
  useEffect(() => {
    if (done || locked || timeLeft > 0) return;
    setLocked(true);
    playWrong();
    setCombo(0);
    const nextLives = lives - 1;
    setLives(nextLives);
    const nextUsed = [...usedIds, round.target.id];
    const t = window.setTimeout(() => advanceNext(nextLives, score, bestCombo, nextUsed), 850);
    return () => window.clearTimeout(t);
  }, [timeLeft, done, locked, lives, usedIds, round.target.id, score, bestCombo, advanceNext]);

  function handleSelect(opt: VocabWord) {
    if (locked || done) return;
    setLocked(true);
    setPickedId(opt.id);
    const nextUsed = [...usedIds, round.target.id];

    if (opt.id === round.target.id) {
      const nextCombo = combo + 1;
      const nextBest = Math.max(bestCombo, nextCombo);
      const mult = Math.min(5, 1 + Math.floor(nextCombo / 3));
      const gained = 20 * mult + timeLeft * 3;
      const nextScore = score + gained;

      playCorrect(nextCombo);
      setCombo(nextCombo);
      setBestCombo(nextBest);
      setCorrectCount((c) => c + 1);
      setScore(nextScore);
      window.setTimeout(() => advanceNext(lives, nextScore, nextBest, nextUsed), 620);
    } else {
      playWrong();
      setCombo(0);
      const nextLives = lives - 1;
      setLives(nextLives);
      window.setTimeout(() => advanceNext(nextLives, score, bestCombo, nextUsed), 820);
    }
  }

  function restart() {
    playTap();
    finishedRef.current = false;
    setUsedIds([]);
    setRound(buildQuizRound([]));
    setQIndex(0);
    setTimeLeft(QUESTION_SECONDS);
    setLives(MAX_LIVES);
    setScore(0);
    setCorrectCount(0);
    setCombo(0);
    setBestCombo(0);
    setPickedId(null);
    setLocked(false);
    setDone(false);
    setIsNewRecord(false);
  }

  if (done) {
    const xpEarned = Math.max(12, Math.min(70, Math.round(score / 15)));
    const gemsEarned = Math.max(5, Math.min(35, Math.round(score / 28)));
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
        {isNewRecord && <div className="record-badge">⚡ KỶ LỤC TIA CHỚP MỚI!</div>}
        <h1>{score} điểm</h1>
        <p className="muted">Trả lời đúng {correctCount}/{qIndex + 1} câu · Combo cao nhất ×{bestCombo}</p>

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
            <div className="vs-val"><Trophy size={19} /> {Math.max(score, progress.highScores.quiz ?? 0)}</div>
          </div>
        </div>

        <div className="result-btns">
          <button type="button" className="duo-btn brand full lg" onClick={restart}>
            <RotateCcw size={18} /> CHƠI LẠI
          </button>
          <button type="button" className="duo-btn ghost full" onClick={() => { playTap(); onBack(); }}>
            <ArrowLeft size={16} /> Về Kho trò chơi
          </button>
        </div>
      </div>
    );
  }

  const timePct = Math.round((timeLeft / QUESTION_SECONDS) * 100);
  const mult = Math.min(5, 1 + Math.floor(combo / 3));

  return (
    <div className="bomb-stage page-enter">
      <div className="game-back-row">
        <button type="button" className="back-pill" onClick={() => { playTap(); onBack(); }}>
          <ArrowLeft size={16} /> Kho trò chơi
        </button>
        <div className="lives-row" aria-label={`Còn ${lives} mạng`}>
          {Array.from({ length: MAX_LIVES }, (_, i) => (
            <Heart key={i} size={20} color="#F43F5E" fill={i < lives ? '#F43F5E' : 'transparent'} />
          ))}
        </div>
      </div>

      <div className="blitz-hud">
        <div className={`hud-timer ${timeLeft <= 3 ? 'urgent' : ''}`}>
          <Timer size={18} />
          <b>{timeLeft}s</b>
        </div>
        <div className="hud-score">
          <span>ĐIỂM · CÂU {qIndex + 1}/{MAX_QUESTIONS}</span>
          <b>{score}</b>
        </div>
        <div className="hud-combo">
          {combo >= 2 ? (
            <span className="combo-pill">
              <Flame size={14} fill="currentColor" /> ×{mult} ({combo})
            </span>
          ) : (
            <span className="quiz-tag">🎯 Tia chớp</span>
          )}
        </div>
      </div>

      <div className="lp-track sm">
        <div className={`lp-fill ${timeLeft <= 3 ? 'danger' : ''}`} style={{ width: `${timePct}%` }} />
      </div>

      <div className="quiz-card">
        <span className="quiz-tag">
          {round.mode === 'listen_to_vi'
            ? 'NGHE & CHỌN NGHĨA NHANH'
            : round.mode === 'en_to_vi'
              ? 'CHỌN NGHĨA TIẾNG VIỆT'
              : 'CHỌN TỪ TIẾNG ANH'}
        </span>

        {round.mode === 'listen_to_vi' ? (
          <button type="button" className="duo-btn brand" style={{ marginTop: 6 }} onClick={() => speakEnglish(round.target.en)}>
            <Volume2 size={22} /> Nghe lại từ này
          </button>
        ) : round.mode === 'en_to_vi' ? (
          <>
            <div className="quiz-word">{round.target.en}</div>
            <div className="quiz-ipa">{round.target.ipa}</div>
            <button type="button" className="duo-btn ghost xs" onClick={() => speakEnglish(round.target.en)}>
              <Volume2 size={14} /> Phát âm
            </button>
          </>
        ) : (
          <div className="quiz-word">{round.target.vi}</div>
        )}
      </div>

      <div className="options-grid">
        {round.options.map((opt, idx) => {
          const isTarget = opt.id === round.target.id;
          const isPicked = pickedId === opt.id;
          const showCorrect = locked && isTarget;
          const showWrong = locked && isPicked && !isTarget;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={locked}
              className={`opt-card ${showCorrect ? 'correct' : ''} ${showWrong ? 'wrong' : ''}`}
              onClick={() => handleSelect(opt)}
            >
              <span className="opt-num">{idx + 1}</span>
              <div className="opt-col">
                <span className="opt-text">{round.mode === 'vi_to_en' ? opt.en : opt.vi}</span>
                {round.mode === 'vi_to_en' && <span className="opt-ipa">{opt.ipa}</span>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
