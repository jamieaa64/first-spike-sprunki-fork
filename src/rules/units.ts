import { squareSeconds, strain, type Engine } from '../engines/engines.ts'
import { climb } from './grades.ts'
import { maxCars } from './trains.ts'

// How the game's own units read to a player. Speeds and distances give a feel for
// the railway. They are not a clock: the calendar runs far faster than a train
// would, as in the original. So no trip shows a duration, a length or a count per
// year. See docs/research.md.
// A whole number with its commas.
export const whole = (n: number) => n.toLocaleString('en-US')
export const milesPerSquare = 2 // Unless the map says otherwise.
// Miles per hour for an engine of speed 1.
const mphPerSpeed = 40

// Money as the player reads it, in the currency of the map.
export const cash = (amount: number, currency = '$') =>
  (amount < 0 ? '−' : '') + currency + Math.abs(amount).toLocaleString('en-US')

const count = (n: number, one: string, many: string) =>
  n.toLocaleString('en-US') + ' ' + (n === 1 ? one : many)
export const miles = (squares: number, each = milesPerSquare) =>
  count(Math.round(squares * each), 'mile', 'miles')
// Extra cars slow a train even when empty, and more so on a climb.
export const mph = (model: Engine, cars = 1, grade = 0) =>
  Math.round(
    (model.speed * mphPerSpeed) /
      (1 + model.drag * Math.max(0, cars - 1)) /
      (1 + strain(model, cars) * (climb(grade) - 1)),
  )
// Over a whole leg, so climbs and extra cars count.
export const averageMph = (squares: number, seconds: number) =>
  Math.round(((squareSeconds * squares) / seconds) * mphPerSpeed)
// Keeps wheel numbers such as 4-4-0 on one line.
export const unbroken = (name: string) => name.replaceAll('-', '\u2011')
export const speeds = (model: Engine) =>
  `${mph(model)} mph · ${mph(model, maxCars)} mph with ${maxCars} cars`
// Carloads for each year in words, down to a village that sends one now and then.
export const perYear = (n: number) =>
  n >= 0.75
    ? `${Math.round(n)} a year`
    : n > 0
      ? `1 every ${Math.max(2, Math.round(1 / n))} years`
      : 'none'
