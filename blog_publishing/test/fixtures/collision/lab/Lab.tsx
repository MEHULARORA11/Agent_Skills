import { useState } from "react";
import type { Widget } from "../../model";
import s from "./Lab.module.css";

export default function Lab({ unit }: { unit: Widget }) {
  const { cases, initial } = unit.data;
  const [n, setN] = useState(initial);
  const [run, repeat] = useState(0);
  const checks = Array.from({ length: n + 1 }, (_, i) => (12 * i) / n);
  const inside = (x: number) => x >= 5 && x <= 7;
  const hits = checks.filter(inside);
  if (hits.length !== cases.find((row) => row.input === n)?.output)
    throw Error("Static example differs");
  return (
    <div className={s.lab}>
      <div data-scene className={s.track}>
        <div className={s.wall}>Wall</div>
        <div className={s.rail}>
          <div key={n + "-" + run} className={s.runner} />
          {checks.map((x) => (
            <span
              key={x}
              style={{ left: (x * 100) / 12 + "%" }}
              data-hit={inside(x)}
            >
              {inside(x) ? "✓" : "×"}
            </span>
          ))}
        </div>
        <div className={s.axis}>
          {[0, 3, 6, 9, 12].map((v) => (
            <span key={v}>{v}</span>
          ))}
        </div>
      </div>
      <label>
        Intervals <b>{n}</b>
        <input
          type="range"
          aria-label="Intervals"
          min={1}
          max={7}
          value={n}
          onChange={(e) => setN(+e.target.value)}
        />
      </label>
      <output data-evidence>
        {n} intervals · {hits.length} {hits.length === 1 ? "hit" : "hits"}
      </output>
      <div>
        {hits.length
          ? "Inside the wall at " +
            hits.map((x) => +x.toFixed(2)).join(" and ") +
            "."
          : "The dot crosses the wall between checks."}{" "}
        Checks include both ends of the path.
      </div>
      <div className={s.controls}>
        <button onClick={() => repeat((v) => v + 1)}>Replay crossing</button>
        <button onClick={() => setN(initial)}>Reset</button>
      </div>
    </div>
  );
}
