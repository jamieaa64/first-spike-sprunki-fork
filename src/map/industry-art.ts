import { goods, type Industry } from '../rules/market.ts'

// Twelve pixels on a side. The paint marked # matches the freight in Loads.
const barn = `
............
....kkk..kk.
...krrrkkwwk
..krwrrrksnk
.krwwwwrrksk
krwwkkwwrrkk
kk##ww###ksk
.k#######ksk
.kwkwwwk#ksk
.k#knknk#ksk
.k#kknkk#ksk
.kkkkkkkkkkk`

const timber = `
..g......g..
.glg....glg.
.glg...ggggg
glggg...glg.
.glg...glggg
glggg...gng.
..n..kkkkkk.
....kwyn###k
.kkkkynkkkkk
kwyn##kwyn#k
kyn###kyn##k
.kkkkkkkkkk.`

const mine = `
...kkkk.....
..kryrrk....
.kkkkkkkk...
..kn..nk....
..knyynk....
..kynnkk....
.kknnyknk...
.knkyyknkkk.
kkkkkkkk###k
k#kwwwwk##nk
k#knkknk#nnk
kkkkkkkkkkkk`

const derrick = `
.....kk.....
....kyyk....
.....kk.....
....knnk....
....knyk....
...kyyyyk...
....kynk....
...kn..kk...
...kynkwkkk.
..knnykwwwwk
..kyynk####k
.kkkkkkkkkkk`

const port = `
............
......kyy...
......kr....
......k.....
....kwkww...
...kwwkwww..
..kwwwkwwwk.
.kwwwwkssss.
kkkkkkkkkkkk
.k########k.
bbkkkkkkkkbb
wbbbwbbbbwwb`

const fort = `
.....krrr...
.....kr.....
.....k......
kk.k.k..k.kk
kskskkkksssk
kwwksssskwsk
kswkwwwwkssk
kwwkskkskssk
kswkkkkkkwsk
kwwk#kk#kssk
kssk#kk#kssk
kkkkkkkkkkkk`

const works = `
........kkk.
........krk.
........kwk.
........krk.
...kk..kkrk.
..kwk.kskrk.
.kwwkksskkk.
kkkkkkkkkkkk
k#########nk
kyy#yy#yy#nk
k#########nk
kkkkkkkkkkkk`

function drawing({ id, land, input, turns, city }: Industry) {
  if (land === 'coast' || land === 'river') return port
  if (id === 'camp') return timber
  if (id === 'well') return derrick
  if (id === 'fort') return fort
  if (id === 'saltworks' || id.endsWith('mine') || id.endsWith('pit')) return mine
  return input || turns || city ? works : barn
}

export const industryColor = ({ output }: Industry) =>
  output ? goods[output].color : '#8d9695'

const sprites = new Map<Industry, HTMLCanvasElement>()

export function industryArt(site: Industry) {
  const saved = sprites.get(site)
  if (saved) return saved
  const image = document.createElement('canvas')
  image.width = image.height = 24
  const ctx = image.getContext('2d')!
  const paint: Record<string, string> = {
    '#': industryColor(site), k: '#292731', w: '#ffefc6', s: '#a5a0a1',
    n: '#855036', y: '#ffbe55', r: '#c14b32', b: '#3884a2', g: '#285943', l: '#81aa44',
  }
  drawing(site).trim().split('\n').forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === '.') continue
      ctx.fillStyle = paint[row[x]]
      ctx.fillRect(2 * x, 2 * y, 2, 2)
    }
  })
  sprites.set(site, image)
  return image
}

// The game clock stops with the railway. Stagger the puffs along the line.
export function drawIndustry(
  ctx: CanvasRenderingContext2D,
  site: Industry,
  x: number,
  y: number,
  time: number | null,
) {
  ctx.drawImage(industryArt(site), x - 12, y - 12)
  if (time === null || drawing(site) !== works) return
  for (let i = 0; i < 3; i++) {
    const age = (Math.floor(time * 6) + i * 4) % 12
    const a = x + 6 - age
    const b = y - 13 - Math.round(age / 2)
    const w = 2 + Math.floor(age / 3)
    ctx.fillStyle = '#66566477'
    ctx.fillRect(a, b, w, 2)
    ctx.fillStyle = age < 6 ? '#fff2ccc9' : '#fff2cc80'
    ctx.fillRect(a - 1, b - 1, w, 2)
  }
}
