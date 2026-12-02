import { useState } from 'react';
import { Check, Crown, Infinity as InfinityIcon, ShieldCheck, Sparkles, X, Zap } from 'lucide-react';
import { playComplete, playTap } from '../utils/audio';

interface ProModalProps {
  isPro: boolean;
  proPlan: 'trial' | 'monthly' | 'yearly' | null;
  proExpiresAt: number | null;
  onActivatePro: (plan: 'trial' | 'monthly' | 'yearly') => void;
  onCancelPro: () => void;
  onClose: () => void;
}

export function ProModal({ isPro, proPlan, proExpiresAt, onActivatePro, onCancelPro, onClose }: ProModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<'trial' | 'monthly' | 'yearly'>(proPlan ?? 'trial');

  const plans = [
    {
      id: 'trial' as const,
      name: 'Dùng thử 7 ngày',
      price: '0đ',
      sub: 'Trải nghiệm toàn bộ tính năng Pro ngay lập tức',
      badge: 'PHỔ BIẾN',
    },
    {
      id: 'monthly' as const,
      name: 'Gói Tháng',
      price: '49.000đ',
      sub: 'Thanh toán linh hoạt theo tháng',
      badge: null,
    },
    {
      id: 'yearly' as const,
      name: 'Gói Năm',
      price: '399.000đ',
      sub: 'Chỉ 33.000đ/tháng · Tiết kiệm 32%',
      badge: 'TIẾT KIỆM',
    },
  ];

  const expiryText = proExpiresAt
    ? new Date(proExpiresAt).toLocaleDateString('vi-VN')
    : 'Không giới hạn';

  return (
    <div className="modal-mask" onClick={onClose}>
      <div className="pro-modal page-enter" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-x light" onClick={onClose} aria-label="Đóng">
          <X size={20} />
        </button>

        <div className="pm-hero">
          <div className="pm-crown-orb">
            <Crown size={34} fill="#FDE047" color="#FDE047" />
          </div>
          <span className="pro-badge">LINGOLEE PRO</span>
          <h2>{isPro ? 'Gói Pro đang hoạt động!' : 'Mở khóa trải nghiệm không giới hạn'}</h2>
          <p>
            {isPro
              ? `Hiệu lực đến ${expiryText} · Tất cả đặc quyền VIP đã được bật sẵn cho bạn.`
              : 'Học thả ga không giới hạn tim, nhận ×2 thưởng và đeo toàn bộ khung VIP!'}
          </p>
        </div>

        <div className="pm-body">
          <div className="pm-perks-grid">
            <div className="pm-perk">
              <InfinityIcon size={18} color="var(--brand)" />
              <div>
                <b>Tim vô hạn (∞)</b>
                <span>Làm sai không bao giờ mất tim</span>
              </div>
            </div>
            <div className="pm-perk">
              <Zap size={18} color="#F59E0B" fill="#F59E0B" />
              <div>
                <b>Nhân đôi ×2 XP &amp; Kim cương</b>
                <span>Leo Top 1 bảng xếp hạng siêu tốc</span>
              </div>
            </div>
            <div className="pm-perk">
              <Sparkles size={18} color="#EC4899" />
              <div>
                <b>Mở toàn bộ 5 Khung Avatar VIP</b>
                <span>Khung Vàng, Kim Cương, Cực Quang miễn phí</span>
              </div>
            </div>
            <div className="pm-perk">
              <ShieldCheck size={18} color="#10B981" />
              <div>
                <b>Huy hiệu PRO &amp; Không quảng cáo</b>
                <span>Tập trung 100% nâng trình tiếng Anh</span>
              </div>
            </div>
          </div>

          {!isPro ? (
            <>
              <div className="pm-plans">
                {plans.map((p) => {
                  const active = selectedPlan === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={`pm-plan ${active ? 'active' : ''}`}
                      onClick={() => { playTap(); setSelectedPlan(p.id); }}
                    >
                      <div className="pmp-left">
                        <span className={`pmp-radio ${active ? 'on' : ''}`}>
                          {active && <Check size={12} strokeWidth={3.5} color="#fff" />}
                        </span>
                        <div>
                          <b>{p.name}</b>
                          <span>{p.sub}</span>
                        </div>
                      </div>
                      <div className="pmp-right">
                        {p.badge && <span className="pmp-tag">{p.badge}</span>}
                        <b>{p.price}</b>
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className="duo-btn brand full lg"
                onClick={() => {
                  playComplete();
                  onActivatePro(selectedPlan);
                  onClose();
                }}
              >
                <Crown size={18} /> KÍCH HOẠT PRO NGAY
              </button>
            </>
          ) : (
            <div className="pm-active-actions">
              <button type="button" className="duo-btn brand full" onClick={onClose}>
                Tiếp tục học
              </button>
              <button
                type="button"
                className="duo-btn red-soft full sm"
                onClick={() => {
                  playTap();
                  onCancelPro();
                  onClose();
                }}
              >
                Hủy gói Pro
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
