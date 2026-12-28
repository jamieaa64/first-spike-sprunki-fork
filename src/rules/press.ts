import { climates } from './finance.ts'

// Who a piece of news is about. Newspapers print all but the notes, which are
// for the list of news only: share prices, and towns that grow a little.
export const desks = {
  trade: 'Trade',
  rivals: 'Other railroads',
  local: 'Your railroad',
  world: 'Elsewhere',
} as const
export type Desk = keyof typeof desks | 'notes'
export type Story = { desk: Desk; text: string }
// News without stories makes no newspaper.
export type News = { second: number; text: string; stories?: Story[] }

// What the papers make of the economy, coming up to it and going down to it.
const trade: [up: string, down: string, body: string][] = [
  [
    'Panic!',
    'Panic! Banks shut their doors',
    'Far less to carry, and dear loans. But track has never been cheaper to lay.',
  ],
  [
    'The worst is over',
    'Trade slumps',
    'Less to carry, and loans cost more. Track is cheaper to lay.',
  ],
  [
    'Trade recovers',
    'Good times cool',
    'Trade, loans and the price of track are back to normal.',
  ],
  [
    'Prosperity!',
    'The boom is over',
    'More to carry than usual, and cheaper loans. Track costs more to lay.',
  ],
  [
    'Boom!',
    'Boom!',
    'Goods pile up at every station, and loans are cheap. Track is dear.',
  ],
]

// A story as a newspaper sets it: a headline, and the rest below it.
export function setInType({ desk, text }: Story) {
  if (desk === 'trade') {
    const now = climates.findIndex((c) => text.includes(c.toLowerCase()))
    if (now >= 0) {
      const [up, down, body] = trade[now]
      return { headline: text.includes('better') ? up : down, body }
    }
  }
  // The first sentence. The dot of St. Louis ends none.
  const [headline, ...rest] = text.split(/(?<=[!?]|(?<!\b(?:St|Ft|Mt))\.)\s+/)
  return { headline: headline.replace(/\.$/, ''), body: rest.join(' ') }
}
// The economy leads, then the player's railway.
const rank: Desk[] = ['trade', 'local', 'rivals', 'world']
export const frontPage = (stories: Story[], wanted: (desk: Desk) => boolean) =>
  stories
    .filter(({ desk }) => desk !== 'notes' && wanted(desk))
    .sort((a, b) => rank.indexOf(a.desk) - rank.indexOf(b.desk))
