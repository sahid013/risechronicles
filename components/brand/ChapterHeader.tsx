import type { CSSProperties, ReactNode } from 'react';
import { ChapterBadge } from '@/components/ui/ChapterBadge';
import { HouseText, type HouseSize } from '@/components/ui/HouseText';
import { ProgressDots } from '@/components/ui/ProgressDots';
import { Rays } from './Rays';
import { ToyObject, type Entry } from './ToyObject';

interface ChapterHeaderProps {
  badge: string;
  title: string;
  /** Toy object that falls in beside the title. */
  object?: string;
  color?: string;
  as?: 'h1' | 'h2';
  size?: HouseSize;
  id?: string;
  step?: { current: number; total: number; label: string };
  entry?: Entry;
  objectSize?: number;
  priority?: boolean;
  children?: ReactNode;
}

/** Section header copied from the video chapter screens. */
export function ChapterHeader({
  badge,
  title,
  object,
  color,
  as = 'h2',
  size = 'lg',
  id,
  step,
  entry = 'fall',
  objectSize = 112,
  priority,
  children,
}: ChapterHeaderProps) {
  return (
    <header className="flex items-center gap-4 sm:gap-8" style={color ? ({ '--story': color } as CSSProperties) : undefined}>
      <div className="min-w-0 flex-1">
        <ChapterBadge color={color}>{badge}</ChapterBadge>
        <HouseText as={as} id={id} size={size} className="mt-3">
          {title}
        </HouseText>
        {step && (
          <div className="mt-3">
            <ProgressDots current={step.current} total={step.total} label={step.label} />
          </div>
        )}
        {children}
      </div>
      {object && (
        <div className="relative hidden shrink-0 place-items-center min-[420px]:grid" style={{ width: objectSize * 1.5, height: objectSize * 1.35 }}>
          <Rays className="absolute inset-[-12%] h-[124%] w-[124%]" />
          <ToyObject name={object} size={objectSize} entry={entry} idle="float" priority={priority} />
        </div>
      )}
    </header>
  );
}
