import type { Edge } from '../sim/sim.ts'
import type { Holders, Shares } from './finance.ts'
import { upkeep } from '../engines/engines.ts'

// How rivals behave. Friendly ones keep to towns nobody serves. Cutthroat ones
// also build into the player's stations.
export const competitions = ['off', 'friendly', 'cutthroat'] as const
export type Competition = (typeof competitions)[number]

// How a new game offers the number of rivals, from one up.
export const numbers = ['One rival', 'Two rivals', 'Three rivals']
// A computer-run railroad. As in the original it has money, stations and track,
// but its trains are only figures.
export type Rival = {
  id: string
  name: string
  president: string
  cash: number
  // Its station tile in each town, or -1.
  stations: number[]
  routes: { a: number; b: number; edges: Edge[] }[]
  // Receipts since the last fiscal period ended.
  revenue: number
  // The rate of each bond outstanding.
  bonds: number[]
  shares: Shares
  // The month it opened, and what its stockholders make of it since.
  founded: number
  holders: Holders
  // Shares the player holds. More than half gives control.
  held: number
  // What the player has given it and not taken back, and whether money has gone
  // either way since its stockholders last met. No shares change hands after that.
  given: number
  moved: boolean
  // Shares of the player's railway it holds. More than half ends the game.
  stake: number
}
// Two railroads in one town. Service is counted in carloads delivered to and
// taken from it, and starts again each fiscal period.
export type War = {
  rival: string
  periods: number
  service: [player: number, rival: number]
  // Extra trains a cutthroat rival is running to win it.
  extra: number
}
// Two rivals in one town, by id. Service is counted as in a war with the player.
export type Feud = {
  town: number
  sides: [attacker: string, defender: string]
  periods: number
  service: [attacker: number, defender: number]
}
export const companies = [
  {
    id: 'blackwater',
    name: 'Blackwater & Western',
    president: 'Ada Thornbury',
  },
  { id: 'northern-cross', name: 'Northern Cross', president: 'Silas Crane' },
  { id: 'gulf-lakes', name: 'Gulf & Lakes', president: 'Josiah Pell' },
]
// The railroads of England.
export const britishCompanies = [
  { id: 'thames-severn', name: 'Thames & Severn', president: 'Edwin Marlowe' },
  { id: 'pennine-link', name: 'Pennine Link', president: 'Harriet Askew' },
  { id: 'northern-vale', name: 'Northern Vale', president: 'Rhys Pritchard' },
]
// The railroads of Central Europe.
export const europeanCompanies = [
  { id: 'amber-coast', name: 'Amber Coast', president: 'Klara Vogt' },
  { id: 'alpine-junction', name: 'Alpine Junction', president: 'Henri Delorme' },
  { id: 'two-rivers', name: 'Two Rivers', president: 'Marek Sobol' },
]
// The railroads of Japan.
export const japaneseCompanies = [
  { id: 'morning-coast', name: 'Morning Coast', president: 'Ume Hayase' },
  {
    id: 'inland-sea-union',
    name: 'Inland Sea Union',
    president: 'Kenzo Morisaki',
  },
  { id: 'snow-country', name: 'Snow Country', president: 'Sachiko Aono' },
]
// The railroads of South Africa.
export const southAfricanCompanies = [
  { id: 'aloe-coast', name: 'Aloe Coast', president: 'Nomvula Sithebe' },
  { id: 'karoo-star', name: 'Karoo Star', president: 'Alida Vosburg' },
  {
    id: 'thornveld-junction',
    name: 'Thornveld Junction',
    president: 'Hassan Davids',
  },
]
// The railroads of Australia. There the real ones mostly belonged to governments.
export const australianCompanies = [
  {
    id: 'murray-pacific',
    name: 'Murray & Pacific',
    president: 'Harriet Penhallow',
  },
  {
    id: 'great-dividing',
    name: 'Great Dividing',
    president: 'Angus Quillfeather',
  },
  { id: 'bass-coral', name: 'Bass & Coral', president: 'Edith Marrable' },
]
// The railroads of South America.
export const southAmericanCompanies = [
  {
    id: 'cordillera-austral',
    name: 'Cordillera Austral',
    president: 'Ernestina Valdemoro',
  },
  { id: 'tres-rios', name: 'Tres Ríos', president: 'Casimiro Echevarne' },
  { id: 'serra-mar', name: 'Serra & Mar', president: 'Baltasar Quintanilha' },
]
// The railroads of India.
export const indianCompanies = [
  {
    id: 'five-rivers',
    name: 'Five Rivers & Frontier',
    president: 'Ambrose Tillotson',
  },
  { id: 'banyan-delta', name: 'Banyan & Delta', president: 'Nirmala Sengar' },
  { id: 'monsoon-coast', name: 'Monsoon Coast', president: 'Jehan Murzello' },
]
export const rivalCash = 900000
// What a rival pays for the two trains on a new route, and keeps in hand. A
// route earns about what two trains do, one for passengers and one for mail.
export const rivalTrains = 80000
export const rivalReserve = 100000
// What the trains on a route cost to keep in a year: two cars each, and engines
// halfway through the twenty years they serve.
export const rivalTrainUpkeep = 2 * upkeep.train(2, 10, false)
// A rival with this much cash repays its bond, or buys its own shares.
export const rivalSurplus = [1400000, 4000000] as const
// How often a cutthroat rival that could win control buys the player's shares.
export const raidChance = 1 / 4
// Moved at a time between the player and a railroad the player controls.
export const transfer = 100000
// None appears in the first year. Then one opens every two years or so.
export const quietMonths = 12
export const foundingChance = 1 / 24
// How often, each month, a rival looks for a line to build. On a region they
// build more slowly, so that some of the west is still open when its cities
// appear. Friendly ones are the slower everywhere.
export const expansionChance = (region: boolean, cutthroat: boolean) =>
  region ? (cutthroat ? 1 / 16 : 1 / 24) : cutthroat ? 1 / 6 : 1 / 12
