import { writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { scenarios } from '../src/maps/scenarios.ts'
import { engineModel } from '../src/engines/engines.ts'
import { createSimulation, shuttle } from '../src/sim/sim.ts'

const dollars = (n) => '$' + n.toLocaleString('en-US')
const fare = (n) => dollars(Number(n.toFixed(2))).replace(/\.\d$/, '$&0')
const list = (values) => values.join(', ') || '—'
const row = (...values) => '| ' + values.join(' | ') + ' |'

function chapter(map) {
  const sim = createSimulation(map)
  const { towns, industry } = sim
  const goal = map.contract
    ? ' and deliver ' + map.contract.loads + ' loads of ' + map.contract.cargo
    : ''
  const lines = [
    '## ' + map.title,
    '',
    map.cols +
      ' × ' +
      map.rows +
      ' tiles · ' +
      dollars(map.cash) +
      ' starting cash · Serve all ' +
      map.towns.length +
      ' towns' +
      goal +
      '.',
    '',
    map.hint,
    '',
    '### ' + map.title + ' towns and industries',
    '',
    '| Center | Tile | New riders | Sites | Makes | Accepts besides mail |',
    '| --- | --- | ---: | --- | --- | --- |',
  ]
  const changes = []
  for (const [i, t] of towns.entries()) {
    const area = industry[i]
    lines.push(
      row(
        t.name,
        t.col + ', ' + t.row,
        t.rural ? '—' : t.demand,
        list(area.sites.map((site) => site.name)),
        list(
          area.sites.map((site) =>
            site.input ? site.input + ' → ' + site.output : site.output,
          ),
        ),
        list(area.buys.filter((c) => c !== 'Mail')),
      ),
    )
    for (let p = 0; p < map.cols * map.rows; p++) {
      if (sim.near(p) !== i || sim.water(p)) continue
      const alt = sim.coverage(p)
      const added = alt.sites.filter((site) => !area.sites.includes(site))
      const lost = area.sites.filter((site) => !alt.sites.includes(site))
      if (!added.length && !lost.length) continue
      const labels = (sites) =>
        list(sites.map((site) => site.name + ' (' + site.output + ')'))
      changes.push(
        row(t.name, sim.x(p) + ', ' + sim.y(p), labels(added), labels(lost)),
      )
    }
  }
  if (changes.length)
    lines.push(
      '',
      '### ' + map.title + ' alternate depots',
      '',
      '| Town | Depot tile | Added coverage | Lost coverage |',
      '| --- | --- | --- | --- |',
      ...changes,
    )
  lines.push(
    '',
    '### ' + map.title + ' route quotes',
    '',
    '| Town pair | Build | Bridge / mountain | One way | Per rider | First to second | Second to first |',
    '| --- | ---: | ---: | ---: | ---: | --- | --- |',
  )
  for (const [a, from] of towns.entries()) {
    for (let b = a + 1; b < towns.length; b++) {
      const s = sim.fresh()
      const path = [from.p, towns[b].p]
      const quote = sim.survey(s, path)
      const pair = from.name + ' ↔ ' + towns[b].name
      const freight = (i, j) =>
        list(
          sim
            .options(i, j, s.stations)
            .filter((c) => c !== 'Mail' && c !== 'Passengers'),
        )
      const rural = from.rural || towns[b].rural
      const cargo = sim.options(a, b)[0]
      if (rural && !cargo && !sim.options(b, a)[0]) continue
      const built = sim.build(s, path)
      // Quote normal rates, not the double rates of a new station.
      s.opened = s.opened.map((month) => (month === null ? null : -1))
      const quoted = built
        ? sim.forecast(
            s,
            !rural
              ? shuttle(a, b, 'Passengers')
              : cargo
                ? shuttle(a, b, cargo)
                : shuttle(b, a, sim.options(b, a)[0]),
            'american',
          )
        : null
      lines.push(
        row(
          pair,
          dollars(quote.cost),
          quote.bridges + ' / ' + quote.grades,
          quoted ? quoted.legs[0] + 's' : '—',
          quoted && !rural ? fare(quoted.loads[0][0].pay) : '—',
          freight(a, b),
          freight(b, a),
        ),
      )
    }
  }
  return lines.join('\n')
}

export function atlas() {
  const first = engineModel('american')
  return (
    [
      '# Scenario atlas',
      '[Handbook](README.md) · [Scenario authoring](scenarios.md)',
      'Generated with `node scripts/atlas.mjs` using [scenario data](../src/maps/scenarios.ts) and the [simulation](../src/sim/sim.ts). Edit the source or generator and regenerate this file.',
      'Coordinates are column, row from the top left, starting at zero. New riders are added per destination every six seconds, subject to the queue cap. Alternate depot rows show land tiles where coverage differs from the town center.',
      'Each route uses a fresh treasury, centered stations, no bends and one ' +
        first.name +
        ' coach. Fares are normal 1872 rates, without the bonus for new stations. Build includes track and two depots. Add ' +
        dollars(first.price) +
        ' to start the train. Bridge and mountain counts are charged segments. A blank time and fare mean construction failed the opening survey.',
      'The last two columns show matching freight markets, including goods that need an upstream service first. Farms, camps and mines appear only with places that buy their goods, and have no riders. Every pair of towns also supports mail and passengers once connected. Figures use the survey in the listed direction.',
      // A region's industries differ in every game, so there is nothing to list.
      ...scenarios.filter(({ terrain }) => !terrain).map(chapter),
    ].join('\n\n') + '\n'
  )
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  writeFileSync(new URL('../docs/atlas.md', import.meta.url), atlas())
