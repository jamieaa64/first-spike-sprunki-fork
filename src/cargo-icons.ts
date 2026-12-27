// A small drawing of each cargo, ten squares a side, in the map's pixel style.
// # is the cargo's color, k dark, w cream, n brown, g green, . nothing.
import { goods, type Cargo } from './market.ts'

export type Picture = Cargo | 'all'

const art: Record<Picture, string> = {
  // Two logs below and one on top, seen from the end.
  Timber:
    '.......... ...nnnn... ..n#ww#n.. ..n#ww#n.. ...nnnn... .nnnnnnnn. n#ww#n#ww# n#ww#n#ww# .nnnn.nnnn ..........',
  // Stacked planks.
  Lumber:
    '.......... .########. .nnnnnnnn. .......... ########## nnnnnnnnnn .......... .########. .nnnnnnnn. ..........',
  // An ear of wheat.
  Grain:
    '....##.... ..#.##.#.. ..##..##.. ...#nn#... .##.nn.##. ..##nn##.. ....nn.... ....nn.... ....nn.... ....nn....',
  // A chair.
  Furniture:
    '.##....... .##....... .##....... .##....... .#######.. .########. .##...###. .##....##. .##....##. .##....##.',
  // A heap.
  Coal: '.......... .......... ....##.... ...#w##... ..####.##. .#w####w## .#####.### ##.####### ########## ..........',
  // A girder.
  Steel:
    '.......... ########## ########## ....##.... ....##.... ....##.... ....##.... ########## ########## ..........',
  // A tied parcel.
  Merchandise:
    '...w..w... ....ww.... ####ww#### ####ww#### wwwwwwwwww wwwwwwwwww ####ww#### ####ww#### ####ww#### ..........',
  // A head with horns.
  Livestock:
    'w........w ww......ww .wwnnnnww. ...####... ..#k##k#.. ..######.. ...####... ..wwwwww.. ..wkwwkw.. ...wwww...',
  // A tin.
  Food: '.......... ..wwwwww.. .wkkkkkkw. ..wwwwww.. .########. .##wwww##. .##wwww##. .########. .wwwwwwww. ..wwwwww..',
  // A boll on its stalk.
  Cotton:
    '...www.... ..wwwww... .wwwwwwww. wwwww#wwww wwww#wwwww .ww#wwwww. ..gwwwwg.. ...ggngg.. ....nn.... ....n.....',
  // A shirt.
  Textiles:
    '.......... .###..###. ##########  ########## ##.####.## ...####... ...####... ...####... ...####... ..........',
  // A written sheet.
  Paper:
    '.wwwwww... .wwwwwww#. .wkkkw.##. .wwwwwwww. .wkkkkkkw. .wwwwwwww. .wkkkkkkw. .wwwwwwww. .wkkkkwww. .wwwwwwww.',
  // A motorcar.
  Automobiles:
    '.......... .......... ...#####.. ..#ww#ww#. ..#ww#ww#. ########## ########## #kk####kk# .kk....kk. ..........',
  // A cart of ore.
  Ore: '.......... ...##.##.. .###w####. .#w#####w. kkkkkkkkkk .kwwwwwwk. .kkkkkkkk. ..kkkkkk.. ..ww..ww.. ..ww..ww..',
  // Stacked ingots.
  Metal:
    '.......... .......... ...wwww... ..######.. ..######.. .......... wwww..wwww #####..### ########## ..........',
  // An apple.
  Fruit:
    '.....n.... ....ngg... ..##n###.. .#w######. #ww####### #w######## ########## .########. .########. ..###.##..',
  // A drum.
  Oil: '..kkkkkk.. .k######k. .kkkkkkkk. .########. .wwwwwwww. .########. .########. .wwwwwwww. .########. ..######..',
  // A can with a spout.
  Fuel: '.kk....... .kk.###... ..#####... .########. .#w####w#. .##w##w##. .###ww###. .##w##w##. .#w####w#. .########.',
  // A letter.
  Mail: '.......... .......... ########## #w######w# ##w####w## ###w##w### ####ww#### ########## ########## ..........',
  // A sheep.
  Wool: '.......... ..ww.ww... .wwwwwwwkk wwwwwwwwkk wwwwwwwwkk wwwwwwwww. .wwwwwww.. ..k....k.. ..k....k.. ..........',
  // A bunch.
  Grapes:
    '.....ngg.. ....n..... .##.##.##. .w#.w#.w#. ..##.##... ..w#.w#... ...##.##.. ...w#.w#.. ....##.... ....w#....',
  // A glass.
  Wine: '.wwwwwwww. .w######w. .########. .########. ..######.. ...####... ....ww.... ....ww.... ....ww.... ..wwwwww..',
  // A tied sack of crystals.
  Nitrates:
    '...n..n... ....nn.... ...####... ..######.. .###w####. .##wkw###. ####w##w## #######wkw ########w# .########.',
  // A shoot in a mound.
  Fertilizer:
    '.......... .gg....gg. .ggg..ggg. ..gggggg.. ....gg.... ....gg.... ...####... ..##k###.. .###..##k. ##########',
  // A field gun.
  Armaments:
    '.......... ........## ......#### ....####.. ..####.... .#####.... ..kkk..... .k.k.k.... .kkkkk.nnn .k.k.k....',
  // A cone on the vine.
  Hops: '....n..... ....n.gg.. ...##.g... ..#w##.... .######... .#w##w#... ..####.... .#w##w#... ..####.... ...##.....',
  // A mug with a head.
  Beer: '.www.ww... wwwwwwww.. wwwwwwww.. .######kk. .#w#w##.k. .#w#w##.k. .#w#w##.k. .#w#w##kk. .######... .kkkkkk...',
  // A flask.
  Chemicals:
    '...kkkk... ....ww.... ....ww.... ....ww.... ...wwww... ..ww##ww.. .w######w. w########w w########w .wwwwwwww.',
  // A bowl.
  Rice: '.......... .......... ...www.... ..wwwwww.. .wwwwwwww. kkkkkkkkkk .kkkkkkkk. ..kkkkkk.. ...kkkk... ..kkkkkk..',
  // A flask and a cup.
  Sake: '..ww...... ..ww...... ..##...... .####..... .####..... ######.... #wwww#.www ######.### ######.### .####...#.',
  // Two cocoons.
  Cocoons:
    '.......... ..###..... .#####.... .#####.... ..###.nnn. ....n###.. ....#####. ....#####. .....###.. ..........',
  // A spool.
  Silk: '.nnnnnnnn. .nnnnnnnn. ..######.. ..wwwwww.. ..######.. ..######.. ..wwwwww.. ..######.. .nnnnnnnn. .nnnnnnnn.',
  // A steaming cup.
  Tea: '...w..w... ..w..w.... ...w..w... .......... wwwwwwww.. w######www w######w.w .w####www. ..wwww.... wwwwwwww..',
  // A fish.
  Fish: '.......... .......... ...####... #.######.. ##.####k#. ########## ##.######. #..#####.. ....##.... ..........',
  // Canes with their joints.
  Cane: 'g..g..g... .g.g.g..g. ..##..##g. ..##..##.. ..kk..##.. ..##..kk.. ..##..##.. ..kk..##.. ..##..kk.. ..##..##..',
  // Two lumps and one on top.
  Sugar:
    '.......... ...####... ...#ww#... ...#ww#... ...####... #####.#### #wwk#.#wwk #wwk#.#wwk #kkk#.#kkk ##########',
  // A cut stone.
  Diamonds:
    '.......... ..######.. .#ww##ww#. #ww####ww# ########## .#w####w#. ..#w##w#.. ...#ww#... ....##.... ..........',
  // A bean.
  Coffee:
    '.......... ...####... ..####k##. .###kk###. .##kk####. .###kk###. .####kk##. .###kk###. ..#k####.. ...####...',
  // A gourd with its straw.
  Yerba:
    '.......ww. ......ww.. .....ww... .kkkkwkkk. ..######.. .########. .##w#####. .##w#####. ..######.. ...####...',
  // A strapped bale.
  Jute: '.......... .#k####k#. ##k####k## ##k####k## ##k####k## ##k####k## ##k####k## ##k####k## .#k####k#. ..........',
  // A star, for a place that buys everything.
  all: '....##.... ....##.... ...####... ########## .########. ..######.. ..######.. .###..###. .##....##. ..........',
}

