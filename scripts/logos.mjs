// Draws the logos in public/ from the same letters as the opening screens:
//   node scripts/logos.mjs
// The icon, public/icon.svg, is drawn by hand.
import { writeFileSync } from 'node:fs'
import { painter, screen, wordWidth } from '../src/screens/intro.ts'

// A canvas that writes its rectangles down as SVG. It turns nothing.
function sheet() {
  const parts = []
  return {
    parts,
    fillStyle: '',
    globalAlpha: 1,
    fillRect(x, y, w, h) {
      if (w > 0 && h > 0)
        parts.push(`<path fill="${this.fillStyle}" d="M${x} ${y}h${w}v${h}h${-w}z"/>`)
    },
  }
}
function save(name, title, box, draw) {
  const ctx = sheet()
  draw(painter(ctx))
  const [x, y, w, h] = box
  writeFileSync(
    new URL(`../public/${name}.svg`, import.meta.url),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" shape-rendering="crispEdges"><title>${title}</title>${ctx.parts.join('')}</svg>\n`,
  )
}
const wide = wordWidth('FIRST', 5) + 3
const left = (screen.width - wordWidth('FIRST', 5)) / 2
save('logo', 'First Spike', [Math.floor(left) - 2, 12, wide + 5, 84], (p) => p.lettering(9))
save('studio', 'Slow Freight Software', [58, 48, 204, 96], (p) => p.badge(2))
