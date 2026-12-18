import type { ChapterItem, ThumbnailCue } from '../types';
import { resolveUrl } from '../util';

export interface VttCue {
  start: number;
  end: number;
  text: string;
}

/**
 * Parses WebVTT timestamp strings like "01:02:03.450" or "02:03.450" into seconds.
 */
export function parseVttTimestamp(raw: string): number {
  const cleaned = raw.trim().replace(',', '.');
  const parts = cleaned.split(':');
  if (parts.length === 3) {
    const [h, m, s] = parts;
    return Number(h) * 3600 + Number(m) * 60 + Number(s);
  }
  if (parts.length === 2) {
    const [m, s] = parts;
    return Number(m) * 60 + Number(s);
  }
  return Number(cleaned) || 0;
}

/**
 * Parses WebVTT text into an array of timed cues.
 */
export function parseVtt(vttText: string): VttCue[] {
  const normalized = vttText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const blocks = normalized.split(/\n{2,}/);
  const cues: VttCue[] = [];

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;
    const first = lines[0]!;
    if (first.startsWith('WEBVTT') || first.startsWith('NOTE') || first.startsWith('STYLE')) {
      continue;
    }

    const timingIndex = lines.findIndex((line) => line.includes('-->'));
    if (timingIndex === -1) continue;

    const timingLine = lines[timingIndex]!;
    const [startRaw, endAndSettings] = timingLine.split('-->');
    if (!startRaw || !endAndSettings) continue;

    const endRaw = endAndSettings.trim().split(/\s+/)[0] ?? '';
    const start = parseVttTimestamp(startRaw);
    const end = parseVttTimestamp(endRaw);
    const text = lines.slice(timingIndex + 1).join('\n').trim();

    if (Number.isFinite(start) && Number.isFinite(end) && text) {
      cues.push({ start, end, text });
    }
  }

  return cues.sort((a, b) => a.start - b.start);
}

/**
 * Converts WebVTT cues into ChapterItem[]
 */
export function parseVttChapters(vttText: string): ChapterItem[] {
  return parseVtt(vttText).map((cue) => ({
    start: cue.start,
    end: cue.end,
    title: cue.text.replace(/<[^>]+>/g, ''),
  }));
}

/**
 * Parses WebVTT thumbnail cues supporting sprite fragments like `sprite.jpg#xywh=0,0,160,90`
 */
export function parseVttThumbnails(vttText: string, baseUrl?: string): ThumbnailCue[] {
  return parseVtt(vttText).map((cue) => {
    const [rawPath = '', hash = ''] = cue.text.split('#');
    const url = resolveUrl(rawPath.trim(), baseUrl);
    const result: ThumbnailCue = {
      start: cue.start,
      end: cue.end,
      url,
    };

    const xywhMatch = /xywh=(\d+),(\d+),(\d+),(\d+)/i.exec(hash);
    if (xywhMatch) {
      result.x = Number(xywhMatch[1]);
      result.y = Number(xywhMatch[2]);
      result.w = Number(xywhMatch[3]);
      result.h = Number(xywhMatch[4]);
    }

    return result;
  });
}
