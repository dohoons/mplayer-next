import { describe, expect, it } from 'vitest';
import {
  parseVtt,
  parseVttChapters,
  parseVttThumbnails,
  parseVttTimestamp,
} from '../src/core/vtt';

describe('WebVTT parser', () => {
  it('parses hh:mm:ss.mmm and mm:ss.mmm timestamps', () => {
    expect(parseVttTimestamp('00:01:02.500')).toBeCloseTo(62.5);
    expect(parseVttTimestamp('02:30.250')).toBeCloseTo(150.25);
    expect(parseVttTimestamp('01:00:00,000')).toBe(3600);
  });

  it('parses subtitle cues and ignores headers/notes', () => {
    const sample = `WEBVTT

NOTE comment block

1
00:00:01.000 --> 00:00:04.500 align:center
Hello
World

00:00:05.000 --> 00:00:08.000
Second cue
`;
    const cues = parseVtt(sample);
    expect(cues).toHaveLength(2);
    expect(cues[0]).toEqual({ start: 1, end: 4.5, text: 'Hello\nWorld' });
    expect(cues[1]).toEqual({ start: 5, end: 8, text: 'Second cue' });
  });

  it('parses chapter cues and strips inline tags', () => {
    const vtt = `WEBVTT

00:00:00.000 --> 00:00:15.000
<b>Intro</b>

00:00:15.000 --> 00:00:45.000
Main Story
`;
    const chapters = parseVttChapters(vtt);
    expect(chapters).toEqual([
      { start: 0, end: 15, title: 'Intro' },
      { start: 15, end: 45, title: 'Main Story' },
    ]);
  });

  it('parses sprite thumbnail cues with xywh fragments and resolves URLs', () => {
    const vtt = `WEBVTT

00:00:00.000 --> 00:00:10.000
sprites/sheet.jpg#xywh=0,0,160,90

00:00:10.000 --> 00:00:20.000
sprites/sheet.jpg#xywh=160,90,160,90
`;
    const thumbs = parseVttThumbnails(vtt, 'https://cdn.example.com/media/thumbs.vtt');
    expect(thumbs).toHaveLength(2);
    expect(thumbs[0]).toEqual({
      start: 0,
      end: 10,
      url: 'https://cdn.example.com/media/sprites/sheet.jpg',
      x: 0,
      y: 0,
      w: 160,
      h: 90,
    });
    expect(thumbs[1]?.x).toBe(160);
    expect(thumbs[1]?.y).toBe(90);
  });
});
