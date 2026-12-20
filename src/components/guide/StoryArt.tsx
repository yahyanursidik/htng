import type { ComponentChildren } from "preact";
import { ink, gold, blue, pale, box, path, text, centered, seq } from "./MethodArt";

export const white = "#fff",
  peach = "#ffab78",
  red = "#fa7769",
  mint = "#88dfb4",
  green = "#51bc70",
  cream = "#fff5d9",
  dark = "#38475b";
export const mid = (i: number, n: number, dx: number, x = 144) => centered(i, n, dx, x);
export const at = (x: number, y: number, child: ComponentChildren, scale = 1) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>{child}</g>
);
export function flag(x: number, y: number, label: string | number, w = 38, bg = white, size = 18) {
  return at(
    x,
    y,
    <>
      {box(-w / 2, -13, w, 26, bg, 8)}
      {text(label, 0, 6, size)}
    </>,
  );
}
export function sky(outside: boolean) {
  return (
    <>
      <rect width="288" height="144" fill={outside ? "#c9efff" : "#ffedc6"} />
      {outside ? (
        <>
          <circle cx="39" cy="24" r="15" fill="#ffe078" />
          <path d="M72 27q-9 0-8-7t12-5q3-16 19-10 6 2 7 10 10-3 11 5t-10 7z" fill="#fff" />
          <path d="M0 89Q60 48 128 92T288 77V144H0" fill="#97d8ac" />
          <path d="M0 116Q119 78 288 106V144H0" fill="#cbef99" />
        </>
      ) : (
        <>
          <path d="M0 0H288V19H0" fill="#fff7dd" />
          {seq(12).map((i) => (
            <path key={i} d={`M${i * 24} 0h24v13a12 10 0 0 1-24 0Z`} fill={i % 2 ? "#fffbee" : "#ffa884"} />
          ))}
          <path d="M0 113H288V144H0" fill="#f7c382" />
          {path("M0 113H288", "#af6d39", 2)}
        </>
      )}
    </>
  );
}

