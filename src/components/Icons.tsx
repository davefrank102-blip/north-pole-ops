export type IconName =
  | 'home'
  | 'chart'
  | 'clipboard'
  | 'gift'
  | 'note'
  | 'mail'
  | 'cane'
  | 'settings'
  | 'calendar'
  | 'hourglass'
  | 'equalizer'
  | 'eye'
  | 'coffee'
  | 'pin'
  | 'spark'
  | 'warn'
  | 'check'
  | 'play'
  | 'pause'
  | 'rewind'
  | 'forward'
  | 'volume'
  | 'plus'
  | 'download'
  | 'upload'
  | 'trash'
  | 'close'
  | 'shield'
  | 'chevron';

type IconProps = { name: IconName; size?: number };

export function Icon({ name, size = 18 }: IconProps) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: false,
  };
  switch (name) {
    case 'home':
      return (
        <svg {...props}>
          <path d="M4 11 12 4l8 7" />
          <path d="M6 10.5V20h12v-9.5" />
        </svg>
      );
    case 'chart':
      return (
        <svg {...props}>
          <path d="M4 19V5M4 19h16" />
          <path d="M8 16v-5M12 16V8M16 16v-3" />
        </svg>
      );
    case 'clipboard':
      return (
        <svg {...props}>
          <path d="M9 4h6v2.5H9z" />
          <path d="M9 5.2H7.2V20h9.6V5.2H15" />
          <path d="m9 12.2 1.6 1.6 3.2-3.3" />
        </svg>
      );
    case 'gift':
      return (
        <svg {...props}>
          <path d="M4 11h16v8.5H4zM3 8h18v3H3zM12 8v11.5" />
          <path d="M12 8c-1.6-2.6-4.6-2.8-4.6-.8S10 8 12 8c1.6-2.6 4.6-2.8 4.6-.8S14 8 12 8z" />
        </svg>
      );
    case 'note':
      return (
        <svg {...props}>
          <path d="M7 3h8l4 4v14H7z" />
          <path d="M15 3v4h4M9 12h6M9 16h6" />
        </svg>
      );
    case 'mail':
      return (
        <svg {...props}>
          <path d="M4 6h16v12H4z" />
          <path d="m4 7 8 6 8-6" />
        </svg>
      );
    case 'cane':
      return (
        <svg {...props}>
          <path d="M9 21V11c0-4 2.2-6.6 6-6.6 2.7 0 4.4 1.9 4.4 4.3" />
          <path d="m10.2 8.2 3-1.3M11.4 12.4l3-1.3M12.6 16.6l3-1.3" />
        </svg>
      );
    case 'settings':
      return (
        <svg {...props}>
          <path d="M4 8h16M4 16h16" />
          <circle cx="9" cy="8" r="2.2" />
          <circle cx="15" cy="16" r="2.2" />
        </svg>
      );
    case 'calendar':
      return (
        <svg {...props}>
          <path d="M5 6h14v13H5z" />
          <path d="M5 10h14M8 4v4M16 4v4" />
        </svg>
      );
    case 'hourglass':
      return (
        <svg {...props}>
          <path d="M7 4h10M7 20h10" />
          <path d="M8 4c0 4 2.2 4.6 4 8-1.8 3.4-4 4-4 8M16 4c0 4-2.2 4.6-4 8 1.8 3.4 4 4 4 8" />
        </svg>
      );
    case 'equalizer':
      return (
        <svg {...props}>
          <path d="M6 19V9M12 19V5M18 19v-7" />
        </svg>
      );
    case 'eye':
      return (
        <svg {...props}>
          <path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12z" />
          <circle cx="12" cy="12" r="2.4" />
        </svg>
      );
    case 'coffee':
      return (
        <svg {...props}>
          <path d="M5 8h10v6.2A4.2 4.2 0 0 1 10.8 18.4H9.2A4.2 4.2 0 0 1 5 14.2V8z" />
          <path d="M15 9.2h2.1a2.3 2.3 0 0 1 0 4.6H15" />
          <path d="M8.2 4.2c.5 1 .3 1.7-.1 2.6M11.6 4.2c.5 1 .3 1.7-.1 2.6" />
        </svg>
      );
    case 'pin':
      return (
        <svg {...props}>
          <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z" />
          <circle cx="12" cy="10" r="2" />
        </svg>
      );
    case 'spark':
      return (
        <svg {...props}>
          <path d="m12 3 1.7 5.1L19 9.8l-5.3 1.7L12 17l-1.7-5.5L5 9.8l5.3-1.7L12 3z" />
        </svg>
      );
    case 'warn':
      return (
        <svg {...props}>
          <path d="M12 4 3.5 19h17L12 4z" />
          <path d="M12 9.5V14M12 16.6v.4" />
        </svg>
      );
    case 'check':
      return (
        <svg {...props}>
          <path d="m5 12 5 5 9-10" />
        </svg>
      );
    case 'play':
      return (
        <svg {...props} fill="currentColor" stroke="none">
          <path d="M8 5.2v13.6l11-6.8L8 5.2z" />
        </svg>
      );
    case 'pause':
      return (
        <svg {...props} fill="currentColor" stroke="none">
          <path d="M7 5h3.2v14H7zM13.8 5H17v14h-3.2z" />
        </svg>
      );
    case 'rewind':
      return (
        <svg {...props} fill="currentColor" stroke="none">
          <path d="M11 7 5 12l6 5V7zM19 7l-6 5 6 5V7z" />
        </svg>
      );
    case 'forward':
      return (
        <svg {...props} fill="currentColor" stroke="none">
          <path d="m13 7 6 5-6 5V7zM5 7l6 5-6 5V7z" />
        </svg>
      );
    case 'volume':
      return (
        <svg {...props}>
          <path d="M4 10h3.2L12 6.2v11.6L7.2 14H4z" />
          <path d="M16 9.2a4 4 0 0 1 0 5.6M18.4 7a7 7 0 0 1 0 10" />
        </svg>
      );
    case 'plus':
      return (
        <svg {...props}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case 'download':
      return (
        <svg {...props}>
          <path d="M12 4v10M8 10l4 4 4-4M5 19h14" />
        </svg>
      );
    case 'upload':
      return (
        <svg {...props}>
          <path d="M12 16V6M8 10l4-4 4 4M5 19h14" />
        </svg>
      );
    case 'trash':
      return (
        <svg {...props}>
          <path d="M5 7h14M9 7V5h6v2M8 7l1 13h6l1-13" />
        </svg>
      );
    case 'close':
      return (
        <svg {...props}>
          <path d="M6 6 18 18M18 6 6 18" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...props}>
          <path d="M12 3 5 6v6c0 4.4 2.9 6.6 7 8 4.1-1.4 7-3.6 7-8V6l-7-3z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case 'chevron':
      return (
        <svg {...props}>
          <path d="m7 10 5 5 5-5" />
        </svg>
      );
    default: {
      const neverName: never = name;
      return neverName;
    }
  }
}
