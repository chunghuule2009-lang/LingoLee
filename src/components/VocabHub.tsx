import { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, RotateCw, Search, Turtle, Volume2, Layers, RefreshCw } from 'lucide-react';
import { ALL_WORDS, UNITS } from '../data/curriculum';
import type { UserProgress, VocabWord } from '../types';
import { getT } from '../i18n/translations';
import { playCorrect, playTap, speakEnglish } from '../utils/audio';

interface VocabHubProps {
  progress: UserProgress;
  onMarkWord: (wordId: string, mastered: boolean) => void;
}

export function VocabHub({ progress, onMarkWord }: VocabHubProps) {
  const t = getT(progress.language);
  const [mode, setMode] = useState<'flashcards' | 'list'>('flashcards');
  const [unitFilter, setUnitFilter] = useState<number>(0);
  const [search, setSearch] = useState('');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_WORDS.filter((w) => {
      if (unitFilter > 0 && w.unitId !== unitFilter) return false;
      if (q && !w.en.toLowerCase().includes(q) && !w.vi.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [unitFilter, search]);

  const deck = filtered.length > 0 ? filtered : ALL_WORDS;
  const safeIdx = cardIdx % deck.length;
  const activeCard: VocabWord = deck[safeIdx];
  const isMastered = progress.masteredWords.includes(activeCard.id);

  function goCard(next: number) {
    setFlipped(false);
    setCardIdx((next + deck.length) % deck.length);
  }

  function handleMark(mastered: boolean) {
    if (mastered) playCorrect(2);
    else playTap();
    onMarkWord(activeCard.id, mastered);
    setFlipped(false);
    setTimeout(() => setCardIdx((i) => (i + 1) % deck.length), 140);
  }

  return (
    <div className="vocab-wrap page-enter">
      <div className="section-top">
        <div>
          <h1 className="page-h1">{t.vocabTitle}</h1>
          <p className="muted">{t.vocabMastered(progress.masteredWords.length, ALL_WORDS.length)}</p>
        </div>
        <div className="seg-tabs">
          <button type="button" className={mode === 'flashcards' ? 'active' : ''} onClick={() => { playTap(); setMode('flashcards'); }}>
            <Layers size={15} /> {t.flashcards3d}
          </button>
          <button type="button" className={mode === 'list' ? 'active' : ''} onClick={() => { playTap(); setMode('list'); }}>
            <BookOpen size={15} /> {t.wordList}
          </button>
        </div>
      </div>

      {/* Bộ lọc theo chặng */}
      <div className="unit-chips">
        <button type="button" className={unitFilter === 0 ? 'active' : ''} onClick={() => { setUnitFilter(0); setCardIdx(0); setFlipped(false); }}>
          {t.allWords(ALL_WORDS.length)}
        </button>
        {UNITS.map((u) => (
          <button
            key={u.id}
            type="button"
            className={unitFilter === u.id ? 'active' : ''}
            style={unitFilter === u.id ? { background: u.color, borderColor: u.color, color: '#fff' } : undefined}
            onClick={() => { setUnitFilter(u.id); setCardIdx(0); setFlipped(false); }}
          >
            {t.unitLabel} {u.id}
          </button>
        ))}
      </div>

      {mode === 'flashcards' ? (
        <div className="flashcard-stage">
          <div className="fc-counter">
            <span>{safeIdx + 1} / {deck.length}</span>
            {isMastered && <span className="fc-badge ok"><CheckCircle2 size={14} /> {t.masteredBtn}</span>}
          </div>

          <div
            className={`fc-scene ${flipped ? 'flipped' : ''}`}
            onClick={() => {
              playTap();
              if (!flipped) speakEnglish(activeCard.en);
              setFlipped((f) => !f);
            }}
            role="button"
            tabIndex={0}
            aria-label="Lật thẻ từ vựng"
          >
            <div className="fc-card">
              <div className="fc-face front">
                <span className="fc-hint">{t.tapToFlip}</span>
                <div className="fc-en">{activeCard.en}</div>
                <div className="fc-ipa">{activeCard.ipa}</div>
                <div className="fc-audio-row" onClick={(e) => e.stopPropagation()}>
                  <button type="button" className="duo-btn blue sm" onClick={() => speakEnglish(activeCard.en, false)}>
                    <Volume2 size={17} /> {t.listen}
                  </button>
                  <button type="button" className="duo-btn ghost sm" onClick={() => speakEnglish(activeCard.en, true)} title="Nghe chậm">
                    <Turtle size={17} />
                  </button>
                </div>
              </div>

              <div className="fc-face back">
                <span className="fc-hint">{t.meaningLabel}</span>
                <div className="fc-vi">{activeCard.vi}</div>
                <div className="fc-ex-box" onClick={(e) => e.stopPropagation()}>
                  <div className="fc-ex-en">
                    <span>“{activeCard.exampleEn}”</span>
                    <button type="button" className="mini-sp" onClick={() => speakEnglish(activeCard.exampleEn)}>
                      <Volume2 size={15} />
                    </button>
                  </div>
                  <div className="fc-ex-vi">{activeCard.exampleVi}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="fc-controls">
            <button type="button" className="duo-btn orange" onClick={() => handleMark(false)}>
              <RefreshCw size={17} /> {t.needReview}
            </button>
            <button type="button" className="duo-btn ghost" onClick={() => goCard(safeIdx + 1)}>
              <RotateCw size={17} /> {t.skip}
            </button>
            <button type="button" className="duo-btn brand" onClick={() => handleMark(true)}>
              <CheckCircle2 size={17} /> {t.masteredBtn}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="vocab-list">
            {filtered.map((w) => {
              const mastered = progress.masteredWords.includes(w.id);
              return (
                <div key={w.id} className="vocab-row">
                  <button
                    type="button"
                    className="vr-audio"
                    onClick={() => speakEnglish(w.en)}
                    aria-label={`Nghe ${w.en}`}
                  >
                    <Volume2 size={18} />
                  </button>
                  <div className="vr-main">
                    <div className="vr-top">
                      <b>{w.en}</b>
                      <span className="vr-ipa">{w.ipa}</span>
                    </div>
                    <div className="vr-vi">{w.vi}</div>
                    <div className="vr-ex">{w.exampleEn}</div>
                  </div>
                  <button
                    type="button"
                    className={`vr-check ${mastered ? 'done' : ''}`}
                    onClick={() => {
                      playTap();
                      onMarkWord(w.id, !mastered);
                    }}
                  >
                    <CheckCircle2 size={20} />
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
