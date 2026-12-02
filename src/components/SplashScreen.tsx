import { useEffect, useState } from 'react';
import { BrandLogo } from './BrandLogo';
import type { AppLang } from '../types';
import { getT } from '../i18n/translations';

interface SplashScreenProps {
  lang: AppLang;
  onDone: () => void;
}

/** Màn hình chào Splash Screen hiện logo LingoLee trước khi vào giao diện chính */
export function SplashScreen({ lang, onDone }: SplashScreenProps) {
  const [fading, setFading] = useState(false);
  const t = getT(lang);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setFading(true), 1250);
    const doneTimer = window.setTimeout(() => onDone(), 1620);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <div
      className={`splash-screen ${fading ? 'fading' : ''}`}
      onClick={() => {
        setFading(true);
        window.setTimeout(onDone, 180);
      }}
      role="status"
      aria-label="LingoLee"
    >
      <div className="splash-glow" />
      <div className="splash-card">
        <div className="splash-logo-ring">
          <BrandLogo size={92} />
        </div>
        <h1 className="splash-title">LingoLee</h1>
        <p className="splash-sub">{t.splashTagline}</p>
        <div className="splash-bar-track">
          <div className="splash-bar-fill" />
        </div>
        <span className="splash-hint">{t.splashLoading}</span>
      </div>
    </div>
  );
}
