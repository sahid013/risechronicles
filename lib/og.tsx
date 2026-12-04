import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { siteConfig } from '@/config/site';
import { storySky } from '@/lib/color';

export const OG_SIZE = { width: 1200, height: 630 };

const PURPLE = siteConfig.colors.purple;

/** Fake the house-text outline + hard shadow with stacked text-shadows (Satori has no paint-order). */
function houseShadow(px: number): string {
  const o = Math.round(px * 0.075);
  const ring: string[] = [];
  for (let a = 0; a < 360; a += 30) {
    const r = (a * Math.PI) / 180;
    ring.push(`${(Math.cos(r) * o).toFixed(1)}px ${(Math.sin(r) * o).toFixed(1)}px 0 ${PURPLE}`);
  }
  const d = Math.round(px * 0.07) + o;
  for (let i = o; i <= d; i += 2) ring.push(`${i}px ${i}px 0 ${PURPLE}`);
  return ring.join(', ');
}

async function svgDataUri(file: string): Promise<string | null> {
  try {
    const svg = await readFile(path.join(process.cwd(), 'public', 'objects', `${file}.svg`), 'utf8');
    // Drop animation CSS: the image must show each object in its finished, resting state.
    const still = svg.replace(/<style>[\s\S]*?<\/style>/, '');
    return `data:image/svg+xml;base64,${Buffer.from(still).toString('base64')}`;
  } catch {
    return null;
  }
}

/** A video chapter screen: tinted sky, dot grid, badge, house-text title, toy object on the floor band. */
export async function renderChapterScreen({ title, badge, subtitle, color, object }: { title: string; badge: string; subtitle?: string; color?: string; object: string }) {
  const anton = await readFile(path.join(process.cwd(), 'assets', 'fonts', 'Anton-Regular.ttf'));
  const sky = color ? storySky(color) : siteConfig.colors.sky;
  const img = await svgDataUri(object);
  const fontSize = title.length > 34 ? 78 : title.length > 20 ? 96 : 116;
  const accent = color ?? siteConfig.colors.yellow;

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: `linear-gradient(180deg, ${sky[0]}, ${sky[1]} 55%, ${sky[2]})`, fontFamily: 'Anton', position: 'relative' }}>
        <div style={{ position: 'absolute', left: -120, top: -80, width: 520, height: 420, borderRadius: 9999, background: 'rgba(255,255,255,0.45)', display: 'flex' }} />
        <div style={{ position: 'absolute', right: -60, top: 120, width: 520, height: 420, borderRadius: 9999, background: 'rgba(255,233,168,0.45)', display: 'flex' }} />
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', padding: '40px 64px 0 72px', gap: 40 }}>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div style={{ display: 'flex', alignSelf: 'flex-start', transform: 'rotate(-2deg)', background: '#fff', border: `6px solid ${PURPLE}`, borderRadius: 9999, padding: '6px 26px 4px', fontSize: 34, color: accent, textShadow: houseShadow(34), textTransform: 'uppercase', letterSpacing: 2 }}>
              {badge}
            </div>
            <div style={{ display: 'flex', marginTop: 34, fontSize, lineHeight: 1.05, color: siteConfig.colors.cream, textTransform: 'uppercase', textShadow: houseShadow(fontSize), transform: 'skewX(-9deg)', letterSpacing: 1 }}>
              {title}
            </div>
            {subtitle ? (
              <div style={{ display: 'flex', marginTop: 26, fontSize: 36, color: PURPLE, letterSpacing: 1 }}>{subtitle}</div>
            ) : null}
          </div>
          {img ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%', paddingBottom: 0 }}>
              {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
              <img src={img} width={330} height={330} />
              <div style={{ display: 'flex', width: 230, height: 30, borderRadius: 9999, background: 'rgba(42,15,69,0.15)', marginTop: -24 }} />
            </div>
          ) : null}
        </div>
        <div style={{ display: 'flex', height: 96, background: 'linear-gradient(180deg, #CFEEDE, #B5E2CB)', borderTop: '6px solid #fff', alignItems: 'center', justifyContent: 'space-between', padding: '0 72px' }}>
          <div style={{ display: 'flex', fontSize: 40, color: siteConfig.colors.yellow, textShadow: houseShadow(40), textTransform: 'uppercase', letterSpacing: 2 }}>{siteConfig.name}</div>
          <div style={{ display: 'flex', fontSize: 30, color: PURPLE, letterSpacing: 1 }}>{siteConfig.tagline.en.toUpperCase()}</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: 'Anton', data: anton, style: 'normal', weight: 400 }] },
  );
}
