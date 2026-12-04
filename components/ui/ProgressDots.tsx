/** "Lesson 2 of 5" dots, like the video chapter screens. */
export function ProgressDots({ current, total, label }: { current: number; total: number; label: string }) {
  return (
    <div className="flex items-center gap-1.5" role="img" aria-label={label}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`block h-3 rounded-full border-2 border-plum transition-all ${i === current - 1 ? 'w-7 bg-story-yellow' : i < current - 1 ? 'w-3 bg-plum' : 'w-3 bg-white'}`}
        />
      ))}
    </div>
  );
}
