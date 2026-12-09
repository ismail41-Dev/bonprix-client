import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { api } from '../services/api.js';

function generateSecurePassword(length = 14) {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%&*?-_';
  const all = upper + lower + digits + symbols;

  const bytes = new Uint32Array(length);
  window.crypto.getRandomValues(bytes);

  const chars = [
    upper[bytes[0] % upper.length],
    lower[bytes[1] % lower.length],
    digits[bytes[2] % digits.length],
    symbols[bytes[3] % symbols.length],
  ];

  for (let i = 4; i < length; i += 1) {
    chars.push(all[bytes[i] % all.length]);
  }

  const shuffleBytes = new Uint32Array(chars.length);
  window.crypto.getRandomValues(shuffleBytes);
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = shuffleBytes[i] % (i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }

  return chars.join('');
}

export default function SuperAdminForgotPasswordModal({
  open,
  defaultEmail = '',
  onClose,
  onSuccess,
}) {
  const [step, setStep] = useState('request'); // 'request' | 'verify'
  const [email, setEmail] = useState(defaultEmail);
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [copied, setCopied] = useState(false);
  const [infoMessage, setInfoMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setStep('request');
      setEmail(defaultEmail || '');
      setCode('');
      setNewPassword('');
      setConfirmPassword('');
      setShowPwd(false);
      setCopied(false);
      setInfoMessage('');
      setError('');
    }
  }, [open, defaultEmail]);

  if (!open) return null;

  async function handleRequestCode(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.adminForgotPassword(email.trim());
      setInfoMessage(
        res.message ||
          'Si cette adresse correspond au compte Administrateur Principal, un code de vérification vient d’être envoyé par email.'
      );
      setStep('verify');
    } catch (err) {
      setError(err.message || 'Impossible d’envoyer le code de vérification.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleGeneratePassword() {
    const generated = generateSecurePassword(14);
    setNewPassword(generated);
    setConfirmPassword(generated);
    setShowPwd(true);
    setCopied(false);
    setError('');
  }

  async function handleCopyPassword() {
    if (!newPassword) return;
    try {
      await navigator.clipboard.writeText(newPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  }

  async function handleResetSubmit(e) {
    e.preventDefault();
    setError('');

    const cleanCode = code.trim();
    if (!/^\d{6}$/.test(cleanCode)) {
      setError('Veuillez saisir le code à 6 chiffres reçu par email.');
      return;
    }
    if (newPassword.length < 8) {
      setError('Le nouveau mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.adminResetPassword({
        email: email.trim(),
        code: cleanCode,
        newPassword,
      });
      if (onSuccess) {
        onSuccess(res);
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Code invalide ou expiré.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(20, 20, 18, 0.5)',
        zIndex: 85,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        className="panel"
        style={{ width: 'min(500px, 100%)', maxHeight: '90vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <div>
            <h2 className="serif" style={{ fontSize: '1.55rem', color: 'var(--cedar)' }}>
              Mot de passe oublié
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.86rem' }}>
              Authentification par email pour l’Administrateur Principal
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Fermer"
          >
            <X size={16} />
          </button>
        </div>

        {error && (
          <div
            style={{
              padding: 10,
              borderRadius: 8,
              background: '#fee2e2',
              color: '#991b1b',
              marginBottom: 14,
              fontSize: '0.88rem',
            }}
          >
            {error}
          </div>
        )}

        {step === 'request' ? (
          <form onSubmit={handleRequestCode} style={{ display: 'grid', gap: 14 }}>
            <div className="admin-callout">
              <Mail size={18} style={{ flexShrink: 0, marginTop: 2, color: 'var(--cedar)' }} />
              <div>
                Saisissez l’adresse email de l’<strong>Administrateur Principal</strong>. Un code de
                vérification à 6 chiffres valable 15 minutes vous sera envoyé pour générer un
                nouveau mot de passe.
              </div>
            </div>

            <div className="field">
              <label>Email Administrateur Principal *</label>
              <input
                type="email"
                className="text-input"
                required
                autoComplete="email"
                placeholder="admin@bonprix.dz"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
                Annuler
              </button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                <Mail size={14} />
                {submitting ? 'Envoi en cours...' : 'Envoyer le code par email'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleResetSubmit} style={{ display: 'grid', gap: 14 }}>
            <div className="admin-callout primary">
              <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2, color: '#8c6222' }} />
              <div>
                {infoMessage}
                <div style={{ marginTop: 4, fontSize: '0.8rem', color: 'var(--muted)' }}>
                  Email ciblé : <strong>{email}</strong>
                </div>
              </div>
            </div>

            <div className="field">
              <label>Code de vérification reçu par email (6 chiffres) *</label>
              <input
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                className="text-input"
                required
                placeholder="123456"
                style={{ letterSpacing: '0.25em', fontWeight: 700, fontFamily: 'monospace' }}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              />
            </div>

            <div className="field">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  flexWrap: 'wrap',
                  marginBottom: 4,
                }}
              >
                <label style={{ marginBottom: 0 }}>Nouveau mot de passe (min. 8 caractères) *</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  {newPassword && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                      onClick={handleCopyPassword}
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                      {copied ? 'Copié' : 'Copier'}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                    onClick={handleGeneratePassword}
                  >
                    <RefreshCw size={12} /> Générer
                  </button>
                </div>
              </div>
              <div className="admin-password-wrap">
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="text-input"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? 'Masquer' : 'Afficher'}
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="field">
              <label>Confirmer le nouveau mot de passe *</label>
              <input
                type={showPwd ? 'text' : 'password'}
                className="text-input"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                flexWrap: 'wrap',
                marginTop: 4,
              }}
            >
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setStep('request');
                  setError('');
                  setCode('');
                }}
              >
                Renvoyer un code
              </button>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
                  Annuler
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                  <KeyRound size={14} />
                  {submitting ? 'Validation...' : 'Enregistrer et se connecter'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
