import type { CSSProperties } from 'react';
import { HouseText } from './HouseText';

/** White pill, 4px purple border, tilted −2°, label in house text in the story colour. */
export function ChapterBadge({ children, color }: { children: string; color?: string }) {
  return (
    <span
      className="inline-block -rotate-2 rounded-full border-4 border-plum bg-white px-4 pb-1.5 pt-1.5 shadow-[0_3px_0_var(--purple)]"
      style={color ? ({ ['--story' as string]: color } as CSSProperties) : undefined}
    >
      <HouseText size="xs" fill="story" style={{ fontSize: '1.3rem', letterSpacing: '0.05em', ['--ht-stroke' as string]: '0.1em', filter: 'drop-shadow(0.05em 0.05em 0 var(--purple))' }}>
        {children}
      </HouseText>
    </span>
  );
}
