import { Check, Moon, Sun } from 'lucide-react';
import type { ThemeColor } from '../types';
import { THEME_PRESETS } from '../utils/storage';
import { playTap } from '../utils/audio';

interface ThemePickerProps {
  themeColor: ThemeColor;
  darkMode: boolean;
  onSelectColor: (color: ThemeColor) => void;
  onToggleDark: () => void;
  compact?: boolean;
}

export function ThemePicker({ themeColor, darkMode, onSelectColor, onToggleDark, compact = false }: ThemePickerProps) {
  if (compact) {
    return (
      <div className="theme-pop-content">
        <div className="tp-head">
          <span>Chọn màu giao diện</span>
          <button
            type="button"
            className="tp-mode-btn"
            onClick={() => {
              playTap();
              onToggleDark();
            }}
            title={darkMode ? 'Chuyển sang Sáng' : 'Chuyển sang Tối'}
          >
            {darkMode ? <Sun size={14} /> : <Moon size={14} />}
            <span>{darkMode ? 'Sáng' : 'Tối'}</span>
          </button>
        </div>

        <div className="tp-swatches">
          {THEME_PRESETS.map((preset) => {
            const active = themeColor === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                className={`tp-swatch-btn ${active ? 'active' : ''}`}
                onClick={() => {
                  playTap();
                  onSelectColor(preset.id);
                }}
              >
                <span className="tp-dot" style={{ background: preset.swatch }}>
                  {active && <Check size={13} strokeWidth={3.2} color="#fff" />}
                </span>
                <span className="tp-label">{preset.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="theme-grid">
      {THEME_PRESETS.map((preset) => {
        const active = themeColor === preset.id;
        return (
          <button
            key={preset.id}
            type="button"
            className={`theme-card ${active ? 'active' : ''}`}
            onClick={() => {
              playTap();
              onSelectColor(preset.id);
            }}
          >
            <span className="tc-circle" style={{ background: preset.swatch }}>
              {active && <Check size={15} strokeWidth={3.2} color="#fff" />}
            </span>
            <span className="tc-name">{preset.name}</span>
          </button>
        );
      })}
    </div>
  );
}
