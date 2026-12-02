import { useEffect, useMemo, useState } from 'react';
import {
  X,
  Heart,
  Volume2,
  Turtle,
  Mic,
  Flame,
  Sparkles,
  Gem,
  Zap,
  Target,
  Infinity as InfinityIcon,
  MessageSquareQuote,
  Trophy,
  Headphones,
} from 'lucide-react';
import { ALL_WORDS } from '../data/curriculum';
import type { AvatarFrame, Lesson, VocabWord } from '../types';
import { UserAvatar } from './UserAvatar';
import { Confetti } from './Confetti';
import {
  isSpeechRecognitionSupported,
  listenEnglishOnce,
  playComplete,
  playCorrect,
  playMatch,
  playTap,
  playWrong,
  speakEnglish,
} from '../utils/audio';

interface LessonPlayerProps {
  lesson: Lesson;
  hearts: number;
  gems: number;
  isPro: boolean;
  userName: string;
  avatarUrl: string | null;
  frame: AvatarFrame;
  onLoseHeart: () => void;
  onRefillHearts: () => boolean;
  onComplete: (result: {
    lessonId: string;
    accuracy: number;
    xpEarned: number;
    gemsEarned: number;
    bestCombo: number;
    learnedWordIds: string[];
  }) => void;
  onExit: () => void;
}

type Question =
  | { kind: 'listen_choose'; word: VocabWord; options: VocabWord[] }
  | { kind: 'vocab_choose'; word: VocabWord; options: VocabWord[] }
  | { kind: 'build_sentence'; en: string; vi: string; tokens: string[]; answer: string[] }
  | { kind: 'match_pairs'; pairs: VocabWord[] }
  | { kind: 'speak_word'; word: VocabWord };

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickDistractors(target: VocabWord, lessonWords: VocabWord[], count: number): VocabWord[] {
  const sameLesson = shuffle(lessonWords.filter((w) => w.id !== target.id));
  const others = shuffle(ALL_WORDS.filter((w) => w.id !== target.id && !sameLesson.some((s) => s.id === w.id)));
  return [...sameLesson, ...others].slice(0, count);
}

function buildQuestions(lesson: Lesson): Question[] {
  const w = shuffle(lesson.words);
  const qs: Question[] = [];

  // 1. Nghe & chọn nghĩa tiếng Việt (2 câu)
  for (let i = 0; i < Math.min(2, w.length); i++) {
    const word = w[i];
    qs.push({
      kind: 'listen_choose',
      word,
      options: shuffle([word, ...pickDistractors(word, lesson.words, 3)]),
    });
  }

  // 2. Chọn từ tiếng Anh đúng (2 câu)
  for (let i = 2; i < Math.min(4, w.length); i++) {
    const word = w[i];
    qs.push({
      kind: 'vocab_choose',
      word,
      options: shuffle([word, ...pickDistractors(word, lesson.words, 3)]),
    });
  }

  // 3. Nối 4 cặp từ siêu vui
  qs.push({
    kind: 'match_pairs',
    pairs: shuffle(lesson.words).slice(0, 4),
  });

  // 4. Ghép câu tiếng Anh hoàn chỉnh (2 câu)
  for (const s of lesson.sentences) {
    const answer = s.en.split(' ');
    qs.push({
      kind: 'build_sentence',
      en: s.en,
      vi: s.vi,
      answer,
      tokens: shuffle([...answer, ...s.distractors]),
    });
  }

  // 5. Luyện nói (nếu trình duyệt hỗ trợ) hoặc thêm 1 câu nghe cuối
  if (isSpeechRecognitionSupported() && w[4]) {
    qs.push({ kind: 'speak_word', word: w[4] });
  } else if (w[4]) {
    qs.push({
      kind: 'listen_choose',
      word: w[4],
      options: shuffle([w[4], ...pickDistractors(w[4], lesson.words, 3)]),
    });
  }

  return qs;
}

const CHEERS = ['Tuyệt vời!', 'Đỉnh quá!', 'Chuẩn không cần chỉnh!', 'Quá xuất sắc!', 'Đúng rồi!'];

