import { useRef } from 'react';
import { Camera, Crown } from 'lucide-react';
import type { AvatarFrame } from '../types';
import { processAvatarFile } from '../utils/avatarImage';

interface UserAvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: number;
  frame?: AvatarFrame;
  isPro?: boolean;
  accentGradient?: string;
  editable?: boolean;
  onUploadPhoto?: (dataUrl: string) => void;
  onUploadError?: (msg: string) => void;
}

const MONOGRAM_GRADS = [
  'linear-gradient(135deg, #6366F1, #8B5CF6)',
  'linear-gradient(135deg, #0EA5E9, #06B6D4)',
  'linear-gradient(135deg, #F97316, #F43F5E)',
  'linear-gradient(135deg, #EC4899, #A855F7)',
  'linear-gradient(135deg, #10B981, #14B8A6)',
  'linear-gradient(135deg, #F59E0B, #EA580C)',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'LL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function pickGradient(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return MONOGRAM_GRADS[Math.abs(hash) % MONOGRAM_GRADS.length];
}

/** Ảnh đại diện thật do người dùng tải lên, hoặc chữ cái viết tắt hiện đại + Khung Avatar VIP */
export function UserAvatar({
  name,
  avatarUrl,
  size = 64,
  frame = 'none',
  isPro = false,
  accentGradient,
  editable = false,
  onUploadPhoto,
  onUploadError,
}: UserAvatarProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onUploadPhoto) return;
    try {
      const url = await processAvatarFile(file);
      onUploadPhoto(url);
    } catch (err) {
      onUploadError?.(err instanceof Error ? err.message : 'Không tải được ảnh.');
    }
  }

  const fontSize = Math.max(13, Math.round(size * 0.36));

  return (
    <div
      className={`uav-wrap frame-${frame} ${editable ? 'editable' : ''}`}
      style={{ width: size, height: size }}
      onClick={editable ? () => fileRef.current?.click() : undefined}
      role={editable ? 'button' : undefined}
      tabIndex={editable ? 0 : undefined}
      aria-label={editable ? 'Tải ảnh đại diện lên' : name}
    >
      <div className="uav-ring">
        <div
          className="uav-inner"
          style={{
            background: avatarUrl ? 'var(--surface-2)' : (accentGradient || pickGradient(name)),
            fontSize,
          }}
        >
          {avatarUrl ? (
            <img src={avatarUrl} alt={name} className="uav-img" />
          ) : (
            <span className="uav-initials">{getInitials(name)}</span>
          )}
        </div>
      </div>

      {(frame === 'gold' || frame === 'diamond' || isPro) && size >= 52 && (
        <span className={`uav-crown ${frame === 'diamond' ? 'diamond' : ''}`} aria-hidden="true">
          <Crown size={Math.max(11, Math.round(size * 0.19))} fill="currentColor" />
        </span>
      )}

      {editable && (
        <>
          <span className="uav-cam" title="Đổi ảnh đại diện">
            <Camera size={Math.max(13, Math.round(size * 0.2))} />
          </span>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
        </>
      )}
    </div>
  );
}
