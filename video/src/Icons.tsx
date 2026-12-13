import React from "react";

type P = { size?: number };
const wrap = (size: number, children: React.ReactNode) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <defs>
      <linearGradient id="ic" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#9a9aa3" />
      </linearGradient>
    </defs>
    <g
      stroke="url(#ic)"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      {children}
    </g>
  </svg>
);

export const Bolt: React.FC<P> = ({ size = 56 }) =>
  wrap(size, <path d="M27 4 10 27h12l-2 17 18-24H26z" fill="rgba(255,255,255,.18)" />);

export const Flame: React.FC<P> = ({ size = 56 }) =>
  wrap(
    size,
    <>
      <path
        d="M24 4c2 8 12 12 12 24a12 12 0 0 1-24 0c0-6 3-9 6-13 1 3 3 5 5 5-1-5-1-10 1-16z"
        fill="rgba(255,255,255,.18)"
      />
      <path d="M24 44c-4 0-6-3-6-6 0-4 4-6 6-10 2 4 6 6 6 10 0 3-2 6-6 6z" />
    </>,
  );

// Alpha GPC: molecule hexagon with nodes
export const Molecule: React.FC<P> = ({ size = 56 }) =>
  wrap(
    size,
    <>
      <path d="M24 6l15 9v18l-15 9-15-9V15z" fill="rgba(255,255,255,.12)" />
      <circle cx="24" cy="24" r="4" fill="#fff" />
      <path d="M24 20V6M28 26l11 7M20 26 9 33" />
    </>,
  );

// Lion's mane: shaggy cap with hanging spines
export const Mane: React.FC<P> = ({ size = 56 }) =>
  wrap(
    size,
    <>
      <path d="M8 20a16 14 0 0 1 32 0z" fill="rgba(255,255,255,.14)" />
      <path d="M12 24v14M18 24v18M24 24v20M30 24v18M36 24v14" />
    </>,
  );

// Cordyceps: club-tipped stalk with sprouting tendrils
export const Cordy: React.FC<P> = ({ size = 56 }) =>
  wrap(
    size,
    <>
      <path d="M24 44V20" />
      <ellipse cx="24" cy="12" rx="6" ry="9" fill="rgba(255,255,255,.18)" />
      <path d="M24 36c-6 0-9-3-11-8M24 30c6 0 9-3 11-8" />
    </>,
  );

// Brain: two mirrored lobes
export const Brain: React.FC<P> = ({ size = 56 }) =>
  wrap(
    size,
    <>
      <path
        d="M24 9c-3-3-10-2-12 3-4 1-5 6-3 9-3 3-2 9 3 10 1 4 7 6 12 3z"
        fill="rgba(255,255,255,.12)"
      />
      <g transform="translate(48 0) scale(-1 1)">
        <path
          d="M24 9c-3-3-10-2-12 3-4 1-5 6-3 9-3 3-2 9 3 10 1 4 7 6 12 3z"
          fill="rgba(255,255,255,.12)"
        />
      </g>
      <path d="M17 19c3 0 4 3 7 3M17 30c3 0 4-3 7-3M31 19c-3 0-4 3-7 3" />
    </>,
  );

// Leaf / root: Tongkat Ali
export const Leaf: React.FC<P> = ({ size = 56 }) =>
  wrap(
    size,
    <>
      <path d="M8 40C8 20 20 8 41 7c0 21-12 33-33 33z" fill="rgba(255,255,255,.14)" />
      <path d="M8 40 30 18M22 28h8M17 34h7" />
    </>,
  );
