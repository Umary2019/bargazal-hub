type Glyph = { d: string; width: number };
type SignatureWritingProps = {
  name: string;
  delay?: number;
  speed?: number;
  paused?: boolean;
  skipped?: boolean;
  compact?: boolean;
  color?: string;
};

const glyphs: Record<string, Glyph> = {
  a: { d: "M12 8 C11 3 4 3 2 9 C0 15 7 17 11 12 L12 6 C11 14 13 17 17 14", width: 19 },
  b: { d: "M3 2 C2 7 2 13 2 18 C3 13 6 6 11 7 C17 8 15 16 10 16 C6 16 4 13 3 11", width: 18 },
  c: { d: "M13 6 C9 2 3 4 2 9 C0 15 7 17 12 13", width: 15 },
  d: {
    d: "M12 8 C11 3 4 3 2 9 C0 15 7 17 11 12 L14 2 C12 9 11 15 14 16 C16 17 18 15 19 13",
    width: 21,
  },
  e: { d: "M2 11 C6 12 13 9 12 6 C11 3 5 4 2 9 C-1 15 6 17 12 13", width: 15 },
  f: { d: "M3 19 C5 10 8 3 12 2 C15 1 14 5 11 7 M1 10 C6 9 11 9 16 9", width: 18 },
  g: {
    d: "M12 8 C11 3 4 3 2 9 C0 15 7 17 11 12 L12 6 C11 13 10 19 6 21 C3 22 1 21 0 20",
    width: 17,
  },
  h: { d: "M3 2 C2 7 2 13 2 18 C3 13 7 6 11 7 C15 8 11 14 12 16 C13 18 16 16 18 14", width: 20 },
  i: { d: "M4 8 C3 12 2 16 4 16 C6 16 8 14 9 13 M5 3 L5 3.2", width: 11 },
  j: { d: "M8 8 C7 14 7 19 3 21 C1 22 -1 21 -2 20 M8 3 L8 3.2", width: 12 },
  k: { d: "M3 2 C2 8 2 14 2 18 C3 13 7 10 13 7 M7 11 C10 14 13 16 17 16", width: 19 },
  l: { d: "M3 2 C1 8 1 14 3 16 C5 18 9 15 12 12", width: 15 },
  m: {
    d: "M2 8 C2 12 1 15 2 17 C4 12 7 7 10 8 C13 9 10 14 10 16 C12 12 15 7 18 8 C21 9 18 14 19 16 C20 18 23 15 25 13",
    width: 27,
  },
  n: { d: "M2 8 C2 12 1 15 2 17 C4 12 7 7 10 8 C14 9 10 14 11 16 C12 18 16 15 18 13", width: 20 },
  o: { d: "M8 6 C4 4 1 7 2 12 C3 17 9 17 12 12 C15 7 12 4 8 6 Z", width: 15 },
  p: { d: "M2 8 C2 14 0 21 -1 24 C1 17 5 7 10 8 C15 9 13 16 8 16 C5 16 3 14 2 12", width: 17 },
  q: { d: "M12 8 C11 3 4 3 2 9 C0 15 7 17 11 12 L12 6 C10 13 8 19 7 23", width: 17 },
  r: { d: "M2 8 C2 12 1 15 2 17 C4 12 7 7 11 8 C13 8 13 10 12 11", width: 15 },
  s: { d: "M12 6 C9 3 3 4 3 8 C3 11 11 10 11 14 C11 18 5 18 1 15", width: 14 },
  t: { d: "M7 3 C5 8 3 13 4 16 C5 19 10 16 13 13 M1 9 C6 8 11 8 16 9", width: 18 },
  u: { d: "M2 7 C1 12 0 16 3 16 C7 16 10 9 11 6 C10 12 10 16 13 16 C15 16 17 14 19 12", width: 21 },
  v: { d: "M2 7 C2 12 3 16 5 16 C8 16 12 9 13 6 C12 12 14 16 17 15", width: 19 },
  w: {
    d: "M2 7 C2 12 2 16 5 16 C8 16 10 10 11 7 C10 12 11 16 14 16 C17 16 20 9 21 6 C20 12 22 16 25 15",
    width: 27,
  },
  x: { d: "M3 7 C6 10 10 14 13 16 M12 7 C9 10 5 14 2 16", width: 16 },
  y: { d: "M2 7 C1 12 1 16 4 16 C7 16 11 10 12 7 C10 13 8 19 5 22 C3 24 0 23 -1 21", width: 16 },
  z: { d: "M3 7 C7 6 11 6 14 7 C10 10 6 14 2 16 C6 16 11 15 15 14", width: 18 },
  "&": {
    d: "M12 8 C12 4 7 3 5 6 C2 10 10 13 13 16 C16 18 20 15 19 12 C18 10 13 10 8 15 C4 19 1 16 3 13 C4 11 8 10 12 8",
    width: 22,
  },
  "'": { d: "M5 2 L4 6", width: 7 },
  "-": { d: "M3 11 C6 10 9 10 12 10", width: 15 },
  ".": { d: "M4 16 L4 16.2", width: 8 },
  ",": { d: "M5 15 C5 18 3 20 1 22", width: 8 },
  ":": { d: "M4 7 L4 7.2 M4 16 L4 16.2", width: 8 },
  "(": { d: "M9 2 C2 7 1 15 9 21", width: 11 },
  ")": { d: "M2 2 C9 7 10 15 2 21", width: 11 },
  "/": { d: "M2 20 L14 2", width: 16 },
  "!": { d: "M5 2 C4 8 4 12 5 14 M5 18 L5 18.2", width: 10 },
  "?": { d: "M2 5 C5 0 13 3 11 8 C10 11 6 12 6 15 M6 19 L6 19.2", width: 15 },
  "0": { d: "M8 3 C2 3 1 17 7 17 C13 17 15 3 8 3 Z", width: 16 },
  "1": { d: "M3 6 L8 2 L8 17 M3 17 L13 17", width: 16 },
  "2": { d: "M2 6 C4 0 14 2 12 8 C11 11 6 13 2 17 L14 17", width: 17 },
  "3": { d: "M2 4 C8 0 14 4 9 8 C15 9 14 17 6 17 C4 17 2 16 1 15", width: 17 },
  "4": { d: "M10 17 L10 2 L1 12 L15 12", width: 17 },
  "5": { d: "M13 2 L4 2 L3 8 C12 5 15 12 11 16 C8 19 3 17 1 15", width: 17 },
  "6": { d: "M12 3 C4 2 1 8 2 13 C3 19 12 18 13 12 C14 7 7 6 2 10", width: 17 },
  "7": { d: "M1 3 L14 3 L6 17", width: 17 },
  "8": { d: "M7 9 C0 7 3 1 8 2 C14 3 13 8 7 9 C0 11 2 18 8 17 C15 16 14 10 7 9", width: 17 },
  "9": { d: "M12 9 C12 3 4 1 2 7 C0 13 9 15 12 9 L11 12 C10 16 7 18 3 18", width: 17 },
};

