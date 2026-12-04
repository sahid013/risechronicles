import 'server-only';
import { siteConfig } from '@/config/site';

/** A video from the channel's public feed. */
export interface ChannelVideo {
  id: string;
  title: string;
  isShort: boolean;
  publishedAt: string;
  thumbnail: string;
}

const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${siteConfig.youtube.channelId}`;

/** How often (seconds) the home page re-reads the channel feed. */
export const CHANNEL_FEED_REVALIDATE = 3600;

function decode(s: string): string {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

const pick = (xml: string, re: RegExp) => re.exec(xml)?.[1]?.trim() ?? '';

/**
 * Reads the latest videos (YouTube returns up to 15) from the channel's RSS feed.
 * Never throws: if YouTube is unreachable, the page simply shows no videos.
 */
export async function getChannelVideos(): Promise<ChannelVideo[]> {
  try {
    const res = await fetch(FEED_URL, { next: { revalidate: CHANNEL_FEED_REVALIDATE } });
    if (!res.ok) return [];
    const xml = await res.text();
    return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)]
      .map(([, entry = '']) => {
        const id = pick(entry, /<yt:videoId>([^<]+)<\/yt:videoId>/);
        return {
          id,
          title: decode(pick(entry, /<title>([^<]*)<\/title>/)),
          isShort: /<link rel="alternate" href="[^"]*\/shorts\//.test(entry),
          publishedAt: pick(entry, /<published>([^<]+)<\/published>/),
          thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        };
      })
      .filter((v) => /^[A-Za-z0-9_-]{11}$/.test(v.id));
  } catch {
    return [];
  }
}
