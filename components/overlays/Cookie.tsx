import type { FC, MouseEvent } from "react";

const CHIPS = [[70, 62, 12], [124, 52, 9], [146, 112, 13], [92, 106, 10], [60, 140, 11], [112, 152, 12]];
type CookieProps = {
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
};
const Cookie: FC<CookieProps> = ({ onClick }) => (
  <button
    type="button"
    data-cookie
    aria-label="Ukousnout sušenku"
    onClick={onClick}
    className="absolute -top-14.5 -right-6.5 z-2 size-33 cursor-pointer rounded-full max-mid:-top-15.5 max-mid:-right-1 max-mid:size-28"
  >
    <svg viewBox="0 0 200 200" aria-hidden="true" className="block size-full overflow-visible">
      <mask id="cookie-bites">
        <rect width="200" height="200" fill="#fff"/>
        <g data-bites fill="#000"/>
      </mask>
      <g mask="url(#cookie-bites)">
        <circle cx="100" cy="100" r="84" strokeWidth={11} className="fill-paper stroke-ink"/>
        <path d="M38 118C70 60 120 150 164 78" fill="none" strokeWidth={30} strokeLinecap="round" className="stroke-lime"/>
        <g className="fill-ink">
          {CHIPS.map(([x, y, r]) => (
            <circle key={x} cx={x} cy={y} r={r}/>
          ))}
        </g>
      </g>
    </svg>
  </button>
);
export default Cookie;