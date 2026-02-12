import React from 'react';

const VivahaLogo = ({ size = 'md', showText = true }) => {
  const sizes = {
    sm: { icon: 24, text: 'text-lg' },
    md: { icon: 32, text: 'text-2xl' },
    lg: { icon: 48, text: 'text-4xl' },
    xl: { icon: 64, text: 'text-5xl' },
  };

  const { icon, text } = sizes[size];

  return (
    <div className="flex items-center gap-3">
      {/* Mandala-inspired icon with interlocking rings */}
      <svg
        width={icon}
        height={icon}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0"
      >
        {/* Outer decorative circle */}
        <circle
          cx="24"
          cy="24"
          r="20"
          stroke="url(#gradient1)"
          strokeWidth="1.5"
          fill="none"
          opacity="0.3"
        />

        {/* Interlocking rings representing union */}
        <circle
          cx="18"
          cy="24"
          r="8"
          stroke="url(#gradient1)"
          strokeWidth="2.5"
          fill="none"
        />
        <circle
          cx="30"
          cy="24"
          r="8"
          stroke="url(#gradient2)"
          strokeWidth="2.5"
          fill="none"
        />

        {/* Center dot - bindhi/sacred union point */}
        <circle
          cx="24"
          cy="24"
          r="2.5"
          fill="url(#gradient1)"
        />

        {/* Decorative petals */}
        <path
          d="M24 8 L24 12"
          stroke="url(#gradient1)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M24 36 L24 40"
          stroke="url(#gradient1)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M40 24 L36 24"
          stroke="url(#gradient2)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M12 24 L8 24"
          stroke="url(#gradient2)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        <defs>
          <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D77A86" />
            <stop offset="50%" stopColor="#B03A48" />
            <stop offset="100%" stopColor="#7A1E2C" />
          </linearGradient>
          <linearGradient id="gradient2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#B03A48" />
            <stop offset="100%" stopColor="#5C1622" />
          </linearGradient>
        </defs>
      </svg>

      {showText && (
        <div className="flex flex-col">
          <span className={`${text} font-bold text-gradient leading-none`}>
            Vivaha
          </span>
          <span className="text-xs text-accent-glow/70 tracking-wider uppercase font-semibold">
            Wedding OS
          </span>
        </div>
      )}
    </div>
  );
};

export default VivahaLogo;
