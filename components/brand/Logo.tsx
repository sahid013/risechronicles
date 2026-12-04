import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { HouseText } from '@/components/ui/HouseText';

export function Logo({ href = '/', label }: { href?: string; label?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2" aria-label={label ?? `${siteConfig.name} home`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/objects/open-book.svg" alt="" aria-hidden="true" width={44} height={44} className="h-11 w-11 transition-transform duration-300 group-hover:-rotate-6" />
      <HouseText size="xs" fill="yellow" style={{ fontSize: '1.35rem' }}>
        {siteConfig.name}
      </HouseText>
    </Link>
  );
}
