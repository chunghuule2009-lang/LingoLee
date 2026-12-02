import { useEffect, useRef } from 'react';
import {
  ArrowUp,
  Award,
  Briefcase,
  Check,
  Coffee,
  Crown,
  Film,
  GraduationCap,
  Hand,
  HeartPulse,
  Home,
  Lock,
  Plane,
  Play,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  Sun,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import { UNITS, ALL_LESSONS, ALL_WORDS } from '../data/curriculum';
import type { Lesson, UserProgress } from '../types';
import { getT } from '../i18n/translations';
import { UserAvatar } from './UserAvatar';
import { playTap } from '../utils/audio';

interface LearningPathProps {
  progress: UserProgress;
  onStartLesson: (lesson: Lesson) => void;
}

function UnitIcon({ name }: { name: string }) {
  switch (name) {
    case 'coffee': return <Coffee size={20} />;
    case 'plane': return <Plane size={20} />;
    case 'briefcase': return <Briefcase size={20} />;
    case 'smartphone': return <Smartphone size={20} />;
    case 'bag': return <ShoppingBag size={20} />;
    case 'heart': return <HeartPulse size={20} />;
    case 'users': return <Users size={20} />;
    case 'film': return <Film size={20} />;
    case 'sparkles': return <Sparkles size={20} />;
    case 'grad': return <GraduationCap size={20} />;
    case 'home': return <Home size={20} />;
    case 'sun': return <Sun size={20} />;
    case 'chart': return <TrendingUp size={20} />;
    case 'award': return <Award size={20} />;
    default: return <Hand size={20} />;
  }
}

/** Hành trình Leo Tháp LingoLee: Khởi đầu từ Tầng 1 ở DƯỚI cùng và chinh phục dần LÊN ĐỈNH (Tầng 15) */
export function LearningPath({ progress, onStartLesson }: LearningPathProps) {
  const t = getT(progress.language);
  const activeCardRef = useRef<HTMLDivElement>(null);

  const firstUnfinishedIdx = ALL_LESSONS.findIndex((l) => !progress.completedLessons[l.id]);
  const activeGlobalIdx = firstUnfinishedIdx === -1 ? ALL_LESSONS.length - 1 : firstUnfinishedIdx;
  const totalDone = Object.keys(progress.completedLessons).length;
  const totalPct = Math.round((totalDone / ALL_LESSONS.length) * 100);

  // Ánh xạ chỉ số toàn cục cho mỗi bài học (0 -> 44)
  const globalIndexById = new Map<string, number>();
  ALL_LESSONS.forEach((l, idx) => globalIndexById.set(l.id, idx));

  // Tự động cuộn xuống đúng Tầng đang học (Tầng 1 ở đáy khi mới bắt đầu)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      activeCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, []);

  // Đảo ngược thứ tự: Đỉnh 15 ở trên cùng -> Khởi đầu Tầng 1 ở dưới cùng
  const reversedUnits = [...UNITS].reverse();

  return (
    <div className="tower-wrap page-enter">
      {/* Thanh điều hướng nhanh về tầng đang học */}
      <div className="tower-sticky-bar">
        <div className="tsb-info">
          <span className="tsb-pill">
            <ArrowUp size={13} strokeWidth={3} /> Leo từ dưới lên đỉnh
          </span>
          <span className="tsb-prog">
            {totalDone}/{ALL_LESSONS.length} {t.lessonsWord.toLowerCase()} ({totalPct}%)
          </span>
        </div>
        <button
          type="button"
          className="duo-btn brand xs"
          onClick={() => {
            playTap();
            activeCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }}
        >
          <Target size={14} /> Bài hiện tại
        </button>
      </div>

      {/* ĐỈNH THÁP (TẦNG 15) */}
      <div className="tower-summit">
        <div className="summit-crown">
          <Crown size={28} fill="#FDE047" color="#FDE047" />
        </div>
        <h2>Đỉnh Cao LingoLee</h2>
        <p>{UNITS.length} tầng · {ALL_LESSONS.length} bài · {ALL_WORDS.length} từ vựng</p>
      </div>

      {/* CÁC TẦNG TỪ 15 XUỐNG 1 (NGƯỜI HỌC LEO TỪ 1 LÊN 15) */}
      <div className="tower-spine-list">
        {reversedUnits.map((unit) => {
          const doneInUnit = unit.lessons.filter((l) => Boolean(progress.completedLessons[l.id])).length;
          const reversedLessons = [...unit.lessons].reverse();
          const unitCompleted = doneInUnit === unit.lessons.length;

          return (
            <section key={unit.id} className="tower-floor">
              <div className="tf-lessons">
                {reversedLessons.map((lesson) => {
                  const gIdx = globalIndexById.get(lesson.id) ?? 0;
                  const completion = progress.completedLessons[lesson.id];
                  const isDone = Boolean(completion);
                  const isCurrent = gIdx === activeGlobalIdx && !isDone;
                  const isUnlocked = isDone || gIdx <= activeGlobalIdx;

                  return (
                    <div
                      key={lesson.id}
                      ref={isCurrent ? activeCardRef : undefined}
                      className={`climb-row ${isCurrent ? 'current' : ''} ${isDone ? 'done' : ''} ${!isUnlocked ? 'locked' : ''}`}
                    >
                      {/* Trục cột leo dọc bên trái */}
                      <div className="climb-rail" aria-hidden="true">
                        <span className={`rail-line top ${isDone ? 'lit' : ''}`} />
                        <span
                          className={`rail-node ${isDone ? 'done' : isCurrent ? 'current' : 'locked'}`}
                          style={isCurrent ? { background: unit.color, boxShadow: `0 0 0 5px ${unit.color}33` } : undefined}
                        >
                          {isDone ? (
                            <Check size={14} strokeWidth={3.2} />
                          ) : isCurrent ? (
                            <ArrowUp size={15} strokeWidth={3.2} />
                          ) : (
                            <Lock size={12} />
                          )}
                        </span>
                        <span className={`rail-line bottom ${isDone || isCurrent ? 'lit' : ''}`} />
                      </div>

                      {/* Thẻ bài học nằm ngang hiện đại */}
                      <button
                        type="button"
                        disabled={!isUnlocked}
                        onClick={() => {
                          playTap();
                          onStartLesson(lesson);
                        }}
                        className={`climb-card ${isCurrent ? 'current' : ''} ${isDone ? 'done' : ''} ${!isUnlocked ? 'locked' : ''}`}
                        style={isCurrent ? { borderColor: unit.color, boxShadow: `0 5px 0 ${unit.color}` } : undefined}
                      >
                        <div className="cc-main">
                          <div className="cc-meta">
                            <span className="cc-step" style={isUnlocked ? { color: unit.color } : undefined}>
                              {t.unitLabel} {unit.id} · BÀI {lesson.order}
                            </span>
                            <span className="cc-words">{lesson.words.length} từ</span>
                            <span className="cc-xp">+{progress.isPro ? lesson.xpReward * 2 : lesson.xpReward} XP</span>
                          </div>
                          <div className="cc-title">{lesson.title}</div>
                          <div className="cc-sub">{lesson.subtitle}</div>
                        </div>

                        <div className="cc-right">
                          {isCurrent ? (
                            <div className="cc-active-right">
                              <UserAvatar
                                name={progress.userName}
                                avatarUrl={progress.avatarUrl}
                                size={42}
                                frame={progress.equippedFrame}
                                isPro={progress.isPro}
                              />
                              <span className="cc-play-pill" style={{ background: unit.color }}>
                                <Play size={13} fill="currentColor" /> {t.startBtn}
                              </span>
                            </div>
                          ) : isDone && completion ? (
                            <div className="cc-done-right">
                              <span className="nc-stars">
                                {[1, 2, 3].map((s) => (
                                  <Star
                                    key={s}
                                    size={14}
                                    fill={s <= completion.stars ? '#F59E0B' : 'none'}
                                    color={s <= completion.stars ? '#F59E0B' : 'var(--text-3)'}
                                  />
                                ))}
                              </span>
                              <span className="cc-replay">Ôn lại</span>
                            </div>
                          ) : (
                            <span className="cc-lock-badge">
                              <Lock size={16} />
                            </span>
                          )}
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Cổng đánh dấu Tầng nằm phía DƯỚI mỗi nhóm bài để tạo cảm giác bước lên tầng */}
              <div
                className={`tower-gate ${unitCompleted ? 'completed' : ''}`}
                style={{
                  background: `linear-gradient(135deg, ${unit.color}, ${unit.colorDark})`,
                }}
              >
                <div className="tg-icon">
                  <UnitIcon name={unit.icon} />
                </div>
                <div className="tg-text">
                  <span className="tg-kicker">
                    {t.unitLabel} {unit.id} · {doneInUnit}/{unit.lessons.length} {t.lessonsWord}
                  </span>
                  <h3>{unit.title}</h3>
                </div>
                <span className="tg-arrow">
                  <ArrowUp size={18} strokeWidth={2.8} />
                </span>
              </div>
            </section>
          );
        })}
      </div>

      {/* ĐIỂM XUẤT PHÁT DƯỚI CÙNG */}
      <div className="tower-base">
        <ArrowUp size={18} strokeWidth={3} />
        <span>Điểm xuất phát · Leo lên từng tầng để chinh phục 450 từ!</span>
      </div>
    </div>
  );
}