// The most bonds a rival owes on a region. It sells one when a line it wants
// costs more than it has, as the rivals in R do (ai.ml).
export const rivalBonds = 3
// How often a cutthroat rival prefers a fight to an empty town.
export const attackChance = 1 / 4
// Dollars a month from one route. Halved by a rate war at either end. However
// long the line or large the towns, it is no more than a good train brings in.
export const fullTrain = (region: boolean) => (region ? 5000 : 10000)
// On a small map a trip is short for what it pays, so a line earns more there,
// as the player's does.
export const routeIncome = (distance: number, demand: number, region = false) =>
  Math.min(fullTrain(region), Math.round((region ? 30 : 60) * distance * demand))
// Carloads a month that a rival brings to a contested town. It is also credited
// with whatever goes to waste at the player's station there, as in the original
// (R, backend.ml), so the player wins a town by serving it well.
export const rivalService = (routes: number) => 0.1 * (1 + routes)
// A cutthroat rival adds trains, one a month, to the fight it can win most
// easily. Each brings this many carloads a month, and costs money to run.
export const warTrains = 2
export const warTrainService = 0.3
export const warTrainCost = 1000
// How often one looks for a fight on a region, beside its other building.
export const regionAttack = 1 / 48
// How often a rival that builds looks first at another rival's towns. If no
// council has settled it by the fourth, the side with more service has the town.
export const feudChance = 1 / 4
export const feudPeriods = 4
// How often, each month, one that can afford it buys up another, and how long a
// new company is left alone.
export const mergerChance = 1 / 12
export const mergerMonths = 48
// A cutthroat rival leaves a new station alone for this many months.
export const settleMonths = 24
// A cutthroat rival starts buying the player's shares when its cash and this
// many months of receipts would pay for control.
export const raidMonths = 12
// The council needs two thirds, from the second fiscal period of the war.
export const majority = 2 / 3
export const votingPeriods = 2
// A railroad that loses is removed within this many tiles.
export const lossRadius = 3
export const playerShare = ({ service: [player, rival] }: War) =>
  player + rival ? player / (player + rival) : 0.5
