import { useMemo, useState } from 'react';
import { Crown, Gem, Heart, Shield, ShoppingBag, Trophy, Check, ArrowUp } from 'lucide-react';
import type { AvatarFrame, UserProgress } from '../types';
import { UserAvatar } from './UserAvatar';
import { SHOP_FRAMES } from '../utils/storage';
import { getT } from '../i18n/translations';
import { playGem, playTap } from '../utils/audio';

interface LeaderboardShopProps {
  progress: UserProgress;
  onBuyHeartRefill: () => void;
  onBuyFreeze: () => void;
  onBuyOrEquipFrame: (frame: AvatarFrame, price: number) => void;
}

const RIVALS: { name: string; xp: number; frame: AvatarFrame; isPro?: boolean }[] = [
  { name: 'Minh Anh', xp: 420, frame: 'gold', isPro: true },
  { name: 'Tuấn Kiệt', xp: 345, frame: 'diamond', isPro: true },
  { name: 'Khánh Linh', xp: 280, frame: 'aurora' },
  { name: 'Hoàng Nam', xp: 210, frame: 'fire' },
  { name: 'Thảo Vy', xp: 155, frame: 'neon' },
  { name: 'Đức Huy', xp: 95, frame: 'none' },
  { name: 'Bảo Ngọc', xp: 45, frame: 'none' },
  { name: 'Quang Minh', xp: 15, frame: 'none' },
];

