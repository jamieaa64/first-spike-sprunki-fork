// The land is painted once per square. The brass marker or station goes on
// afterwards, above the track, and can move independently of the buildings.
import type { Rect } from './terrain-art'
const ink = '#352e32'
const cream = '#ffe8ab'

export function drawVillage(rect: Rect, rand: (n: number) => number) {
  const cottage = (x: number, y: number, roof: string) => {
    rect(x + 2, y + 14, 16, 3, '#758348')
    rect(x + 1, y + 6, 15, 10, ink)
    rect(x + 2, y + 8, 10, 7, cream)
    rect(x + 12, y + 8, 3, 7, '#b47b48')
    rect(x + 4, y + 10, 3, 5, '#713e2c')
    rect(x + 8, y + 9, 3, 3, '#395265')
    rect(x + 8, y + 9, 2, 1, '#a4dfdb')
    rect(x + 11, y, 3, 5, ink)
    rect(x + 11, y + 1, 2, 3, '#ad6439')
    for (let i = 0; i < 3; i++) {
      rect(x + 4 - 2 * i, y + 1 + 2 * i, 9 + i * 4, 3, ink)
      rect(x + 5 - 2 * i, y + 2 + 2 * i, 7 + i * 4, 2, roof)
    }
    rect(x + 5, y + 2, 7, 1, '#ffb45d')
    rect(x + 3, y + 4, 6, 1, '#ed8044')
    rect(x + 1, y + 7, 15, 1, '#753529')
  }
  // Two cottages face a lane. Alternate which side has the orchard.
  const flip = rand(2)
  const tree = flip ? 7 : 30
  rect(tree, 11, 3, 6, '#74432b')
  rect(tree - 4, 6, 11, 7, '#285441')
  rect(tree - 2, 3, 7, 11, '#40753d')
  rect(tree - 3, 5, 5, 4, '#88b044')
  rect(tree, 4, 3, 2, '#afc452')
  const back = flip ? 21 : 2
  const front = flip ? 2 : 21
  rect(back + 4, 17, 4, 9, '#e5c77d')
  rect(7, 23, 22, 3, '#e5c77d')
  rect(front + 4, 34, 4, 6, '#e5c77d')
  rect(back, 32, 16, 2, '#795737')
  rect(back, 31, 16, 1, cream)
  for (let i = 0; i < 4; i++) {
    rect(back + 5 * i, 29, 2, 7, '#795737')
    rect(back + 5 * i, 29, 1, 5, cream)
  }
  cottage(back, 1 + rand(3), '#b23f26')
  cottage(front, 19 + rand(3), rand(2) ? '#ac4127' : '#c75724')
}

export function drawCity(rect: Rect, rand: (n: number) => number) {
  rect(0, 0, 40, 40, '#d9c79f')
  rect(0, 19, 40, 3, '#817366')
  rect(19, 0, 3, 40, '#817366')
  rect(0, 22, 40, 1, cream)
  rect(22, 0, 1, 40, cream)
  // A pair of row houses per corner, one taller than its neighbor.
  const walls = ['#a4442b', '#445972', '#b96835', '#814338']
  for (const bottom of [18, 39]) {
    for (const left of [1, 23]) {
      const tall = rand(2)
      const color = rand(walls.length)
      for (let i = 0; i < 2; i++) {
        const x = left + 8 * i
        const floors = i === tall ? 3 : 1 + rand(2)
        const y = bottom - 4 * floors - 3
        rect(x + 1, y, 8, bottom - y + 1, ink)
        rect(x, y, 7, bottom - y, walls[(color + i) % walls.length])
        rect(x, y, 1, bottom - y, '#da9561')
        rect(x, y - 2, 8, 3, ink)
        rect(x + 1, y - 2, 6, 1, '#838899')
        rect(x, y + 1, 7, 1, '#f4bc76')
        for (let j = 0; j < floors; j++) {
          rect(x + 1, y + 3 + j * 4, 2, 2, cream)
          rect(x + 4, y + 3 + j * 4, 2, 2, j === 1 ? '#ffbf54' : cream)
        }
        rect(x + 4, bottom - 3, 2, 3, ink)
      }
    }
  }
}

export function drawTownMarker(rect: Rect, x: number, y: number) {
  rect(x - 7, y - 7, 14, 14, '#243c34')
  rect(x - 5, y - 5, 10, 10, '#fff4ad')
  rect(x - 3, y - 3, 8, 8, '#a96422')
  rect(x - 3, y - 3, 6, 6, '#ffc542')
}

export function drawStation(rect: Rect, x: number, y: number, roof: string) {
  rect(x - 11, y - 5, 22, 15, ink)
  rect(x - 10, y - 2, 20, 10, cream)
  rect(x - 12, y + 9, 24, 2, '#704931')
  for (const dx of [-8, 4]) {
    rect(x + dx, y, 4, 5, '#375267')
    rect(x + dx, y, 3, 2, '#9dd7d6')
  }
  rect(x - 2, y + 1, 4, 7, '#693b26')
  rect(x - 12, y - 8, 24, 6, ink)
  rect(x - 10, y - 10, 20, 3, ink)
  rect(x - 11, y - 7, 22, 4, roof)
  rect(x - 9, y - 9, 18, 3, roof)
  rect(x - 9, y - 9, 18, 1, '#ffffff66')
  rect(x - 4, y - 12, 8, 11, ink)
  rect(x - 3, y - 11, 6, 3, roof)
  rect(x - 2, y - 8, 4, 6, cream)
  rect(x - 3, y - 7, 6, 4, cream)
  rect(x - 1, y - 7, 1, 3, ink)
  rect(x, y - 5, 2, 1, ink)
}
