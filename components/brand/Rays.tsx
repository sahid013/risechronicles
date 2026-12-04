/** 12 soft white rays slowly turning behind an object (off with reduced motion). */
export function Rays({ className = '' }: { className?: string }) {
  const rays = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <svg aria-hidden="true" viewBox="-100 -100 200 200" className={`rays pointer-events-none ${className}`}>
      {rays.map((deg) => (
        <path key={deg} d="M0 0 L-9 -98 A98 98 0 0 1 9 -98 Z" fill="#fff" opacity="0.35" transform={`rotate(${deg})`} />
      ))}
    </svg>
  );
}
