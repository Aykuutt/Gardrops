import { type GarmentKind } from '../data/wardrobe';

type Props = {
  kind: GarmentKind;
  color: string;
  size?: number;
};

export function GarmentIcon({ kind, color, size = 44 }: Props) {
  const stroke = color.toUpperCase() === '#FFFFFF' ? '#4A6278' : '#142B42';

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {(kind === 'top' || kind === 'sweater' || kind === 'shirt') && (
        <path
          d="M20 14l-10 8 6 10 6-4v22h20V28l6 4 6-10-10-8c-3 4-7 6-12 6s-9-2-12-6z"
          fill={color}
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
      {kind === 'jacket' && (
        <path
          d="M18 12l-10 10 6 10 6-3v23h24V29l6 3 6-10-10-10-8 4-6 12-6-12-8-4z"
          fill={color}
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
      {kind === 'pants' && (
        <path
          d="M20 12h24l4 40H37l-5-22-5 22H16l4-40z"
          fill={color}
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
      {kind === 'skirt' && (
        <path
          d="M22 14h20l8 34H14l8-34z"
          fill={color}
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
      {kind === 'dress' && (
        <path
          d="M23 12l9 6 9-6 5 12-6 4 8 24H16l8-24-6-4 5-12z"
          fill={color}
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
      {(kind === 'shoes' || kind === 'boots') && (
        <path
          d="M14 42h36c2 0 4 2 4 4v4H12v-8c0-6 2-14 4-18h12l4 10 14 4c3 1 4 3 4 4z"
          fill={color}
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
      {kind === 'bag' && (
        <g>
          <path
            d="M24 22v-4a8 8 0 0 1 16 0v4"
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <rect
            x="14"
            y="22"
            width="36"
            height="28"
            rx="6"
            fill={color}
            stroke={stroke}
            strokeWidth="2.5"
          />
        </g>
      )}
    </svg>
  );
}
