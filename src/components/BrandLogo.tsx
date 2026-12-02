import { useId } from 'react';

interface BrandLogoProps {
  size?: number;
}

/** Logo LingoLee hiện đại: huy hiệu bo tròn gradient theo màu chủ đề + chữ L sắc nét + tia sáng */
export function BrandLogo({ size = 38 }: BrandLogoProps) {
  const uid = useId();
  const bgId = `llBg-${uid}`;
  const shineId = `llShine-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className="brand-logo-svg"
      aria-label="Logo LingoLee"
    >
      <defs>
        <linearGradient id={bgId} x1="6" y1="6" x2="94" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" style={{ stopColor: 'var(--brand)' }} />
          <stop offset="58%" style={{ stopColor: 'var(--brand-2)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--brand-3)' }} />
        </linearGradient>
        <linearGradient id={shineId} x1="50" y1="0" x2="50" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="rgba(255,255,255,0.34)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
      </defs>

      {/* Khối huy hiệu bo góc kiểu App Store */}
      <rect x="4" y="4" width="92" height="92" rx="26" fill={`url(#${bgId})`} />
      <rect x="8" y="8" width="84" height="44" rx="22" fill={`url(#${shineId})`} />

      {/* Biểu tượng chữ L cách điệu khung hội thoại */}
      <path
        d="M32 27 C32 23.7 34.7 21 38 21 L44 21 C47.3 21 50 23.7 50 27 L50 58 L69 58 C72.3 58 75 60.7 75 64 L75 70 C75 73.3 72.3 76 69 76 L38 76 C34.7 76 32 73.3 32 70 Z"
        fill="#FFFFFF"
      />

      {/* Ngôi sao 4 cánh lấp lánh góc trên phải */}
      <path
        d="M68 20 L71.2 29.8 L81 33 L71.2 36.2 L68 46 L64.8 36.2 L55 33 L64.8 29.8 Z"
        fill="#FDE047"
      />
    </svg>
  );
}
