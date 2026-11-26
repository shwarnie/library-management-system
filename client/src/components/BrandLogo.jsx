/**
 * Shani finds banner mark.
 *
 * Recreated stacked-books emblem and "Shani finds" wordmark.
 */
function BrandLogo() {
  return (
    <span className="brand-banner">
      <svg
        className="brand-banner-books"
        viewBox="0 0 130 120"
        aria-hidden="true"
        focusable="false"
      >
        <ellipse cx="67" cy="111" rx="54" ry="7" fill="rgba(90, 0, 0, 0.22)" />
        <g stroke="#0b0b0b" strokeWidth="4.5" strokeLinejoin="round">
          <g transform="rotate(-3 64 92)">
            <rect x="12" y="79" width="104" height="26" rx="7" fill="#9646d8" />
            <rect x="18" y="94" width="92" height="9" rx="4.5" fill="#fdf4dc" strokeWidth="3" />
            <path d="M23 85h10" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
          </g>
          <g transform="rotate(2 64 63)">
            <rect x="18" y="51" width="98" height="27" rx="7" fill="#f4b81c" />
            <rect x="24" y="67" width="86" height="9" rx="4.5" fill="#fdf4dc" strokeWidth="3" />
            <path d="M29 58h10" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
          </g>
          <g transform="rotate(-2 62 34)">
            <rect x="16" y="22" width="96" height="27" rx="7" fill="#2f9be0" />
            <rect x="22" y="38" width="84" height="9" rx="4.5" fill="#fdf4dc" strokeWidth="3" />
            <path d="M27 29h10" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
          </g>
        </g>
      </svg>
      <span className="brand-banner-word">
        <svg
          className="brand-banner-word-shape"
          viewBox="0 0 220 70"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M22 18C18 8 31 1 43 7 52-1 68 2 72 14c13-9 29-3 32 8 13-9 30-7 36 5 14-9 31-4 34 10 14-8 31 1 28 14-3 12-17 16-29 8-11 13-27 14-38 2-12 11-29 8-34-4-12 12-30 9-35-3-12 12-31 7-30-6-14 8-31 2-26-11 3-9 7-15 12-19Z"
            fill="currentColor"
          />
        </svg>
        <span className="brand-banner-word-text">Shani finds</span>
      </span>
    </span>
  );
}

export default BrandLogo;