export function LeaderboardShop({
  progress,
  onBuyHeartRefill,
  onBuyFreeze,
  onBuyOrEquipFrame,
}: LeaderboardShopProps) {
  const t = getT(progress.language);
  const [subTab, setSubTab] = useState<'league' | 'shop'>('league');

  const league = useMemo(() => {
    if (progress.weeklyXp >= 400) return { name: 'Giải Kim Cương', color: '#0EA5E9' };
    if (progress.weeklyXp >= 220) return { name: 'Giải Vàng', color: '#F59E0B' };
    if (progress.weeklyXp >= 90) return { name: 'Giải Bạc', color: '#94A3B8' };
    return { name: 'Giải Đồng', color: '#D97706' };
  }, [progress.weeklyXp]);

  const ranked = useMemo(() => {
    const all = [
      ...RIVALS.map((r) => ({ ...r, avatarUrl: null as string | null, isMe: false })),
      {
        name: progress.userName,
        xp: progress.weeklyXp,
        frame: progress.equippedFrame,
        avatarUrl: progress.avatarUrl,
        isPro: progress.isPro,
        isMe: true,
      },
    ];
    return all.sort((a, b) => b.xp - a.xp);
  }, [progress.userName, progress.weeklyXp, progress.equippedFrame, progress.avatarUrl, progress.isPro]);

  return (
    <div className="ls-wrap page-enter">
      <div className="section-top">
        <div>
          <h1 className="page-h1">{subTab === 'league' ? t.leagueTitle : t.shopTitle}</h1>
          <p className="muted">
            {subTab === 'league' ? `${league.name} · Top 3` : t.shopGems(progress.gems)}
          </p>
        </div>

        <div className="seg-tabs">
          <button type="button" className={subTab === 'league' ? 'active' : ''} onClick={() => { playTap(); setSubTab('league'); }}>
            <Trophy size={15} /> {t.tabLeague}
          </button>
          <button type="button" className={subTab === 'shop' ? 'active' : ''} onClick={() => { playTap(); setSubTab('shop'); }}>
            <ShoppingBag size={15} /> {t.tabShop}
          </button>
        </div>
      </div>

      {subTab === 'league' ? (
        <>
          <div className="league-banner" style={{ borderColor: `${league.color}55` }}>
            <div className="lb-trophy" style={{ background: `${league.color}20`, color: league.color }}>
              <Crown size={28} />
            </div>
            <div>
              <h2>{league.name}</h2>
              <p className="muted">Học bài và chơi 4 Mini-game để leo Top 3 nhận huy hiệu tuần!</p>
            </div>
          </div>

          <div className="rank-list">
            {ranked.map((player, idx) => {
              const rank = idx + 1;
              const isTop3 = rank <= 3;
              return (
                <div key={`${player.name}_${idx}`} className={`rank-row ${player.isMe ? 'me' : ''}`}>
                  <div className={`rank-num ${rank === 1 ? 'gold' : rank === 2 ? 'silver' : rank === 3 ? 'bronze' : ''}`}>
                    {rank}
                  </div>
                  <UserAvatar
                    name={player.name}
                    avatarUrl={player.avatarUrl}
                    size={42}
                    frame={player.frame}
                    isPro={Boolean(player.isPro)}
                  />
                  <div className="rr-info">
                    <span className="rr-name">
                      {player.name}
                      {player.isPro && <span className="pro-chip sm">PRO</span>}
                    </span>
                    {isTop3 && (
                      <span className="rr-zone"><ArrowUp size={12} /> {t.promoZone}</span>
                    )}
                  </div>
                  <div className="rr-xp">{player.xp} XP</div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="shop-sections">
          <div className="shop-group">
            <h2 className="sg-title">{t.powerUps}</h2>
            <div className="shop-grid">
              <div className="shop-card">
                <div className="sh-ic" style={{ background: 'rgba(244, 63, 94, 0.14)', color: '#F43F5E' }}>
                  <Heart size={26} fill="currentColor" />
                </div>
                <div className="sh-body">
                  <b>{t.refillHearts}</b>
                  <p className="muted">
                    {progress.isPro ? 'Tim vô hạn ∞' : `${progress.hearts}/${progress.maxHearts} tim`}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={progress.isPro || progress.hearts >= progress.maxHearts || progress.gems < 50}
                  className="duo-btn blue sm"
                  onClick={() => {
                    playGem();
                    onBuyHeartRefill();
                  }}
                >
                  {progress.isPro ? '∞ PRO' : progress.hearts >= progress.maxHearts ? 'Đầy' : <><Gem size={14} /> 50</>}
                </button>
              </div>

              <div className="shop-card">
                <div className="sh-ic" style={{ background: 'rgba(14, 165, 233, 0.15)', color: '#0EA5E9' }}>
                  <Shield size={26} />
                </div>
                <div className="sh-body">
                  <b>{t.streakFreeze}</b>
                  <p className="muted">Đang có {progress.streakFreezes} lá chắn</p>
                </div>
                <button
                  type="button"
                  disabled={progress.streakFreezes >= 3 || progress.gems < 80}
                  className="duo-btn blue sm"
                  onClick={() => {
                    playGem();
                    onBuyFreeze();
                  }}
                >
                  {progress.streakFreezes >= 3 ? 'Tối đa' : <><Gem size={14} /> 80</>}
                </button>
              </div>
            </div>
          </div>

          <div className="shop-group">
            <h2 className="sg-title">{t.vipFrames}</h2>
            <div className="outfit-grid">
              {SHOP_FRAMES.map((item) => {
                const owned = progress.isPro || progress.ownedFrames.includes(item.id);
                const equipped = progress.equippedFrame === item.id;
                return (
                  <div key={item.id} className={`outfit-card ${equipped ? 'equipped' : ''}`}>
                    <UserAvatar
                      name={progress.userName}
                      avatarUrl={progress.avatarUrl}
                      size={66}
                      frame={item.id}
                      isPro={item.id === 'gold' || item.id === 'diamond'}
                    />
                    <b>{item.name}</b>
                    <span className="oc-desc">{item.desc}</span>
                    {equipped ? (
                      <button
                        type="button"
                        className="duo-btn ghost sm full"
                        onClick={() => { playTap(); onBuyOrEquipFrame('none', 0); }}
                      >
                        <Check size={15} /> {t.equipped}
                      </button>
                    ) : owned ? (
                      <button
                        type="button"
                        className="duo-btn brand sm full"
                        onClick={() => { playTap(); onBuyOrEquipFrame(item.id, 0); }}
                      >
                        {progress.isPro && !progress.ownedFrames.includes(item.id) ? t.unlockedPro : t.equipNow}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={progress.gems < item.price}
                        className="duo-btn gold sm full"
                        onClick={() => { playGem(); onBuyOrEquipFrame(item.id, item.price); }}
                      >
                        <Gem size={14} /> {item.price}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