export function LessonPlayer({
  lesson,
  hearts,
  gems,
  isPro,
  userName,
  avatarUrl,
  frame,
  onLoseHeart,
  onRefillHearts,
  onComplete,
  onExit,
}: LessonPlayerProps) {
  const questions = useMemo(() => buildQuestions(lesson), [lesson]);
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pickedTokenIdxs, setPickedTokenIdxs] = useState<number[]>([]);

  // Match pairs state
  const [matchLeftSel, setMatchLeftSel] = useState<string | null>(null);
  const [matchRightSel, setMatchRightSel] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchWrongFlash, setMatchWrongFlash] = useState<string | null>(null);

  // Speaking state
  const [listening, setListening] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [speechErr, setSpeechErr] = useState('');

  // Feedback & stats
  const [feedback, setFeedback] = useState<null | { ok: boolean; title: string; detail?: string }>(null);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [showNoHearts, setShowNoHearts] = useState(false);

  const current = questions[index];

  // Cột trái / phải cho câu nối cặp
  const matchShuffled = useMemo(() => {
    if (current?.kind !== 'match_pairs') return { left: [], right: [] };
    return {
      left: shuffle(current.pairs),
      right: shuffle(current.pairs),
    };
  }, [current]);

  // Tự động đọc tiếng Anh khi vào câu nghe
  useEffect(() => {
    if (!current || finished) return;
    if (current.kind === 'listen_choose' || current.kind === 'speak_word') {
      const t = setTimeout(() => speakEnglish(current.word.en), 220);
      return () => clearTimeout(t);
    }
  }, [current, finished]);

  function resetQuestionState() {
    setSelectedId(null);
    setPickedTokenIdxs([]);
    setMatchLeftSel(null);
    setMatchRightSel(null);
    setMatchedIds([]);
    setMatchWrongFlash(null);
    setListening(false);
    setSpokenText('');
    setSpeechErr('');
    setFeedback(null);
  }

  function handleAnswerResult(ok: boolean, correctDisplay?: string) {
    setAnsweredCount((c) => c + 1);
    if (ok) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      setCorrectCount((c) => c + 1);
      playCorrect(nextCombo);
      const cheer = nextCombo >= 3 ? `Combo ×${nextCombo}! Quá đỉnh!` : CHEERS[index % CHEERS.length];
      setFeedback({ ok: true, title: cheer, detail: correctDisplay });
    } else {
      setCombo(0);
      playWrong();
      if (!isPro) {
        onLoseHeart();
        if (hearts <= 1) {
          setShowNoHearts(true);
        }
      }
      setFeedback({ ok: false, title: 'Chưa chính xác', detail: correctDisplay });
    }
  }

  function checkCurrent() {
    if (!current || feedback) return;

    if (current.kind === 'listen_choose' || current.kind === 'vocab_choose') {
      if (!selectedId) return;
      const ok = selectedId === current.word.id;
      handleAnswerResult(ok, `${current.word.en} (${current.word.ipa}) = ${current.word.vi}`);
      return;
    }

    if (current.kind === 'build_sentence') {
      if (pickedTokenIdxs.length === 0) return;
      const built = pickedTokenIdxs.map((i) => current.tokens[i]).join(' ');
      const ok = built.toLowerCase() === current.en.toLowerCase();
      speakEnglish(current.en);
      handleAnswerResult(ok, ok ? current.en : `Đáp án đúng: "${current.en}"`);
    }
  }

  function handleMatchTap(side: 'left' | 'right', word: VocabWord) {
    if (matchedIds.includes(word.id) || feedback) return;
    if (side === 'left') speakEnglish(word.en);
    else playTap();

    const nextLeft = side === 'left' ? word.id : matchLeftSel;
    const nextRight = side === 'right' ? word.id : matchRightSel;

    if (side === 'left') setMatchLeftSel(word.id);
    if (side === 'right') setMatchRightSel(word.id);

    if (nextLeft && nextRight) {
      if (nextLeft === nextRight) {
        const nextMatched = [...matchedIds, nextLeft];
        setMatchedIds(nextMatched);
        setMatchLeftSel(null);
        setMatchRightSel(null);
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setBestCombo((b) => Math.max(b, nextCombo));
        playMatch(nextMatched.length);

        if (current.kind === 'match_pairs' && nextMatched.length === current.pairs.length) {
          setAnsweredCount((c) => c + 1);
          setCorrectCount((c) => c + 1);
          setFeedback({ ok: true, title: 'Nối chuẩn 100%!', detail: 'Phản xạ từ vựng cực tốt!' });
        }
      } else {
        playWrong();
        setCombo(0);
        setMatchWrongFlash(`${nextLeft}|${nextRight}`);
        setTimeout(() => {
          setMatchWrongFlash(null);
          setMatchLeftSel(null);
          setMatchRightSel(null);
        }, 420);
      }
    }
  }

  function handleSpeak() {
    if (current.kind !== 'speak_word' || listening || feedback) return;
    setSpeechErr('');
    setSpokenText('');
    setListening(true);
    listenEnglishOnce(
      (transcript) => {
        setSpokenText(transcript);
        const normA = transcript.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
        const normB = current.word.en.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
        const wordsB = normB.split(' ');
        const matched = normA.includes(normB) || wordsB.some((wb) => wb.length > 2 && normA.includes(wb));
        handleAnswerResult(matched, matched ? `Bạn đọc rất chuẩn: "${transcript}"` : `Nghe được "${transcript}" — Đọc lại: "${current.word.en}"`);
      },
      (msg) => setSpeechErr(msg),
      () => setListening(false)
    );
  }

  function skipSpeak() {
    if (feedback) return;
    playTap();
    setAnsweredCount((c) => c + 1);
    setCorrectCount((c) => c + 1);
    setFeedback({ ok: true, title: 'Đã bỏ qua câu nói', detail: 'Bạn có thể luyện nói lúc thuận tiện nhé!' });
  }

  function nextStep() {
    playTap();
    if (index + 1 >= questions.length) {
      playComplete();
      setFinished(true);
      const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 100;
      const bonusXp = accuracy === 100 ? 10 : accuracy >= 80 ? 5 : 0;
      onComplete({
        lessonId: lesson.id,
        accuracy,
        xpEarned: lesson.xpReward + bonusXp,
        gemsEarned: lesson.gemReward + (accuracy === 100 ? 10 : 0),
        bestCombo,
        learnedWordIds: lesson.words.map((w) => w.id),
      });
    } else {
      setIndex((i) => i + 1);
      resetQuestionState();
    }
  }

  // ==================== MÀN HÌNH HOÀN THÀNH BÀI HỌC ====================
  if (finished) {
    const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 100;
    const bonusXp = accuracy === 100 ? 10 : accuracy >= 80 ? 5 : 0;
    const mult = isPro ? 2 : 1;
    const totalXp = (lesson.xpReward + bonusXp) * mult;
    const totalGems = (lesson.gemReward + (accuracy === 100 ? 10 : 0)) * mult;

    return (
      <div className="lesson-overlay">
        <Confetti />
        <div className="victory-box page-enter">
          <div className="victory-hero-badge">
            <UserAvatar name={userName} avatarUrl={avatarUrl} size={96} frame={frame} isPro={isPro} />
            <span className="vhb-trophy"><Trophy size={20} fill="#FDE047" color="#B45309" /></span>
          </div>
          {isPro && <div className="record-badge">👑 THƯỞNG ×2 LINGOLEE PRO!</div>}
          <h1 className="victory-title">Hoàn thành bài học!</h1>
          <p className="victory-sub">{lesson.title} · Tuyệt vời lắm!</p>

          <div className="victory-stats">
            <div className="vs-card xp">
              <div className="vs-head">TỔNG XP</div>
              <div className="vs-val"><Zap size={20} fill="currentColor" /> +{totalXp}</div>
            </div>
            <div className="vs-card gems">
              <div className="vs-head">KIM CƯƠNG</div>
              <div className="vs-val"><Gem size={20} /> +{totalGems}</div>
            </div>
            <div className="vs-card acc">
              <div className="vs-head">CHÍNH XÁC</div>
              <div className="vs-val"><Target size={20} /> {accuracy}%</div>
            </div>
          </div>

          <button type="button" className="duo-btn brand full lg" onClick={() => { playTap(); onExit(); }}>
            TIẾP TỤC HÀNH TRÌNH
          </button>
        </div>
      </div>
    );
  }

  const progressPct = Math.round(((index + (feedback ? 1 : 0)) / questions.length) * 100);
  const canCheck =
    !feedback &&
    ((current.kind === 'listen_choose' && Boolean(selectedId)) ||
      (current.kind === 'vocab_choose' && Boolean(selectedId)) ||
      (current.kind === 'build_sentence' && pickedTokenIdxs.length > 0));

  return (
    <div className="lesson-overlay">
      {/* ---------- Thanh tiến độ trên cùng ---------- */}
      <header className="lesson-top">
        <button type="button" className="close-btn" onClick={onExit} aria-label="Thoát bài học">
          <X size={24} />
        </button>

        <div className="lp-track">
          <div className={`lp-fill ${combo >= 3 ? 'hot' : ''}`} style={{ width: `${Math.max(6, progressPct)}%` }}>
            <span className="lp-shine" />
          </div>
        </div>

        <div className="lesson-hearts">
          {combo >= 2 && (
            <span className="combo-pill">
              <Flame size={15} fill="currentColor" /> ×{combo}
            </span>
          )}
          <span className="heart-count">
            <Heart size={20} fill="#F43F5E" color="#F43F5E" />
            <b>{isPro ? <InfinityIcon size={18} /> : hearts}</b>
          </span>
        </div>
      </header>

      {/* ---------- Nội dung câu hỏi ---------- */}
      <main className="lesson-body">
        <div className="lesson-inner" key={index}>
          {/* 1. NGHE & CHỌN NGHĨA */}
          {current.kind === 'listen_choose' && (
            <>
              <div className="q-badge">NGHE &amp; CHỌN NGHĨA ĐÚNG</div>
              <h2 className="q-title">Bạn nghe thấy từ gì?</h2>

              <div className="audio-hero">
                <div className="lesson-icon-orb">
                  <Headphones size={30} />
                </div>
                <div className="audio-bubble">
                  <button
                    type="button"
                    className="duo-btn blue audio-main"
                    onClick={() => speakEnglish(current.word.en, false)}
                  >
                    <Volume2 size={24} />
                    <span>Nghe phát âm</span>
                  </button>
                  <button
                    type="button"
                    className="duo-btn ghost audio-slow"
                    onClick={() => speakEnglish(current.word.en, true)}
                    title="Nghe chậm"
                    aria-label="Nghe chậm"
                  >
                    <Turtle size={20} />
                  </button>
                </div>
              </div>

              <div className="options-grid">
                {current.options.map((opt, idx) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(feedback)}
                    className={`opt-card ${selectedId === opt.id ? 'selected' : ''} ${
                      feedback && opt.id === current.word.id ? 'correct' : ''
                    } ${feedback && !feedback.ok && selectedId === opt.id ? 'wrong' : ''}`}
                    onClick={() => {
                      playTap();
                      setSelectedId(opt.id);
                    }}
                  >
                    <span className="opt-num">{idx + 1}</span>
                    <span className="opt-text">{opt.vi}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {/* 2. CHỌN TỪ TIẾNG ANH ĐÚNG */}
          {current.kind === 'vocab_choose' && (
            <>
              <div className="q-badge">CHỌN TỪ TIẾNG ANH</div>
              <h2 className="q-title">“{current.word.vi}” trong tiếng Anh là gì?</h2>

              <div className="options-grid">
                {current.options.map((opt, idx) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(feedback)}
                    className={`opt-card ${selectedId === opt.id ? 'selected' : ''} ${
                      feedback && opt.id === current.word.id ? 'correct' : ''
                    } ${feedback && !feedback.ok && selectedId === opt.id ? 'wrong' : ''}`}
                    onClick={() => {
                      speakEnglish(opt.en);
                      setSelectedId(opt.id);
                    }}
                  >
                    <span className="opt-num">{idx + 1}</span>
                    <div className="opt-col">
                      <span className="opt-text">{opt.en}</span>
                      <span className="opt-ipa">{opt.ipa}</span>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}

          {/* 3. GHÉP CÂU HOÀN CHỈNH */}
          {current.kind === 'build_sentence' && (
            <>
              <div className="q-badge">GHÉP CÂU GIAO TIẾP</div>
              <h2 className="q-title">Dịch câu này sang tiếng Anh</h2>

              <div className="prompt-row">
                <div className="lesson-icon-orb">
                  <MessageSquareQuote size={28} />
                </div>
                <div className="speech-bubble">{current.vi}</div>
              </div>

              <div className="answer-tray">
                {pickedTokenIdxs.length === 0 && (
                  <span className="tray-hint">Chọn từ bên dưới...</span>
                )}
                {pickedTokenIdxs.map((tIdx) => (
                  <button
                    key={tIdx}
                    type="button"
                    disabled={Boolean(feedback)}
                    className="word-tile picked"
                    onClick={() => {
                      playTap();
                      setPickedTokenIdxs((arr) => arr.filter((x) => x !== tIdx));
                    }}
                  >
                    {current.tokens[tIdx]}
                  </button>
                ))}
              </div>

              <div className="word-bank">
                {current.tokens.map((tok, tIdx) => {
                  const used = pickedTokenIdxs.includes(tIdx);
                  return (
                    <button
                      key={`${tok}_${tIdx}`}
                      type="button"
                      disabled={used || Boolean(feedback)}
                      className={`word-tile ${used ? 'used' : ''}`}
                      onClick={() => {
                        speakEnglish(tok);
                        setPickedTokenIdxs((arr) => [...arr, tIdx]);
                      }}
                    >
                      {tok}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* 4. NỐI CẶP TỪ */}
          {current.kind === 'match_pairs' && (
            <>
              <div className="q-badge">NỐI CẶP TỪ NHANH</div>
              <h2 className="q-title">Chạm nối từ tiếng Anh với nghĩa đúng</h2>

              <div className="match-cols">
                <div className="match-col">
                  {matchShuffled.left.map((w) => {
                    const done = matchedIds.includes(w.id);
                    const sel = matchLeftSel === w.id;
                    const err = matchWrongFlash?.startsWith(`${w.id}|`);
                    return (
                      <button
                        key={w.id}
                        type="button"
                        disabled={done}
                        className={`match-card ${done ? 'done' : ''} ${sel ? 'selected' : ''} ${err ? 'wrong' : ''}`}
                        onClick={() => handleMatchTap('left', w)}
                      >
                        <Volume2 size={15} className="mc-sp" />
                        <span>{w.en}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="match-col">
                  {matchShuffled.right.map((w) => {
                    const done = matchedIds.includes(w.id);
                    const sel = matchRightSel === w.id;
                    const err = matchWrongFlash?.endsWith(`|${w.id}`);
                    return (
                      <button
                        key={w.id}
                        type="button"
                        disabled={done}
                        className={`match-card ${done ? 'done' : ''} ${sel ? 'selected' : ''} ${err ? 'wrong' : ''}`}
                        onClick={() => handleMatchTap('right', w)}
                      >
                        <span>{w.vi}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* 5. LUYỆN NÓI PHÁT ÂM */}
          {current.kind === 'speak_word' && (
            <>
              <div className="q-badge">LUYỆN PHÁT ÂM</div>
              <h2 className="q-title">Đọc to cụm từ này nhé!</h2>

              <div className="speak-card">
                <div className="sc-en">{current.word.en}</div>
                <div className="sc-ipa">{current.word.ipa}</div>
                <div className="sc-vi">{current.word.vi}</div>
                <button type="button" className="duo-btn ghost sm" onClick={() => speakEnglish(current.word.en, false)}>
                  <Volume2 size={18} /> Nghe mẫu
                </button>
              </div>

              <div className="speak-actions">
                <button
                  type="button"
                  disabled={Boolean(feedback)}
                  className={`duo-btn blue lg mic-btn ${listening ? 'pulsing' : ''}`}
                  onClick={handleSpeak}
                >
                  <Mic size={22} />
                  <span>{listening ? 'Đang nghe bạn nói...' : 'Bấm để nói'}</span>
                </button>
                {spokenText && <p className="spoken-res">Bạn vừa đọc: “{spokenText}”</p>}
                {speechErr && <p className="spoken-err">{speechErr}</p>}
                {!feedback && (
                  <button type="button" className="skip-link" onClick={skipSpeak}>
                    Bỏ qua
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </main>

      {/* ---------- Thanh kiểm tra / phản hồi đáy ---------- */}
      <footer className={`lesson-foot ${feedback ? (feedback.ok ? 'ok' : 'bad') : ''}`}>
        <div className="lf-inner">
          {feedback ? (
            <>
              <div className="lf-msg">
                <div className="lf-title">
                  {feedback.ok && <Sparkles size={20} />}
                  <span>{feedback.title}</span>
                </div>
                {feedback.detail && <div className="lf-detail">{feedback.detail}</div>}
              </div>
              <button
                type="button"
                className={`duo-btn ${feedback.ok ? 'green' : 'red'} lf-btn`}
                onClick={nextStep}
              >
                TIẾP TỤC
              </button>
            </>
          ) : (
            <div className="lf-check-row">
              <span className="lf-step">Câu {index + 1}/{questions.length}</span>
              {current.kind !== 'match_pairs' && current.kind !== 'speak_word' && (
                <button
                  type="button"
                  disabled={!canCheck}
                  className="duo-btn brand lf-btn"
                  onClick={checkCurrent}
                >
                  KIỂM TRA
                </button>
              )}
            </div>
          )}
        </div>
      </footer>

      {/* ---------- Hết tim ---------- */}
      {showNoHearts && (
        <div className="modal-mask">
          <div className="modal-card page-enter">
            <div className="lesson-icon-orb danger">
              <Heart size={32} fill="currentColor" />
            </div>
            <h3>Hết tim!</h3>
            <p className="muted">Dùng 50 Kim cương để hồi đầy 5 tim ngay.</p>
            <div className="modal-btns">
              <button
                type="button"
                disabled={gems < 50}
                className="duo-btn blue full"
                onClick={() => {
                  if (onRefillHearts()) setShowNoHearts(false);
                }}
              >
                <Gem size={18} /> Hồi đầy 5 tim (50 💎)
              </button>
              <button type="button" className="duo-btn ghost full" onClick={() => setShowNoHearts(false)}>
                Tiếp tục luyện tập
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
