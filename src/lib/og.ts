// Builds the 1200x630 share image (shown in WhatsApp, X and Facebook link previews).
// Hindi text is shaped with HarfBuzz and drawn as outlines, because the SVG renderer's
// own text shaping breaks Devanagari (missing vowel signs, merged words).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as hb from 'harfbuzzjs';
import { Resvg } from '@resvg/resvg-js';

// Builds run from the project folder, so the fonts are found from there.
const fontDir = join(process.cwd(), 'src', 'og-fonts');

type LoadedFont = { font: hb.Font; upem: number };
const cache = new Map<string, LoadedFont>();

function loadFont(file: string): LoadedFont {
  let f = cache.get(file);
  if (!f) {
    const data = readFileSync(join(fontDir, file));
    const face = new hb.Face(new hb.Blob(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength)));
    f = { font: new hb.Font(face), upem: face.upem };
    cache.set(file, f);
  }
  return f;
}

const BOLD = 'NotoSerifDevanagari-Bold.ttf';
const SEMI = 'NotoSerifDevanagari-SemiBold.ttf';
const SANS = 'Mukta-SemiBold.ttf';
const LATIN = 'NotoSerif-Bold.ttf'; // the Devanagari font has no English letters

/**
 * Shapes a line, word by word: words with English letters use the Latin font
 * when the main font is the Devanagari serif.
 */
function shape(text: string, file: string, size: number) {
  if (file !== BOLD || !/[A-Za-z]/.test(text)) return shapeRun(text, file, size);
  const words = text.split(' ');
  const space = shapeRun(' ', file, size).width;
  const runs = words.map((w) => shapeRun(w, /[A-Za-z]/.test(w) ? LATIN : file, size));
  const width = runs.reduce((sum, r) => sum + r.width, 0) + space * (runs.length - 1);
  const draw = (x: number, baseline: number, fill: string) => {
    let pen = x;
    return runs
      .map((r) => {
        const out = r.draw(pen, baseline, fill);
        pen += r.width + space;
        return out;
      })
      .join('');
  };
  return { width, draw };
}

/** Shapes one run of text in one font. Returns its width in pixels and an SVG drawing function. */
function shapeRun(text: string, file: string, size: number) {
  const { font, upem } = loadFont(file);
  const buffer = new hb.Buffer();
  buffer.addText(text);
  buffer.guessSegmentProperties();
  hb.shape(font, buffer);
  const infos = buffer.getGlyphInfos();
  const positions = buffer.getGlyphPositions();
  const scale = size / upem;
  const glyphs: { d: string; x: number; y: number }[] = [];
  let pen = 0;
  infos.forEach((info, i) => {
    const p = positions[i];
    const d = font.glyphToPath(info.codepoint);
    if (d) glyphs.push({ d, x: (pen + p.xOffset) * scale, y: p.yOffset * scale });
    pen += p.xAdvance;
  });
  const width = pen * scale;
  const draw = (x: number, baseline: number, fill: string) =>
    glyphs
      .map((g) => `<path fill="${fill}" transform="translate(${(x + g.x).toFixed(2)} ${(baseline - g.y).toFixed(2)}) scale(${scale} ${-scale})" d="${g.d}"/>`)
      .join('');
  return { width, draw };
}

/** Wraps words to fit `maxWidth` pixels, at most `maxLines` lines. */
function wrap(text: string, file: string, size: number, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && shape(next, file, size).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1]} …`;
    return kept;
  }
  return lines;
}

export function renderOgImage(opts: { title: string; kicker?: string; footer: string }): Buffer {
  const left = 96;
  const right = 1104;
  const size = opts.title.length > 70 ? 50 : 60;
  const lineHeight = Math.round(size * 1.45);
  const lines = wrap(opts.title, BOLD, size, right - left, 4);
  const top = 268;

  const headline = lines.map((l, i) => shape(l, BOLD, size).draw(left, top + i * lineHeight, '#141414')).join('');
  const kicker = opts.kicker ? shape(opts.kicker, SEMI, 30) : undefined;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#ffffff"/>
  <rect x="0" y="0" width="24" height="630" fill="#B3261E"/>
  <rect x="${left}" y="60" width="8" height="96" rx="2" fill="#B3261E"/>
  ${shape('देश की', SEMI, 28).draw(left + 26, 92, '#141414')}
  ${shape('आवाज़', BOLD, 50).draw(left + 26, 146, '#141414')}
  ${kicker ? kicker.draw(right - kicker.width, 110, '#B3261E') : ''}
  ${headline}
  <rect x="${left}" y="548" width="${right - left}" height="2" fill="#E6E3DD"/>
  ${shape(opts.footer, SANS, 28).draw(left, 596, '#555555')}
</svg>`;

  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}
