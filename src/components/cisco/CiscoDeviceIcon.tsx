import React from 'react';
import { CiscoDeviceType } from '../../types';

interface CiscoDeviceIconProps {
  type: CiscoDeviceType;
  className?: string;
  size?: number;
  status?: 'ONLINE' | 'OFFLINE' | 'DEGRADED';
}

export const CiscoDeviceIcon: React.FC<CiscoDeviceIconProps> = ({
  type,
  className = '',
  size = 40,
  status = 'ONLINE',
}) => {
  const isOnline = status === 'ONLINE';

  switch (type) {
    case 'router':
      // Cisco Router: Classic circular puck with 4 intersecting arrows
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <circle
            cx="32"
            cy="32"
            r="28"
            className={isOnline ? 'fill-sky-950 stroke-sky-400' : 'fill-slate-900 stroke-slate-600'}
            strokeWidth="3"
          />
          {/* 4 Cisco arrows: two in, two out */}
          <path
            d="M20 24L32 32M32 32L44 40M44 24L32 32M32 32L20 40"
            stroke={isOnline ? '#38bdf8' : '#64748b'}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Arrowheads */}
          <polygon points="17,21 24,23 21,27" fill={isOnline ? '#38bdf8' : '#64748b'} />
          <polygon points="47,43 40,41 43,37" fill={isOnline ? '#38bdf8' : '#64748b'} />
          <polygon points="47,21 43,27 40,23" fill={isOnline ? '#38bdf8' : '#64748b'} />
          <polygon points="17,43 21,37 24,41" fill={isOnline ? '#38bdf8' : '#64748b'} />
        </svg>
      );

    case 'core_switch':
      // Cisco Layer 3 Core Switch: Cubical 3D switch with multi-directional arrows
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <rect
            x="6"
            y="12"
            width="52"
            height="40"
            rx="6"
            className={isOnline ? 'fill-indigo-950 stroke-indigo-400' : 'fill-slate-900 stroke-slate-600'}
            strokeWidth="3"
          />
          {/* Layer 3 multi-layer indicator */}
          <line x1="6" y1="26" x2="58" y2="26" stroke={isOnline ? '#6366f1' : '#475569'} strokeWidth="1.5" />
          {/* 4 bidirectional routing arrows */}
          <path
            d="M18 36L46 36M46 42L18 42"
            stroke={isOnline ? '#818cf8' : '#64748b'}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <polygon points="48,36 42,32 42,40" fill={isOnline ? '#818cf8' : '#64748b'} />
          <polygon points="16,42 22,38 22,46" fill={isOnline ? '#818cf8' : '#64748b'} />
          {/* Top L3 label */}
          <text
            x="32"
            y="21"
            textAnchor="middle"
            fill={isOnline ? '#a5b4fc' : '#64748b'}
            fontSize="9"
            fontWeight="bold"
            fontFamily="monospace"
          >
            L3 CORE
          </text>
        </svg>
      );

    case 'switch':
      // Cisco Layer 2 Switch: Horizontal rectangular switch with 2 pairs of arrows
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <rect
            x="6"
            y="16"
            width="52"
            height="32"
            rx="5"
            className={isOnline ? 'fill-cyan-950 stroke-cyan-400' : 'fill-slate-900 stroke-slate-600'}
            strokeWidth="3"
          />
          {/* Opposing arrows */}
          <path
            d="M18 28L46 28M46 36L18 36"
            stroke={isOnline ? '#22d3ee' : '#64748b'}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <polygon points="48,28 42,24 42,32" fill={isOnline ? '#22d3ee' : '#64748b'} />
          <polygon points="16,36 22,32 22,40" fill={isOnline ? '#22d3ee' : '#64748b'} />
        </svg>
      );

    case 'firewall':
      // Cisco ASA Firewall: Brick wall pattern with security shield/cross
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <rect
            x="8"
            y="10"
            width="48"
            height="44"
            rx="5"
            className={isOnline ? 'fill-rose-950 stroke-rose-400' : 'fill-slate-900 stroke-slate-600'}
            strokeWidth="3"
          />
          {/* Brick masonry lines */}
          <line x1="8" y1="24" x2="56" y2="24" stroke={isOnline ? '#f43f5e' : '#475569'} strokeWidth="1.5" />
          <line x1="8" y1="38" x2="56" y2="38" stroke={isOnline ? '#f43f5e' : '#475569'} strokeWidth="1.5" />
          <line x1="24" y1="10" x2="24" y2="24" stroke={isOnline ? '#f43f5e' : '#475569'} strokeWidth="1.5" />
          <line x1="40" y1="10" x2="40" y2="24" stroke={isOnline ? '#f43f5e' : '#475569'} strokeWidth="1.5" />
          <line x1="16" y1="24" x2="16" y2="38" stroke={isOnline ? '#f43f5e' : '#475569'} strokeWidth="1.5" />
          <line x1="32" y1="24" x2="32" y2="38" stroke={isOnline ? '#f43f5e' : '#475569'} strokeWidth="1.5" />
          <line x1="48" y1="24" x2="48" y2="38" stroke={isOnline ? '#f43f5e' : '#475569'} strokeWidth="1.5" />
          <line x1="24" y1="38" x2="24" y2="54" stroke={isOnline ? '#f43f5e' : '#475569'} strokeWidth="1.5" />
          <line x1="40" y1="38" x2="40" y2="54" stroke={isOnline ? '#f43f5e' : '#475569'} strokeWidth="1.5" />
        </svg>
      );

    case 'server':
      // Server rack unit
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <rect
            x="10"
            y="8"
            width="44"
            height="48"
            rx="4"
            className={isOnline ? 'fill-slate-900 stroke-emerald-400' : 'fill-slate-900 stroke-slate-600'}
            strokeWidth="3"
          />
          {/* 3 Rack blades */}
          <rect x="14" y="14" width="36" height="10" rx="2" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
          <rect x="14" y="27" width="36" height="10" rx="2" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
          <rect x="14" y="40" width="36" height="10" rx="2" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
          {/* LED lights */}
          <circle cx="18" cy="19" r="1.5" fill={isOnline ? '#34d399' : '#64748b'} />
          <circle cx="23" cy="19" r="1.5" fill={isOnline ? '#38bdf8' : '#64748b'} />
          <circle cx="18" cy="32" r="1.5" fill={isOnline ? '#34d399' : '#64748b'} />
          <circle cx="23" cy="32" r="1.5" fill={isOnline ? '#38bdf8' : '#64748b'} />
          <circle cx="18" cy="45" r="1.5" fill={isOnline ? '#34d399' : '#64748b'} />
          <circle cx="23" cy="45" r="1.5" fill={isOnline ? '#38bdf8' : '#64748b'} />
        </svg>
      );

    case 'pc':
      // Desktop PC Monitor and Base
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <rect
            x="8"
            y="10"
            width="48"
            height="34"
            rx="4"
            className={isOnline ? 'fill-slate-900 stroke-sky-400' : 'fill-slate-900 stroke-slate-600'}
            strokeWidth="3"
          />
          <rect x="14" y="16" width="36" height="22" rx="2" fill="#020617" />
          <path d="M32 44V52M22 52H42" stroke={isOnline ? '#38bdf8' : '#64748b'} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'laptop':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <rect
            x="14"
            y="14"
            width="36"
            height="26"
            rx="3"
            className={isOnline ? 'fill-slate-900 stroke-sky-400' : 'fill-slate-900 stroke-slate-600'}
            strokeWidth="3"
          />
          <rect x="18" y="18" width="28" height="18" rx="1.5" fill="#020617" />
          <path d="M8 44H56L50 50H14L8 44Z" fill="#1e293b" stroke={isOnline ? '#38bdf8' : '#64748b'} strokeWidth="2.5" />
        </svg>
      );

    case 'printer':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <rect x="18" y="10" width="28" height="14" rx="2" fill="#334155" stroke="#64748b" strokeWidth="2" />
          <rect
            x="10"
            y="22"
            width="44"
            height="26"
            rx="4"
            className={isOnline ? 'fill-slate-900 stroke-emerald-400' : 'fill-slate-900 stroke-slate-600'}
            strokeWidth="3"
          />
          <rect x="18" y="40" width="28" height="14" rx="2" fill="#020617" stroke="#64748b" strokeWidth="2" />
          <circle cx="46" cy="28" r="2" fill={isOnline ? '#34d399' : '#64748b'} />
        </svg>
      );

    case 'ap':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <circle
            cx="32"
            cy="38"
            r="12"
            className={isOnline ? 'fill-sky-950 stroke-sky-400' : 'fill-slate-900 stroke-slate-600'}
            strokeWidth="3"
          />
          <circle cx="32" cy="38" r="4" fill={isOnline ? '#38bdf8' : '#64748b'} />
          <path
            d="M20 22C27 15 37 15 44 22M14 16C24 6 40 6 50 16"
            stroke={isOnline ? '#38bdf8' : '#64748b'}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'cloud':
    default:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <path
            d="M18 42H48C53.5 42 58 37.5 58 32C58 26.8 54 22.5 49 22.1C47.8 14.8 41.5 9 34 9C26.5 9 20.3 14.8 19 22.1C13.5 22.5 9 27.2 9 32.5C9 37.8 13.5 42 18 42Z"
            className={isOnline ? 'fill-sky-950/80 stroke-sky-400' : 'fill-slate-900 stroke-slate-600'}
            strokeWidth="3"
          />
          <text
            x="33"
            y="31"
            textAnchor="middle"
            fill={isOnline ? '#38bdf8' : '#64748b'}
            fontSize="9"
            fontWeight="bold"
            fontFamily="monospace"
          >
            WAN
          </text>
        </svg>
      );
  }
};
