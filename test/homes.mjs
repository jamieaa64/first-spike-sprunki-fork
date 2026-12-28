import assert from 'node:assert/strict'
import test from 'node:test'
import { industryType } from '../src/rules/growth.ts'
import { atHome, isFixed, isWorks } from '../src/rules/resources.ts'
import { scenarios, startingIn } from '../src/maps/scenarios.ts'
import { createSimulation } from '../src/sim/sim.ts'

const regions = scenarios.filter(({ terrain }) => terrain)

test('every kind with a home has towns on its map', () => {
  for (const { id, homes, towns } of regions) {
    assert.ok(homes, id)
    const ids = new Set(towns.map((t) => t.id))
    for (const [kind, list] of Object.entries(homes)) {
      assert.ok(industryType(kind), id + ' ' + kind)
      for (const town of list) assert.ok(ids.has(town), id + ' ' + kind + ' ' + town)
    }
  }
})

test('industries stand where they belong, at the start and years later', () => {
  for (const region of regions)
    for (const year of region.starts) {
      const scenario = startingIn(region, year)
      const sim = createSimulation(scenario)
      const { cols, terrain } = scenario
      const s = sim.fresh(undefined, 5)
      sim.shuffleIndustries(s)
      const check = (when) => {
        const label = [region.id, year, when].join(' ')
        const homes = Object.fromEntries(
          Object.entries(region.homes).map(([kind, ids]) => [
            kind,
            sim.towns.filter((t, i) => ids.includes(t.id) && s.people[i]).map(({ p }) => p),
          ]),
        )
        const touches = (p, mark) =>
          [-1, 0, 1].some((j) =>
            [-1, 0, 1].some(
              (i) => terrain[Math.floor(p / cols) + j]?.[(p % cols) + i] === mark,
            ),
          )
        for (const { p, kind } of s.sites) {
          const type = industryType(kind)
          assert.ok(!sim.water(p), label + ' ' + kind)
          assert.ok(atHome(type, p, { cols, homes }), label + ' ' + kind)
          if (type.land !== 'coast' && type.land !== 'river') continue
          assert.ok(
            touches(p, type.land === 'coast' ? '~' : '=') ||
              (isFixed(type, region.homes) && touches(p, '=')),
            label + ' ' + kind,
          )
          assert.ok(
            sim.towns.some((t, i) => s.people[i] && sim.gap(p, t.p) <= 3),
            label + ' ' + kind + ' far from a city',
          )
          // Harbors and landings never stand side by side.
          for (const other of s.sites)
            if (other.p !== p && other.kind === kind)
              assert.ok(
                sim.gap(p, other.p) >= (isFixed(type, region.homes) ? 7 : 8),
                label + ' ' + kind,
              )
        }
      }
      check('start')
      // Works stand inside their city.
      for (const { p, kind } of s.sites)
        if (isWorks(industryType(kind)))
          assert.ok(sim.towns.some((t) => sim.gap(t.p, p) <= 1), region.id + ' ' + kind)
      s.competition = 'off'
      s.shares.treasury = s.shares.total / 2
      sim.tick(s, 240 * 15)
      check('later')
    }
})

test('ports stand at their own cities, in the same place in every game, and stay', () => {
  for (const region of regions)
    for (const year of region.starts) {
      const scenario = startingIn(region, year)
      const sim = createSimulation(scenario)
      const ports = (s) =>
        s.sites
          .filter(({ kind }) => isFixed(industryType(kind), region.homes))
          .map(({ p, kind }) => kind + ' ' + p)
          .sort()
      const game = (seed) => {
        const s = sim.fresh(undefined, seed)
        sim.shuffleIndustries(s)
        return s
      }
      const s = game(5)
      const first = ports(s)
      assert.deepEqual(ports(game(77)), first, region.id + ' ' + year)
      // One at each city on the list that has been founded, and none elsewhere.
      const all = () =>
        Object.keys(region.homes)
          .filter((kind) => isFixed(industryType(kind), region.homes))
          .flatMap((kind) => region.homes[kind].map((id) => [kind, id]))
          .filter(([, id]) => sim.towns.some((t, i) => t.id === id && s.people[i]))
      assert.equal(first.length, all().length)
      for (const [kind, id] of all()) {
        const { p } = sim.towns.find((t) => t.id === id)
        assert.ok(s.sites.some((site) => site.kind === kind && sim.gap(site.p, p) <= 3), id)
      }
      // One long run for each map is enough.
      if (year !== region.starts[0]) continue
      s.competition = 'off'
      s.shares.treasury = s.shares.total / 2
      sim.tick(s, 240 * 15)
      const later = ports(s)
      for (const port of first) assert.ok(later.includes(port), region.id + ' ' + port)
      assert.equal(later.length, all().length, region.id + ' ' + year)
    }
})
