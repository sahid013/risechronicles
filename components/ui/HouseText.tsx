import type { CSSProperties, ReactNode } from 'react';

/**
 * The signature "house text": Anton, uppercase, slanted forward, thick purple
 * outline and a hard purple drop shadow. Fill is cream, yellow, white or a
 * story colour. Never red.
 */
export type HouseSize = 'hero' | 'xl' | 'lg' | 'md' | 'sm' | 'xs';
export type HouseFill = 'cream' | 'yellow' | 'white' | 'story' | `#${string}`;

const SIZES: Record<HouseSize, string> = {
  hero: 'clamp(2.35rem, 8.2vw, 5.6rem)',
  xl: 'clamp(2.05rem, 6.2vw, 4.1rem)',
  lg: 'clamp(1.8rem, 4.8vw, 3.1rem)',
  md: 'clamp(1.45rem, 3.4vw, 2.15rem)',
  sm: 'clamp(1.2rem, 2.4vw, 1.55rem)',
  xs: '1.05rem',
};

const FILLS: Record<'cream' | 'yellow' | 'white' | 'story', string> = {
  cream: 'var(--cream)',
  yellow: 'var(--yellow)',
  white: '#ffffff',
  story: 'var(--story)',
};

interface HouseTextProps {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div';
  size?: HouseSize;
  fill?: HouseFill;
  inline?: boolean;
  className?: string;
  style?: CSSProperties;
  id?: string;
  lang?: string;
  children: ReactNode;
}

export function HouseText({ as: Tag = 'span', size = 'lg', fill = 'cream', inline, className = '', style, id, lang, children }: HouseTextProps) {
  const color = fill in FILLS ? FILLS[fill as keyof typeof FILLS] : fill;
  return (
    <Tag
      id={id}
      lang={lang}
      className={`house-text ${inline ? 'house-text--inline' : ''} ${className}`}
      style={{ fontSize: SIZES[size], ['--ht-fill' as string]: color, ...style }}
    >
      {children}
    </Tag>
  );
}
