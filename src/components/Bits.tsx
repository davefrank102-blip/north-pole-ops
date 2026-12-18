import { useEffect } from 'react';
import type { ElfPetKind } from '../types';

export function Ornament({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg className="ornament" width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 1v2.2" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
      <rect x="6.1" y="2.7" width="3.8" height="2" rx="0.6" fill={color} />
      <circle cx="8" cy="9.3" r="5" fill={color} />
      <path d="M6 7.4c.7-.9 1.5-1.3 2.6-1.2" stroke="white" strokeOpacity="0.75" strokeWidth="1" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function ScorePill({ score }: { score: number }) {
  const tone = score >= 85 ? 'good' : score >= 70 ? 'warn' : 'bad';
  return <span className={`score-pill ${tone}`}>{score}%</span>;
}

export function Modal({
  title,
  body,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-back" onMouseDown={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h3 id="modal-title">{title}</h3>
        <p>{body}</p>
        <div className="row-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn danger" autoFocus onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function PetIcon({ kind }: { kind: ElfPetKind }) {
  if (kind === 'fox') {
    return (
      <svg className="pet-icon" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M6 6 L11 14 L8 16 Z" fill="#e8893a" />
        <path d="M26 6 L21 14 L24 16 Z" fill="#e8893a" />
        <path d="M7 8 L11 13 L9 14 Z" fill="#f6efe4" />
        <path d="M25 8 L21 13 L23 14 Z" fill="#f6efe4" />
        <circle cx="16" cy="19" r="8.5" fill="#f4a261" />
        <ellipse cx="16" cy="22" rx="5" ry="3.4" fill="#fff7ee" />
        <circle cx="13" cy="18" r="1.15" fill="#2a211c" />
        <circle cx="19" cy="18" r="1.15" fill="#2a211c" />
        <ellipse cx="16" cy="21" rx="1.2" ry="0.9" fill="#c45c26" />
      </svg>
    );
  }
  if (kind === 'reindeer') {
    return (
      <svg className="pet-icon" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M8 5 L10 12 L7 11 L10 14" fill="none" stroke="#8d6a45" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M24 5 L22 12 L25 11 L22 14" fill="none" stroke="#8d6a45" strokeWidth="1.6" strokeLinecap="round" />
        <ellipse cx="16" cy="20" rx="8" ry="7.2" fill="#d6b48a" />
        <circle cx="12.5" cy="18.5" r="1.15" fill="#2a211c" />
        <circle cx="19.5" cy="18.5" r="1.15" fill="#2a211c" />
        <circle cx="16" cy="21.5" r="1.7" fill="#e03131" />
      </svg>
    );
  }
  return (
    <svg className="pet-icon" viewBox="0 0 32 32" aria-hidden="true">
      <ellipse cx="8" cy="13" rx="3.6" ry="5.4" fill="#8a5a32" />
      <ellipse cx="24" cy="13" rx="3.6" ry="5.4" fill="#8a5a32" />
      <circle cx="16" cy="19" r="9" fill="#c9844a" />
      <ellipse cx="16" cy="22" rx="5.2" ry="3.6" fill="#f3e2cf" />
      <circle cx="13" cy="18" r="1.2" fill="#2a211c" />
      <circle cx="19" cy="18" r="1.2" fill="#2a211c" />
      <ellipse cx="16" cy="21" rx="1.5" ry="1" fill="#6b3a28" />
    </svg>
  );
}

export function ElvesStamp() {
  return (
    <div className="elves-stamp" aria-hidden="true">
      <svg viewBox="0 0 176 74">
        <g fill="none" stroke="#e03131">
          <rect x="4" y="8" width="168" height="58" rx="6" strokeWidth="3" />
          <rect x="9" y="13" width="158" height="48" rx="4" strokeWidth="1.2" />
        </g>
        <text
          x="88"
          y="44"
          textAnchor="middle"
          fill="#e03131"
          fontFamily="Outfit Variable, sans-serif"
          fontSize="18"
          fontWeight="800"
          letterSpacing="1.6"
        >
          ELVES ONLY
        </text>
      </svg>
    </div>
  );
}
