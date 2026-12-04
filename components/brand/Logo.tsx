import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { HouseText } from '@/components/ui/HouseText';

export function Logo({ href = '/', label }: { href?: string; label?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2" aria-label={label ?? `${siteConfig.name} home`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-112.png" alt="" aria-hidden="true" width={48} height={48} className="h-12 w-12 rounded-full border-[3px] border-plum shadow-[0_3px_0_var(--purple)] transition-transform duration-300 group-hover:-rotate-6" />
      <HouseText size="xs" fill="yellow" style={{ fontSize: '1.35rem' }}>
        {siteConfig.name}
      </HouseText>
    </Link>
  );
}
