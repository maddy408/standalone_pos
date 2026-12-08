export default function UmarLogo({ size = 'md', showText = true, lightText = false, className = '' }) {
  const sizes = {
    sm: { box: 'w-9 h-9', icon: 18, title: 'text-sm', sub: 'text-[8px]' },
    md: { box: 'w-11 h-11', icon: 22, title: 'text-base', sub: 'text-[9px]' },
    lg: { box: 'w-16 h-16', icon: 32, title: 'text-xl', sub: 'text-[10px]' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <div
        className={`${s.box} rounded-full bg-gradient-to-br from-[#062115] via-[#0B2E1E] to-[#04150D] border-2 border-[#D4AF37] shadow-md flex items-center justify-center flex-shrink-0 relative`}
      >
        {/* Crown + UF Monogram SVG */}
        <svg
          width={s.icon}
          height={s.icon}
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Crown */}
          <path
            d="M11 12L14 7L20 10L26 7L29 12H11Z"
            fill="url(#goldGrad)"
          />
          {/* UF Monogram */}
          <text
            x="20"
            y="28"
            textAnchor="middle"
            fill="url(#goldGrad)"
            fontFamily="Georgia, serif"
            fontWeight="bold"
            fontSize="16"
            letterSpacing="0.5"
          >
            UF
          </text>
          <defs>
            <linearGradient id="goldGrad" x1="8" y1="6" x2="32" y2="34" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F5E18E" />
              <stop offset="0.5" stopColor="#D4AF37" />
              <stop offset="1" stopColor="#AA8220" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      {showText && (
        <div className="leading-tight">
          <div
            className={`${s.title} font-black tracking-wide ${
              lightText
                ? 'text-white drop-shadow-xs'
                : 'bg-gradient-to-r from-[#062115] via-[#0F422B] to-[#062115] dark:from-[#F5E18E] dark:via-[#D4AF37] dark:to-[#F5E18E] bg-clip-text text-transparent'
            }`}
          >
            UMAR FURNITURE
          </div>
          <div
            className={`${s.sub} font-bold tracking-[0.22em] uppercase ${
              lightText ? 'text-[#F5E18E]' : 'text-[#B8860B] dark:text-[#D4AF37]'
            }`}
          >
            MANUFACTURING
          </div>
        </div>
      )}
    </div>
  );
}
