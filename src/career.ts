// Difficulty levels, career length and the retirement score, after the
// original's rules. The names, posts and thresholds are our own.
export const levels = [
  { id: 'branch', name: 'Branch line', years: 40 },
  { id: 'main', name: 'Main line', years: 60 },
  { id: 'trunk', name: 'Trunk line', years: 80 },
  { id: 'continental', name: 'Continental', years: 100 },
] as const
export type Level = (typeof levels)[number]['id']
export const rank = (level: Level) => levels.findIndex((l) => l.id === level)
export const career = (level: Level) => levels[rank(level)]

// What a delivery pays, against the easiest level: 7/7 down to 4/7.
export const revenueShare = (level: Level) => (7 - rank(level)) / 7
// What a rival's lines earn, unless the player controls it.
export const rivalShare = (level: Level) => 10 / (10 - rank(level))
// How many other railroads the player may hold shares in.
export const stakeLimit = (level: Level) =>
  Math.min(3, Math.max(1, rank(level)))
export const floodsStrike = (level: Level) => rank(level) > 0

// Each year of service earns points for the level, and more for each harder
// option in force. Five times the average is the difficulty factor. The
// original has a third option, a complex economy, so our factor stops at 90%.
export function yearPoints(
  level: Level,
  cutthroat: boolean,
  signalled: boolean,
) {
  const n = rank(level)
  const option = Math.floor(n / 2) + 1
  return 4 * n + 2 + (Number(cutthroat) + Number(signalled)) * option
}
// The most one year can earn.
export const mostPoints = yearPoints('continental', true, true)
// Before the first year ends, this year's settings stand for the average.
export const difficultyFactor = (
  points: number,
  years: number,
  current: number,
) => Math.floor(years ? (5 * points) / years : 5 * current)

// Posts to retire to, from the humblest. `from` is the least score for each.
export const posts = [
  { from: 0, name: 'Crossing sweeper', words: 'The gates are yours to mind.' },
  {
    from: 500,
    name: 'Luggage porter',
    words: 'Other people travel. You lift.',
  },
  { from: 1000, name: 'Signal lamp trimmer', words: 'Every lamp burns true.' },
  { from: 2000, name: 'Halt keeper', words: 'Two trains a day, and a garden.' },
  {
    from: 4000,
    name: 'Yard foreman',
    words: 'Nothing moves without your nod.',
  },
  { from: 7000, name: 'District agent', words: 'Shippers know your door.' },
  {
    from: 12000,
    name: 'Harbor commissioner',
    words: 'The port wants a railway mind.',
  },
  { from: 20000, name: 'City treasurer', words: 'They trust you with theirs.' },
  { from: 35000, name: 'Senator', words: 'Your valley sends you to speak.' },
  {
    from: 60000,
    name: 'Governor of the Territory',
    words: 'The line made the country, and you run it.',
  },
]
export const postFor = (score: number) =>
  posts.filter(({ from }) => score >= from).at(-1) ?? posts[0]

// The sum, one step at a time, in whole dollars rounded down.
export function retirementScore(
  netWorth: number,
  years: number,
  railroads: number,
  ousted: boolean,
  factor: number,
  // In dollars of 1872.
  lifetimeReceipts: number,
  // This year's prices against those of 1872.
  dollar = 1,
) {
  const age = Math.max(1, years)
  // In dollars of 1872, so that a score means the same in any year.
  const real = Math.round(netWorth / dollar)
  const service = Math.floor(
    (Math.floor(Math.max(0, real) / 10) * 100) / (age + 20),
  )
  // A quarter more for one other railroad, half for two, double for three.
  const bonus = railroads ? 2 ** (railroads - 1) * 25 : 0
  const controlled = service + Math.floor((service * bonus) / 100)
  const retained = ousted ? Math.floor((controlled * 3) / 4) : controlled
  // Opening capital alone shouldn't earn a post before the first delivery.
  const calculated = Math.floor((retained * factor) / 100)
  const score = Math.min(calculated, lifetimeReceipts)
  return {
    netWorth,
    real,
    years,
    servicePercent: Math.floor(1000 / (age + 20)),
    service,
    railroads,
    bonusPercent: 100 + bonus,
    controlled,
    ousted,
    retained,
    factor,
    calculated,
    score,
    post: postFor(score),
  }
}
export type Retirement = ReturnType<typeof retirementScore>
