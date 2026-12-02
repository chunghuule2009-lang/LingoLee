import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Bomb, Flame, Gem, Heart, Lightbulb, RotateCcw, SkipForward, Timer, Trophy, Volume2, Zap } from 'lucide-react';
import { ALL_WORDS } from '../data/curriculum';
import type { UserProgress, VocabWord } from '../types';
import { UserAvatar } from './UserAvatar';
import { Confetti } from './Confetti';
import { playComplete, playCorrect, playTap, playWrong, speakEnglish } from '../utils/audio';

interface WordScrambleGameProps {
  progress: UserProgress;
  onFinish: (result: { score: number; bestCombo: number; xpEarned: number; gemsEarned: number }) => void;
  onBack: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const BOMB_SECONDS = 18;
const MAX_LIVES = 3;
const TARGET_ROUNDS = 10;

interface LetterItem {
  id: number;
  char: string;
}

function buildLetters(word: string): LetterItem[] {
  const upper = word.toUpperCase();
  const raw = upper.split('').map((char, idx) => ({ id: idx, char }));
  let mixed = shuffle(raw);
  if (mixed.map((x) => x.char).join('') === upper && raw.length > 1) {
    mixed = [...mixed.slice(1), mixed[0]];
  }
  return mixed;
}

export function WordScrambleGame({ progress, onFinish, onBack }: WordScrambleGameProps) {
  const validPool = useMemo(
    () => ALL_WORDS.filter((w) => /^[a-zA-Z]{4,9}$/.test(w.en.trim())),
    []
  );

  const [deck, setDeck] = useState<VocabWord[]>(() => shuffle(validPool).slice(0, TARGET_ROUNDS));
  const [roundIdx, setRoundIdx] = useState(0);
  const [letters, setLetters] = useState<LetterItem[]>(() => buildLetters(deck[0]?.en ?? 'hello'));
  const [pickedIds, setPickedIds] = useState<number[]>([]);
  const [lockedSlots, setLockedSlots] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState(BOMB_SECONDS);
  const [lives, setLives] = useState(MAX_LIVES);
  const [score, setScore] = useState(0);
  const [defusedCount, setDefusedCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [status, setStatus] = useState<'playing' | 'defused' | 'boom' | 'done'>('playing');
  const [isNewRecord, setIsNewRecord] = useState(false);

  const finishedRef = useRef(false);
  const currentWord = deck[roundIdx] ?? validPool[0];
  const targetUpper = currentWord.en.toUpperCase();

  const finishGame = useCallback(
    (finalScore: number, finalBestCombo: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      playComplete();
      setIsNewRecord(finalScore > (progress.highScores.scramble ?? 0) && finalScore > 0);
      const xpEarned = Math.max(12, Math.min(65, Math.round(finalScore / 12)));
      const gemsEarned = Math.max(5, Math.min(35, Math.round(finalScore / 22)));
      setStatus('done');
      onFinish({ score: finalScore, bestCombo: finalBestCombo, xpEarned, gemsEarned });
    },
    [onFinish, progress.highScores.scramble]
  );

  const setupRound = useCallback((nextIdx: number, activeDeck: VocabWord[]) => {
    const nextWord = activeDeck[nextIdx];
    setRoundIdx(nextIdx);
    setLetters(buildLetters(nextWord.en));
    setPickedIds([]);
    setLockedSlots(0);
    setTimeLeft(BOMB_SECONDS);
    setStatus('playing');
  }, []);

  function restart() {
    playTap();
    finishedRef.current = false;
    const nextDeck = shuffle(validPool).slice(0, TARGET_ROUNDS);
    setDeck(nextDeck);
    setLives(MAX_LIVES);
    setScore(0);
    setDefusedCount(0);
    setCombo(0);
    setBestCombo(0);
    setIsNewRecord(false);
    setupRound(0, nextDeck);
  }

  // Timer tick
  useEffect(() => {
    if (status !== 'playing') return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => (t <= 1 ? 0 : t - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [status]);

  // Handle bomb explosion when timer reaches 0
  useEffect(() => {
    if (status !== 'playing' || timeLeft > 0) return;
    playWrong();
    setCombo(0);
    setStatus('boom');
    const nextLives = lives - 1;
    setLives(nextLives);
    speakEnglish(currentWord.en);

    const t = window.setTimeout(() => {
      if (nextLives <= 0 || roundIdx + 1 >= deck.length) {
        finishGame(score, bestCombo);
      } else {
        setupRound(roundIdx + 1, deck);
      }
    }, 1150);
    return () => window.clearTimeout(t);
  }, [timeLeft, status, lives, currentWord.en, roundIdx, deck, score, bestCombo, finishGame, setupRound]);

  function evaluateAnswer(nextPicked: number[]) {
    if (nextPicked.length < targetUpper.length) return;
    const guess = nextPicked.map((id) => letters.find((l) => l.id === id)?.char ?? '').join('');
    if (guess === targetUpper) {
      const nextCombo = combo + 1;
      const nextBest = Math.max(bestCombo, nextCombo);
      const mult = Math.min(4, 1 + Math.floor(nextCombo / 2));
      const gained = 25 * mult + timeLeft * 2;
      const nextScore = score + gained;

      playCorrect(nextCombo);
      speakEnglish(currentWord.en);
      setCombo(nextCombo);
      setBestCombo(nextBest);
      setScore(nextScore);
      setDefusedCount((c) => c + 1);
      setStatus('defused');

      window.setTimeout(() => {
        if (roundIdx + 1 >= deck.length) {
          finishGame(nextScore, nextBest);
        } else {
          setupRound(roundIdx + 1, deck);
        }
      }, 820);
    } else {
      playWrong();
      // Keep locked hint letters, clear wrong user letters
      window.setTimeout(() => {
        setPickedIds((prev) => prev.slice(0, lockedSlots));
      }, 280);
    }
  }

  function handlePickLetter(id: number) {
    if (status !== 'playing' || pickedIds.includes(id)) return;
    playTap();
    const nextPicked = [...pickedIds, id];
    setPickedIds(nextPicked);
    evaluateAnswer(nextPicked);
  }

  function handleRemoveSlot(slotIdx: number) {
    if (status !== 'playing' || slotIdx < lockedSlots) return;
    playTap();
    setPickedIds((prev) => prev.filter((_, idx) => idx !== slotIdx));
  }

  function handleHint() {
    if (status !== 'playing') return;
    const nextSlot = lockedSlots;
    if (nextSlot >= targetUpper.length) return;
    playTap();
    const neededChar = targetUpper[nextSlot];
    const usedPrefix = pickedIds.slice(0, nextSlot);
    const matchItem = letters.find((l) => l.char === neededChar && !usedPrefix.includes(l.id));
    if (!matchItem) return;
    const nextPicked = [...usedPrefix, matchItem.id];
    setLockedSlots(nextSlot + 1);
    setPickedIds(nextPicked);
    evaluateAnswer(nextPicked);
  }

  function handleSkip() {
    if (status !== 'playing') return;
    playWrong();
    setCombo(0);
    setStatus('boom');
    const nextLives = lives - 1;
    setLives(nextLives);
    speakEnglish(currentWord.en);
    window.setTimeout(() => {
      if (nextLives <= 0 || roundIdx + 1 >= deck.length) {
        finishGame(score, bestCombo);
      } else {
        setupRound(roundIdx + 1, deck);
      }
    }, 950);
  }

  if (status === 'done') {
    const xpEarned = Math.max(12, Math.min(65, Math.round(score / 12)));
    const gemsEarned = Math.max(5, Math.min(35, Math.round(score / 22)));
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
        {isNewRecord && <div className="record-badge">🎉 KỶ LỤC GỠ BOM MỚI!</div>}
        <h1>{score} điểm</h1>
        <p className="muted">Đã gỡ {defusedCount}/{deck.length} quả bom · Combo cao nhất ×{bestCombo}</p>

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
            <div className="vs-val"><Trophy size={19} /> {Math.max(score, progress.highScores.scramble ?? 0)}</div>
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

  const timePct = Math.round((timeLeft / BOMB_SECONDS) * 100);

  return (
    <div className="bomb-stage page-enter">
      <div className="game-back-row">
        <button type="button" className="back-pill" onClick={() => { playTap(); onBack(); }}>
          <ArrowLeft size={16} /> Kho trò chơi
        </button>
        <div className="lives-row" aria-label={`Còn ${lives} mạng`}>
          {Array.from({ length: MAX_LIVES }, (_, i) => (
            <Heart
              key={i}
              size={20}
              color="#F43F5E"
              fill={i < lives ? '#F43F5E' : 'transparent'}
            />
          ))}
        </div>
      </div>

      <div className="blitz-hud">
        <div className={`hud-timer ${timeLeft <= 5 ? 'urgent' : ''}`}>
          <Timer size={18} />
          <b>{timeLeft}s</b>
        </div>
        <div className="hud-score">
          <span>ĐIỂM · CÂU {roundIdx + 1}/{deck.length}</span>
          <b>{score}</b>
        </div>
        <div className="hud-combo">
          {combo >= 2 ? (
            <span className="combo-pill">
              <Flame size={14} fill="currentColor" /> ×{combo}
            </span>
          ) : (
            <span className="quiz-tag">💣 Gỡ bom</span>
          )}
        </div>
      </div>

      <div className="lp-track sm">
        <div className={`lp-fill ${timeLeft <= 5 ? 'danger' : 'hot'}`} style={{ width: `${timePct}%` }} />
      </div>

      <div className={`bomb-card ${status === 'boom' ? 'boom' : status === 'defused' ? 'defused' : ''}`}>
        <Bomb size={34} color={status === 'boom' ? '#F43F5E' : status === 'defused' ? '#10B981' : '#6366F1'} />
        <div className="bomb-meaning">{currentWord.vi}</div>
        <div className="bomb-sub">
          {status === 'boom'
            ? `BÙM! Đáp án đúng là: ${currentWord.en} (${currentWord.ipa})`
            : status === 'defused'
              ? `Gỡ bom thành công! ${currentWord.en} (${currentWord.ipa})`
              : `Ghép đủ ${targetUpper.length} chữ cái trước khi bom nổ!`}
        </div>

        <button type="button" className="duo-btn ghost xs" onClick={() => speakEnglish(currentWord.en)}>
          <Volume2 size={15} /> Nghe phát âm gợi ý
        </button>
      </div>

      <div className="scramble-slots">
        {Array.from({ length: targetUpper.length }, (_, slotIdx) => {
          const pickedId = pickedIds[slotIdx];
          const char = pickedId !== undefined ? letters.find((l) => l.id === pickedId)?.char : '';
          const isHinted = slotIdx < lockedSlots;
          return (
            <button
              key={slotIdx}
              type="button"
              className={`letter-slot ${char ? 'filled' : ''} ${isHinted ? 'hinted' : ''}`}
              onClick={() => char && handleRemoveSlot(slotIdx)}
            >
              {char || ''}
            </button>
          );
        })}
      </div>

      <div className="letter-bank">
        {letters.map((item) => {
          const used = pickedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              disabled={used || status !== 'playing'}
              className={`letter-tile ${used ? 'used' : ''}`}
              onClick={() => handlePickLetter(item.id)}
            >
              {item.char}
            </button>
          );
        })}
      </div>

      <div className="bomb-actions">
        <button type="button" className="duo-btn gold sm" disabled={status !== 'playing'} onClick={handleHint}>
          <Lightbulb size={16} /> Mở 1 chữ gợi ý
        </button>
        <button type="button" className="duo-btn ghost sm" disabled={status !== 'playing'} onClick={handleSkip}>
          <SkipForward size={16} /> Bỏ qua
        </button>
      </div>
    </div>
  );
}
