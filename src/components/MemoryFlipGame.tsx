import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Gem, RotateCcw, Sparkles, Trophy, Zap } from 'lucide-react';
import { ALL_WORDS } from '../data/curriculum';
import type { UserProgress } from '../types';
import { UserAvatar } from './UserAvatar';
import { Confetti } from './Confetti';
import { playComplete, playMatch, playTap, playWrong, speakEnglish } from '../utils/audio';

interface MemoryFlipGameProps {
  progress: UserProgress;
  onFinish: (result: { score: number; bestCombo: number; xpEarned: number; gemsEarned: number }) => void;
  onBack: () => void;
}

interface MemCard {
  uid: string;
  wordId: string;
  lang: 'en' | 'vi';
  text: string;
  speakText: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildBoard(): MemCard[] {
  const compact = ALL_WORDS.filter((w) => w.en.length <= 16 && w.vi.length <= 24);
  const picked = shuffle(compact).slice(0, 8);
  const cards: MemCard[] = [];
  for (const w of picked) {
    cards.push({ uid: `${w.id}_en`, wordId: w.id, lang: 'en', text: w.en, speakText: w.en });
    cards.push({ uid: `${w.id}_vi`, wordId: w.id, lang: 'vi', text: w.vi, speakText: w.en });
  }
  return shuffle(cards);
}

export function MemoryFlipGame({ progress, onFinish, onBack }: MemoryFlipGameProps) {
  const [cards, setCards] = useState<MemCard[]>(() => buildBoard());
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedWordIds, setMatchedWordIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [locked, setLocked] = useState(false);
  const [done, setDone] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const finishedRef = useRef(false);

  useEffect(() => {
    if (done) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [done]);

  const rewards = useMemo(() => {
    const xpEarned = Math.max(18, Math.min(60, Math.round(finalScore / 18)));
    const gemsEarned = Math.max(10, Math.min(35, Math.round(finalScore / 32)));
    return { xpEarned, gemsEarned };
  }, [finalScore]);

  function restart() {
    playTap();
    finishedRef.current = false;
    setCards(buildBoard());
    setFlippedUids([]);
    setMatchedWordIds([]);
    setMoves(0);
    setSeconds(0);
    setCombo(0);
    setBestCombo(0);
    setLocked(false);
    setDone(false);
    setFinalScore(0);
    setIsNewRecord(false);
  }

  function handleFlip(card: MemCard) {
    if (locked || done) return;
    if (matchedWordIds.includes(card.wordId) || flippedUids.includes(card.uid)) return;

    if (card.lang === 'en') speakEnglish(card.speakText);
    else playTap();

    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      setLocked(true);
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      const first = cards.find((c) => c.uid === nextFlipped[0])!;
      const second = cards.find((c) => c.uid === nextFlipped[1])!;

      if (first.wordId === second.wordId && first.lang !== second.lang) {
        const nextMatched = [...matchedWordIds, first.wordId];
        const nextCombo = combo + 1;
        const nextBest = Math.max(bestCombo, nextCombo);
        setCombo(nextCombo);
        setBestCombo(nextBest);
        playMatch(nextMatched.length);

        window.setTimeout(() => {
          setMatchedWordIds(nextMatched);
          setFlippedUids([]);
          setLocked(false);

          if (nextMatched.length === 8 && !finishedRef.current) {
            finishedRef.current = true;
            const computed = Math.max(180, 1200 - nextMoves * 24 - seconds * 4 + nextBest * 25);
            const xpEarned = Math.max(18, Math.min(60, Math.round(computed / 18)));
            const gemsEarned = Math.max(10, Math.min(35, Math.round(computed / 32)));
            setFinalScore(computed);
            setIsNewRecord(computed > (progress.highScores.memory ?? 0));
            playComplete();
            setDone(true);
            onFinish({ score: computed, bestCombo: nextBest, xpEarned, gemsEarned });
          }
        }, 380);
      } else {
        setCombo(0);
        playWrong();
        window.setTimeout(() => {
          setFlippedUids([]);
          setLocked(false);
        }, 680);
      }
    }
  }

  if (done) {
    return (
      <div className="blitz-result page-enter">
        <Confetti />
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
        {isNewRecord && <div className="record-badge">🧠 KỶ LỤC TRÍ NHỚ MỚI!</div>}
        <h1>{finalScore} điểm</h1>
        <p className="muted">Hoàn thành 8/8 cặp trong {moves} lượt · {seconds} giây</p>

        <div className="victory-stats">
          <div className="vs-card xp">
            <div className="vs-head">NHẬN XP</div>
            <div className="vs-val"><Zap size={19} fill="currentColor" /> +{rewards.xpEarned}</div>
          </div>
          <div className="vs-card gems">
            <div className="vs-head">KIM CƯƠNG</div>
            <div className="vs-val"><Gem size={19} /> +{rewards.gemsEarned}</div>
          </div>
          <div className="vs-card acc">
            <div className="vs-head">KỶ LỤC</div>
            <div className="vs-val"><Trophy size={19} /> {Math.max(finalScore, progress.highScores.memory ?? 0)}</div>
          </div>
        </div>

        <div className="result-btns">
          <button type="button" className="duo-btn brand full lg" onClick={restart}>
            <RotateCcw size={18} /> CHƠI VÁN MỚI
          </button>
          <button type="button" className="duo-btn ghost full" onClick={() => { playTap(); onBack(); }}>
            <ArrowLeft size={16} /> Về Kho trò chơi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mem-wrap page-enter">
      <div className="game-back-row">
        <button type="button" className="back-pill" onClick={() => { playTap(); onBack(); }}>
          <ArrowLeft size={16} /> Kho trò chơi
        </button>
        <button type="button" className="back-pill" onClick={restart}>
          <RotateCcw size={15} /> Đổi bộ thẻ
        </button>
      </div>

      <div className="mem-stats">
        <div className="mem-stat">
          <span>ĐÃ GHÉP</span>
          <b>{matchedWordIds.length}/8</b>
        </div>
        <div className="mem-stat">
          <span>SỐ LƯỢT</span>
          <b>{moves}</b>
        </div>
        <div className="mem-stat">
          <span>THỜI GIAN</span>
          <b>{seconds}s</b>
        </div>
      </div>

      <div className="mem-grid">
        {cards.map((card) => {
          const isMatched = matchedWordIds.includes(card.wordId);
          const isFlipped = flippedUids.includes(card.uid);
          return (
            <button
              key={card.uid}
              type="button"
              className={`mem-cell ${isFlipped ? 'flipped' : ''} ${isMatched ? 'matched' : ''}`}
              onClick={() => handleFlip(card)}
              aria-label={isFlipped || isMatched ? card.text : 'Lật ô trí nhớ'}
            >
              <div className="mem-inner">
                <div className="mem-face front">
                  <Sparkles size={22} />
                </div>
                <div className={`mem-face back ${card.lang}`}>
                  <span className="mem-lang">{card.lang === 'en' ? 'EN' : 'VI'}</span>
                  <span>{card.text}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
