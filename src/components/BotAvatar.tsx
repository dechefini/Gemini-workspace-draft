import React from 'react';

export function LoadStoneLogo({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Geometric faceted LoadStone badge matching the reference top-left mark */}
      <path d="M4 8.5L13 3L14.5 14L4 21.5V8.5Z" fill="#181A20" />
      <path d="M13 3L23.5 9.5L14.5 14L13 3Z" fill="#D99B26" />
      <path d="M23.5 9.5V20L13.5 25.5L14.5 14L23.5 9.5Z" fill="#F2B830" />
      <path d="M4 21.5L14.5 14L13.5 25.5L4 21.5Z" fill="#2A2D37" />
    </svg>
  );
}

export function GojiAvatar({
  size = 'md',
  thinking = false,
}: {
  size?: 'sm' | 'md' | 'lg';
  thinking?: boolean;
}) {
  const dims =
    size === 'sm' ? 'w-6 h-6 rounded-[7px]' : size === 'lg' ? 'w-10 h-10 rounded-[11px]' : 'w-7 h-7 rounded-[8px]';

  return (
    <div
      className={`${dims} shrink-0 bg-[#9B7BFF] flex items-center justify-center shadow-xs relative overflow-hidden`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" className="w-[64%] h-[64%]">
        <circle
          cx="12"
          cy="12"
          r="5.5"
          stroke="#111218"
          strokeWidth="2.4"
          className={thinking ? 'animate-pulse' : ''}
        />
        <circle cx="12" cy="12" r="1.7" fill="#111218" />
      </svg>
    </div>
  );
}

export function BotAvatar({
  size = 'md',
  thinking = false,
}: {
  size?: 'sm' | 'md' | 'lg';
  thinking?: boolean;
}) {
  return <GojiAvatar size={size} thinking={thinking} />;
}