export const rowsOf = (picture: Picture) => art[picture].trim().split(/\s+/)

const colors = { k: '#28382d', w: '#fffaf0', n: '#6d4d33', g: '#4d7d3e' }
// Squares across a plain drawing, with its outline, and across a framed one.
export const plain = 12
export const framed = 16
const grain = 4
const kept = new Map<string, HTMLCanvasElement>()

// What is made is drawn by itself with a dark edge, and what is bought in a
// square frame, so shape and not color tells them apart.
export function icon(picture: Picture, frame: boolean) {
  const id = picture + frame
  let sheet = kept.get(id)
  if (sheet) return sheet
  const across = frame ? framed : plain
  sheet = document.createElement('canvas')
  sheet.width = sheet.height = across * grain
  const ctx = sheet.getContext('2d')!
  const square = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color
    ctx.fillRect(x * grain, y * grain, w * grain, h * grain)
  }
  const main = picture === 'all' ? '#c8860d' : goods[picture].color
  if (frame) {
    square(0, 0, framed, framed, colors.k)
    square(2, 2, framed - 4, framed - 4, colors.w)
  }
  const pixels = rowsOf(picture).flatMap((row, j) =>
    [...row].flatMap((mark, i) => (mark === '.' ? [] : [{ i, j, mark }])),
  )
  const from = (across - 10) / 2
  // The edge first, one square out on every side.
  for (const { i, j } of pixels)
    square(from + i - 1, from + j - 1, 3, 3, colors.k)
  for (const { i, j, mark } of pixels)
    square(
      from + i,
      from + j,
      1,
      1,
      mark === '#' ? main : colors[mark as keyof typeof colors],
    )
  kept.set(id, sheet)
  return sheet
}