// An original presenter. Outside the counting area in every scene.
export function child(x: number, y: number, i: number, size = 1) {
  const skin = ["#ffca94", "#c98254", "#f2aa78", "#93573c"][i % 4]!;
  const hair = i % 2 ? "#473233" : "#22374a";
  const top = [blue, gold, mint, "#ff9982"][i % 4]!;
  return at(
    x,
    y,
    <g stroke={ink} stroke-width={2.2} stroke-linecap="round" stroke-linejoin="round">
      {i % 2 === 1 && (
        <>
          <circle cx="-26" cy="-16" r="12" fill={hair} />
          <circle cx="26" cy="-16" r="12" fill={hair} />
        </>
      )}
      <path d="M-27 60v-13q2-21 26-21h7q22 0 27 25v9z" fill={top} />
      <path d="M-11 26q10 22 22 0" fill={white} />
      <circle cx="-27" cy="5" r="6" fill={skin} />
      <circle cx="27" cy="5" r="6" fill={skin} />
      <path d="M-27 1Q-26-28 0-28T27 2Q27 29 0 29T-27 1Z" fill={skin} />
      <path d="M-27 4Q-36-29-5-32 27-38 29-2L20-7 16-16Q9-5-9-5L-3-12Q-18-8-21-2Z" fill={hair} />
      <g stroke="none">
        <ellipse cx="-10" cy="5" rx="2.5" ry="3.6" fill="#102535" />
        <ellipse cx="12" cy="5" rx="2.5" ry="3.6" fill="#102535" />
        <ellipse cx="-18" cy="12" rx="4.5" ry="2.3" fill="#ff8f86" />
        <ellipse cx="19" cy="12" rx="4.5" ry="2.3" fill="#ff8f86" />
      </g>
      <path d="M-5 14q7 10 14 0Z" fill={white} />
      <path d="M19 40q11-2 18-14l-3-7q-1-7 4-3l3 3 2-12q3-7 6 0v10q10 1 6 13L36 54q-10 8-17-1" fill={skin} />
      <path d="M12 32q7-4 12-2l10 12-13 13-9-7" fill={top} />
    </g>,
    size,
  );
}
export function narrator(content: ComponentChildren, seed: number, outside = false) {
  return (
    <>
      {sky(outside)}
      {child(45, 85, seed, 1.06)}
      <path
        d="M119 14H259Q278 14 278 34V110Q278 130 259 130H119Q100 130 100 110V77L81 69 100 54V34Q100 14 119 14Z"
        fill={white}
        stroke={ink}
        stroke-width="2.4"
        stroke-linejoin="round"
      />
      {at(189, 72, content)}
    </>
  );
}
export const icons = {
  chocolate: (
    <>
      {box(-16, -16, 32, 32, "#ab633d", 4)}
      {path("M-10 10l20-20", "#ffe0a3", 4)}
    </>
  ),
  sticker: <>{box(-16, -16, 32, 32, mint, 4)}</>,
  duck: (
    <>
      <path d="M-17 0Q-12 4 1 1Q-7-17 6-17Q15-18 14-5L17 2Q18 16-1 15T-17 0Z" fill={gold} />
      <path d="M13-8 21-4 13-1Z" fill="#ff883f" />
      <circle cx="8" cy="-10" r="1.6" fill={ink} />
      <path d="M-10 5Q-1 0 5 6Q-1 15-10 5" fill="#ffe8a0" />
    </>
  ),
  frog: (
    <>
      <ellipse cx="0" cy="6" rx="17" ry="10" fill="#68d483" />
      <circle cx="-8" cy="-3" r="7" fill={mint} />
      <circle cx="8" cy="-3" r="7" fill={mint} />
      <path d="M-8-4v2M8-4v2M-5 6q5 5 10 0" fill="none" stroke-width="3" />
    </>
  ),
  fish: (
    <>
      <path d="M6 0L18-11Q15-1 18 11Z" fill={red} />
      <path d="M-13-6L0-14 7-6" fill={red} />
      <ellipse cx="-3" rx="14" ry="10" fill="#ffac4c" />
      <path d="M-2-8q5 8 0 16" fill="none" stroke={white} stroke-width="4" />
      <circle cx="-10" cy="-1" r="1.7" fill={ink} />
    </>
  ),
  bird: (
    <>
      <path d="M-18 7l5-9Q-13-16 0-15Q11-14 11-1L21-5Q20 13 3 14T-18 7" fill={blue} />
      <path d="M-13-6l-9 4 9 4z" fill={gold} />
      <circle cx="-6" cy="-7" r="1.7" />
      <path d="M-4 3Q5-6 13 4Q8 14-4 3" fill="#5189db" />
    </>
  ),
  spoon: (
    <>
      <path d="M-2-3C-13-9-5-20 0-20S13-10 2-3L4 14Q3 20-4 15Z" fill="#bfe3ee" />
      {path("M-3-12l1-3", white, 1.8)}
    </>
  ),
  ice: (
    <>
      <circle cy="-6" r="12" fill="#ff98a0" />
      <ellipse cy="-8" cx="-5" rx="4" ry="2" fill="white" stroke="none" />
      <path d="M-17-3h34Q16 13 0 13T-17-3Z" fill={blue} />
      <path d="M-7 16H7" />
    </>
  ),
  pencil: (
    <>
      <path d="M-5 12V-10L0-19 5-10V13Z" fill={gold} />
      <path d="M-5-10H5L0-19Z" fill={cream} />
      <path d="M-5 11H5V17H-5Z" fill={red} />
      <path d="M0-18v3M0-8V9" />
    </>
  ),
  book: (
    <>
      <path d="M-14-14L10-18 14-12V14L-10 18-14 13Z" fill={blue} />
      <path d="M-14-14L-10-9 14-12 M-10-9V17" fill="none" />
      <path d="M-5-2L9-4" stroke={white} stroke-width="4" />
    </>
  ),
  bread: (
    <>
      <path d="M-15-2C-19-20 19-20 15-2L13 12Q0 16-13 12Z" fill="#f4a04b" />
      <path d="M-9-3Q-8-10-5-10M-1-3Q0-10 3-10M7-3Q8-8 10-8" fill="none" stroke={cream} stroke-width="3" />
    </>
  ),
  orange: (
    <>
      <circle cy="2" r="15" fill="#ffae3d" />
      <path d="M0-12Q-3-22 12-17Q11-10 0-12Z" fill={green} />
      {path("M-9 0Q-9-5-5-6", white, 3)}
    </>
  ),
  apple: (
    <>
      <path d="M0-9C-21-17-18 15-6 16Q0 14 6 16C18 14 21-18 0-9Z" fill={red} />
      <path d="M0-9V-17Q-14-18-10-13Z" fill={mint} />
      {path("M-9 1Q-9-3-6-4", white, 2.4)}
    </>
  ),
  berry: (
    <>
      <path d="M0 17Q-31-13-1-12Q30-13 0 17Z" fill="#fb5762" />
      <path d="M-12-15L-4-14 0-19 5-14 12-16 7-7 0-11-6-6Z" fill={mint} />
      <path d="M-6-1h1M3-4h1M0 6h1" stroke={white} stroke-width="3" />
    </>
  ),
  juice: (
    <>
      <path d="M-12-9H12L9 16H-9Z" fill="#ffd267" />
      <path d="M-13-10H13M3-10L6-18H13" fill="none" />
      <path d="M-8-3H7" stroke={white} stroke-width="3" />
    </>
  ),
  button: (
    <>
      <circle r="16" fill={gold} />
      <circle r="10.5" fill="#ff9b5f" />
      <path d="M-4-2v4M4-2v4" stroke-width="4" />
    </>
  ),
  marble: (
    <>
      <circle r="16" fill="#72cdf4" />
      <path d="M-11 10Q0-13 14-7Q12 10-11 10" fill="#3381d1" stroke-width="1" />
      <circle cx="-6" cy="-7" r="4" fill={white} stroke="none" />
    </>
  ),
  carrot: (
    <>
      <path d="M-4-7L-11-17-3-14 0-20 3-14 11-17 4-7Z" fill={green} />
      <path d="M-10-6Q0-14 10-6Q8 7 0 18Q-10 2-10-6Z" fill="#ff9445" />
      <path d="M-7 0h6M6 5H2" />
    </>
  ),
  bag: (
    <>
      <path d="M-5-9v-6a5 4 0 0 1 10 0v6" fill="none" />
      <path d="M-15 12V-3Q-15-13-2-13H2Q15-13 15-3V12Q15 17 10 17H-10Q-15 17-15 12" fill="#ff856e" />
      {box(-10, 2, 20, 11, gold, 3)}
      {path("M-8 6H8 M5 6v3")}
      {box(-4, -8, 8, 5, white, 1)}
    </>
  ),
  ribbon: (
    <>
      <path d="M-5-8L-11 16 0 11 8 17 14-8Z" fill="#ff936e" />
      <ellipse cx="4" cy="-6" rx="11" ry="9" fill={red} />
      <circle r="9" cx="-2" cy="-6" fill={gold} />
      <circle r="3" cx="-2" cy="-6" fill={white} />
    </>
  ),
  clock: (
    <>
      <circle r="17" fill={cream} />
      <path d="M0-11V0L8 4" fill="none" stroke-width="3" />
      <circle r="2" />
      <path d="M-6-18H6" />
    </>
  ),
  cycle: (
    <>
      <circle cx="-12" cy="7" r="8" fill="#fff" />
      <circle cx="12" cy="7" r="8" fill="#fff" />
      <path d="M-12 7 4 7 9-5-5-4ZM4 7 -8-10H-11M12 7L7-12H13" fill="none" />
    </>
  ),
  block: (
    <>
      <path d="M-17-8 0-17 17-8 0 1Z" fill={gold} />
      <path d="M-17-8 0 1V18L-17 9Z" fill={blue} />
      <path d="M0 1 17-8V9L0 18Z" fill="#89dba5" />
    </>
  ),
  cold: (
    <>
      <path d="M-4 4V-14a4 4 0 0 1 8 0V4a8 8 0 1 1-8 0" fill={white} />
      <circle cy="11" r="4.5" fill="#1774bd" stroke="none" />
      <path d="M0 10V-6" stroke="#1774bd" stroke-width="4" />
      <path d="M8-10h6M8-5h3M8 0h6" />
    </>
  ),
  milk: (
    <>
      <path d="M-15-14H8V12Q8 17-10 14V-6Z" fill={pale} />
      <path d="M8-11H16V5H8" fill="none" />
      <path d="M-8-6H6V11H-8Z" stroke="none" fill={white} />
      <path d="M-9-3h6M-9 2h4M-9 7h6" />
    </>
  ),
};
export type Thing = keyof typeof icons;
export function item(kind: Thing, x: number, y: number, d = 36) {
  return (
    <g
      data-thing={kind}
      transform={`translate(${x} ${y}) scale(${d / 40})`}
      stroke={ink}
      stroke-width={2.2}
      stroke-linejoin="round"
      stroke-linecap="round"
      fill={ink}
    >
      {icons[kind]}
    </g>
  );
}
export function batch(kind: Thing, n: number, cols: number, size: number, x = 0, y = 0) {
  const rows = Math.ceil(n / cols);
  return seq(n).map((i) => (
    <g key={i}>
      {item(
        kind,
        mid(i % cols, Math.min(cols, n - Math.floor(i / cols) * cols), size, x),
        mid(Math.floor(i / cols), rows, size, y),
        size * 0.94,
      )}
    </g>
  ));
}
