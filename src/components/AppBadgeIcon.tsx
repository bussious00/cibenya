import type {Product} from '../types/store';

interface AppBadgeIconProps {
  product: Product;
  size?: 'md' | 'lg';
}

export function AppBadgeIcon({product, size = 'md'}: AppBadgeIconProps) {
  const boxClass =
    size === 'lg' ? 'w-12 h-12 rounded-2xl' : 'w-11 h-11 rounded-2xl';

  const renderGlyph = () => {
    const key = product.name.trim().toLowerCase();
    switch (key) {
      case 'netflix':
        return (
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
            <path
              d="M6.5 19V5l4.2 14V5m6.8 0v14"
              stroke="#432F2E"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
      case 'loklok':
        return (
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
            <rect
              x="4.5"
              y="6"
              width="15"
              height="12"
              rx="3.5"
              stroke="#432F2E"
              strokeWidth="1.9"
            />
            <path d="M10.5 9.8l4 2.2-4 2.2V9.8z" fill="#432F2E" />
          </svg>
        );
      case 'iqiyi':
        return (
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="7.2" stroke="#432F2E" strokeWidth="1.9" />
            <path d="M10.3 9.4l4.8 2.6-4.8 2.6V9.4z" fill="#432F2E" />
          </svg>
        );
      case 'viu':
        return (
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
            <path
              d="M6 7.5l5.4 9.2a.7.7 0 001.2 0L18 7.5"
              stroke="#432F2E"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="18" cy="16.5" r="1.4" fill="#432F2E" />
          </svg>
        );
      case 'we tv':
      case 'wetv':
        return (
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
            <path
              d="M4.5 7.5L7.6 16.5 11 9.5l3.4 7 3.1-9"
              stroke="#432F2E"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="19" cy="16" r="1.3" fill="#432F2E" />
          </svg>
        );
      case 'bstation':
        return (
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
            <path
              d="M8 5l2 2.2M16 5l-2 2.2"
              stroke="#432F2E"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <rect
              x="4.5"
              y="7.5"
              width="15"
              height="11"
              rx="3"
              stroke="#432F2E"
              strokeWidth="1.9"
            />
            <path
              d="M9.5 12v1.6M14.5 12v1.6"
              stroke="#432F2E"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        );
      case 'capcut pro':
        return (
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
            <path
              d="M5.5 8.5l13 7M18.5 8.5l-13 7"
              stroke="#432F2E"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <rect
              x="4"
              y="6"
              width="16"
              height="12"
              rx="3"
              stroke="#432F2E"
              strokeWidth="1.7"
              strokeOpacity="0.45"
            />
          </svg>
        );
      default:
        return (
          <span className="text-sm font-semibold text-[#432F2E] leading-none">
            {(product.monogram || key.slice(0, 2)).slice(0, 2)}
          </span>
        );
    }
  };

  return (
    <div
      className={`${boxClass} flex items-center justify-center shrink-0 border border-[#432F2E]/10 shadow-xs`}
      style={{backgroundColor: product.badgeTint}}
    >
      {renderGlyph()}
    </div>
  );
}
