import { useState } from 'react';
import { LogIn, LogOut, Mail, Lock, Trash2, User, UserPlus, X } from 'lucide-react';
import type { UserAccount, UserProgress } from '../types';
import {
  listAccounts,
  loginAccount,
  logoutToGuest,
  registerAccount,
  removeSavedAccount,
  switchSavedAccount,
} from '../utils/storage';
import { UserAvatar } from './UserAvatar';
import { BrandLogo } from './BrandLogo';
import { playCorrect, playTap } from '../utils/audio';

interface AuthModalProps {
  currentProgress: UserProgress;
  onAuthComplete: (nextProgress: UserProgress, message: string) => void;
  onClose: () => void;
}

export function AuthModal({ currentProgress, onAuthComplete, onClose }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [name, setName] = useState(
    currentProgress.accountId
      ? ''
      : currentProgress.userName === 'Người chơi mới'
        ? ''
        : currentProgress.userName
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(currentProgress.accountId ? null : currentProgress.avatarUrl);
  const [error, setError] = useState('');
  const [savedAccounts, setSavedAccounts] = useState<UserAccount[]>(() => listAccounts());

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (mode === 'register') {
      const res = registerAccount({
        name,
        email,
        password,
        avatarUrl,
        carryGuestProgress: currentProgress,
      });
      if (res.ok === false) {
        setError(res.error);
        return;
      }
      playCorrect(3);
      onAuthComplete(res.progress, `Chào mừng ${res.account.name}!`);
      onClose();
    } else {
      const res = loginAccount(email, password);
      if (res.ok === false) {
        setError(res.error);
        return;
      }
      playCorrect(2);
      onAuthComplete(res.progress, `Đã đăng nhập ${res.account.name}!`);
      onClose();
    }
  }

  function handleSwitch(acc: UserAccount) {
    playTap();
    const next = switchSavedAccount(acc.id);
    if (next) {
      onAuthComplete(next, `Đã chuyển sang ${acc.name}`);
      onClose();
    }
  }

  function handleDeleteSaved(e: React.MouseEvent, acc: UserAccount) {
    e.stopPropagation();
    playTap();
    removeSavedAccount(acc.id);
    setSavedAccounts(listAccounts());
    if (currentProgress.accountId === acc.id) {
      onAuthComplete(logoutToGuest(), `Đã xóa tài khoản ${acc.name}`);
    }
  }

  function handleLogout() {
    playTap();
    const guest = logoutToGuest();
    onAuthComplete(guest, 'Đã đăng xuất.');
    onClose();
  }

  return (
    <div className="modal-mask" onClick={onClose}>
      <div className="auth-modal page-enter" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-x" onClick={onClose} aria-label="Đóng">
          <X size={20} />
        </button>

        <div className="auth-head">
          <BrandLogo size={42} />
          <h2>Tài khoản LingoLee</h2>
        </div>

        {currentProgress.accountId && (
          <div className="auth-current-box">
            <UserAvatar
              name={currentProgress.userName}
              avatarUrl={currentProgress.avatarUrl}
              size={44}
              frame={currentProgress.equippedFrame}
              isPro={currentProgress.isPro}
            />
            <div className="acb-info">
              <b>{currentProgress.userName}</b>
              <span>{currentProgress.accountEmail}</span>
            </div>
            <button type="button" className="duo-btn red-soft xs" onClick={handleLogout}>
              <LogOut size={14} /> Đăng xuất
            </button>
          </div>
        )}

        <div className="seg-tabs auth-seg">
          <button
            type="button"
            className={mode === 'register' ? 'active' : ''}
            onClick={() => { playTap(); setError(''); setMode('register'); }}
          >
            <UserPlus size={15} /> Đăng ký
          </button>
          <button
            type="button"
            className={mode === 'login' ? 'active' : ''}
            onClick={() => { playTap(); setError(''); setMode('login'); }}
          >
            <LogIn size={15} /> Đăng nhập
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <div className="auth-avatar-pick">
                <UserAvatar
                  name={name || 'LingoLee'}
                  avatarUrl={avatarUrl}
                  size={74}
                  editable
                  onUploadPhoto={(url) => setAvatarUrl(url)}
                  onUploadError={(msg) => setError(msg)}
                />
                <span className="muted" style={{ fontSize: '0.78rem' }}>
                  Chọn ảnh đại diện
                </span>
              </div>

              <label className="auth-field">
                <User size={16} />
                <input
                  type="text"
                  placeholder="Tên hiển thị"
                  value={name}
                  maxLength={24}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>
            </>
          )}

          <label className="auth-field">
            <Mail size={16} />
            <input
              type="text"
              placeholder="Email hoặc Số điện thoại"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="auth-field">
            <Lock size={16} />
            <input
              type="password"
              placeholder="Mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          {error && <div className="auth-err">{error}</div>}

          <button type="submit" className="duo-btn brand full">
            {mode === 'register' ? 'ĐĂNG KÝ' : 'ĐĂNG NHẬP'}
          </button>
        </form>

        {savedAccounts.length > 0 && (
          <div className="saved-accs">
            <span className="sa-label">Tài khoản đã lưu</span>
            <div className="sa-list">
              {savedAccounts.map((acc) => {
                const isCur = acc.id === currentProgress.accountId;
                return (
                  <div
                    key={acc.id}
                    className={`sa-item ${isCur ? 'current' : ''}`}
                    onClick={() => !isCur && handleSwitch(acc)}
                    role="button"
                    tabIndex={0}
                  >
                    <UserAvatar name={acc.name} avatarUrl={acc.avatarUrl} size={32} />
                    <div className="sa-meta">
                      <b>{acc.name}</b>
                      <span>{acc.email}</span>
                    </div>
                    {isCur ? (
                      <span className="sa-tag">Đang dùng</span>
                    ) : (
                      <button
                        type="button"
                        className="sa-del"
                        onClick={(e) => handleDeleteSaved(e, acc)}
                        aria-label={`Xóa ${acc.name}`}
                        title="Xóa khỏi danh sách"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
