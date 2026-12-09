/** Règle en mm : petite graduation tous les 5 mm, grande + chiffre tous les 20 mm. */
export function Ruler(props: { lengthMm: number; axis: "x" | "y" }) {
  const { lengthMm, axis } = props;
  const x = axis === "x";
  const ticks = Array.from(
    { length: Math.floor(lengthMm / 5) + 1 },
    (_, i) => i * 5,
  );
  const at = (mm: number) => `${(mm / lengthMm) * 100}%`;
  return (
    <svg
      aria-hidden
      className="text-muted-foreground block shrink-0 overflow-visible"
      style={
        x
          ? { width: `${lengthMm}mm`, height: 16 }
          : { width: 16, height: `${lengthMm}mm` }
      }
    >
      {ticks.map((mm) => {
        const major = mm % 20 === 0;
        const from = major ? 8 : 12;
        const p = at(mm);
        return (
          <g key={mm}>
            <line
              {...(x
                ? { x1: p, x2: p, y1: from, y2: 16 }
                : { y1: p, y2: p, x1: from, x2: 16 })}
              stroke="var(--border)"
              strokeWidth={1}
            />
            {major && mm > 0 && (
              <text
                {...(x ? { x: p, y: 7, dx: 2 } : { x: 1, y: p, dy: 9 })}
                className="fill-current text-[9px] tabular-nums"
              >
                {mm}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
