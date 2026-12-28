// Heights and grades. One step up over one tile is a grade of 1 percent.
export function relief(
  cols: number,
  rows: number,
  knolls: [number, number, number, number][],
  mountain: (col: number, row: number) => boolean,
  water: (p: number) => boolean,
) {
  // Mountains rise two steps with each tile from their edge, up to three.
  const depth = (col: number, row: number) => {
    for (let k = 0; k < 3; k++)
      for (let a = -k; a <= k; a++)
        for (let b = -k; b <= k; b++) {
          const [c, r] = [col + a, row + b]
          if (c < 0 || r < 0 || c >= cols || r >= rows) continue
          if (!mountain(c, r)) return k
        }
    return 3
  }
  return Array.from({ length: cols * rows }, (_, p) => {
    if (water(p)) return 0
    const col = p % cols
    const row = Math.floor(p / cols)
    const hill = knolls.reduce(
      (n, [c, r, height, radius]) =>
        n +
        height *
          Math.exp(-((col - c) ** 2 + (row - r) ** 2) / (radius * radius)),
      0,
    )
    return Math.round(hill + 2 * depth(col, row))
  })
}
// From this grade on, the player is warned while planning a line.
export const steepGrade = 1.5
// How many times longer a climb takes than level track, for a train of ordinary
// strength: half as long again at 2 percent, as in the original. Going down costs
// nothing.
export const slowest = 3
export const climb = (grade: number) =>
  Math.min(slowest, 1 + (Math.max(0, grade) * Math.max(0, grade)) / 8)
// What a turn adds to that, in steps of 45 degrees. Tight curves slow trains (M 50):
// a right angle takes such a train twice as long as level track (R,
// backend_low.ml). R slows gentle bends too, by half as much. Ours cost nothing.
export const curve = (turn: number) => (turn < 2 ? 0 : turn / 2)
