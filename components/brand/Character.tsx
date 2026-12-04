/** Flat-vector explainer characters (full body). Use sparingly: hero, About, empty states. */
export type CharacterName = 'reader' | 'storyteller' | 'student';

const ALT: Record<CharacterName, string> = {
  reader: 'A young woman reading an open book',
  storyteller: 'A friendly storyteller raising one hand',
  student: 'A student with a backpack waving hello',
};

export function Character({ name, height = 260, decorative = true, className = '', priority }: { name: CharacterName; height?: number; decorative?: boolean; className?: string; priority?: boolean }) {
  return (
    <span className={`relative inline-block ${className}`} style={{ height, width: height / 2 }}>
      <span aria-hidden="true" className="absolute bottom-[-1.5%] left-1/2 h-[4%] w-[80%] -translate-x-1/2 rounded-[50%] bg-plum/15" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/characters/${name}.svg`}
        alt={decorative ? '' : ALT[name]}
        aria-hidden={decorative || undefined}
        width={height / 2}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className="relative h-full w-full"
      />
    </span>
  );
}