function normalizeLetter(letter: string) {
  return letter
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function SignatureWriting({
  name,
  delay = 0,
  speed = 1,
  paused = false,
  skipped = false,
  compact = false,
  color,
}: SignatureWritingProps) {
  const letters = Array.from(name).slice(0, compact ? 240 : 32);
  let x = 0;
  let line = 0;
  let maxX = 0;
  const maxWidth = compact ? 440 : Number.POSITIVE_INFINITY;
  const positioned = letters.map((letter, index) => {
    if (letter === "\n") {
      maxX = Math.max(maxX, x);
      x = 0;
      line += 1;
      return null;
    }
    if (letter === " " && x === 0) return null;
    if (letter === " ") {
      x += 9;
      maxX = Math.max(maxX, x);
      return null;
    }
    const glyph = glyphs[normalizeLetter(letter)];
    const width = glyph?.width ?? 14;
    if (compact && x > 0 && x + width > maxWidth) {
      maxX = Math.max(maxX, x);
      x = 0;
      line += 1;
    }
    const currentX = x;
    const currentLine = line;
    x += width;
    maxX = Math.max(maxX, x);
    return glyph
      ? { glyph, x: currentX, y: currentLine * 32, index }
      : { letter, x: currentX, y: currentLine * 32, index };
  });
  const viewBoxWidth = compact ? maxWidth : Math.max(maxX + 2, 20);
  const viewBoxHeight = compact ? (line + 1) * 32 : 28;

  return (
    <svg
      className={`inv-signature-writing${compact ? " inv-signature-writing-compact" : ""}`}
      viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
      role="img"
      aria-label={name}
    >
      {positioned.map((item) =>
        item && "glyph" in item ? (
          <path
            key={`${item.index}-${item.x}`}
            d={item.glyph.d}
            transform={`translate(${item.x}, ${item.y})`}
            pathLength={1}
            className={`inv-signature-stroke${skipped ? " is-complete" : ""}`}
            style={{
              animationDelay: `${delay + item.index * 0.13 / speed}s`,
              animationDuration: `${0.33 / speed}s`,
              animationPlayState: paused ? "paused" : "running",
              stroke: color,
            }}
          />
        ) : item && "letter" in item ? (
          <text
            key={`${item.index}-${item.x}`}
            x={item.x}
            y={item.y + 17}
            className="inv-signature-fallback"
          >
            {item.letter}
          </text>
        ) : null,
      )}
    </svg>
  );
}
