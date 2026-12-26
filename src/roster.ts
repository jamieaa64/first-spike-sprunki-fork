// The train list: which trains run the same service, which need attention, and
// in what order to show them.
import { engineModel } from "./engines.ts";
import type { Simulation, State } from "./sim.ts";
import type { Train } from "./trains.ts";

export const orders = {
  number: "Number",
  best: "Best earners",
  worst: "Worst earners",
  waiting: "Longest waits",
  oldest: "Oldest engines",
} as const;
export type Sorting = keyof typeof orders;

// Years after which an engine is worth replacing. Breakdowns begin at ten.
export const oldAge = 15;

export const net = (t: Train) =>
  t.receipts[0] + t.receipts[1] - t.upkeep[0] - t.upkeep[1];
const waited = (t: Train) => t.waits[0] + t.waits[1];
const mean = (trains: Train[], f: (t: Train) => number) =>
  trains.reduce((sum, t) => sum + f(t), 0) / trains.length;

export type Group = {
  key: string;
  trains: Train[];
  // What is wrong with the route itself, if anything.
  error: string;
  // What needs attention, by the number of the train.
  troubles: Map<number, string[]>;
};

// Trains with the same stops, cars and rules for leaving run the same service.
export function services(sim: Simulation, s: State): Group[] {
  const groups = new Map<string, Group>();
  const year = 12 * s.calendar.secondsPerMonth;
  for (const t of s.trains) {
    const key = JSON.stringify(t.stops);
    let group = groups.get(key);
    if (!group) {
      const error = sim.planError(s, t.stops);
      group = { key, trains: [], error, troubles: new Map() };
      groups.set(key, group);
    }
    group.trains.push(t);
    const age = sim.age(s, t);
    const wrong = [
      group.error && "Route needs a change",
      t.paused && "Paused",
      // Half a year at one signal, or half of last year at all of them.
      !t.paused &&
        ((t.held !== null && s.time - t.held >= year / 2) ||
          t.waits[1] >= year / 2) &&
        "Stuck behind other trains",
      age >= 1 && net(t) < 0 && "Losing money",
      age >= oldAge && "Old engine",
    ].filter((text) => typeof text === "string" && text !== "") as string[];
    if (wrong.length) group.troubles.set(t.id, wrong);
  }
  return [...groups.values()];
}

// The groups and trains that match, in order. A number finds that train alone.
// Anything else is looked for in the names of stops, cargo and engines.
export function roster(
  sim: Simulation,
  s: State,
  groups: Group[],
  { search = "", sorting = "number" as Sorting, attention = false } = {},
) {
  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const number = /^(?:№|#)?\s*(\d+)$/.exec(search.trim())?.[1];
  const found = groups.flatMap((group) => {
    const route = group.trains[0].stops
      .flatMap(({ town, cars }) => [sim.nameOf(s, town), ...cars])
      .join(" ");
    const trains = group.trains.filter((t) => {
      if (attention && !group.troubles.has(t.id)) return false;
      if (number) return t.id === +number;
      const text = (route + " " + engineModel(t.engine)!.name).toLowerCase();
      return words.every((word) => text.includes(word));
    });
    return trains.length ? [{ ...group, trains }] : [];
  });
  // Lowest first.
  const value: Record<Sorting, (t: Train) => number> = {
    number: (t) => t.id,
    best: (t) => -net(t),
    worst: net,
    waiting: (t) => -waited(t),
    oldest: (t) => t.bought,
  };
  const f = value[sorting];
  for (const { trains } of found) trains.sort((a, b) => f(a) - f(b));
  // A group stands by its average, but by its first train when in order of
  // number or age.
  const first = sorting === "number" || sorting === "oldest";
  const rank = new Map(
    found.map((g) => [g, first ? f(g.trains[0]) : mean(g.trains, f)]),
  );
  return found.sort((a, b) => rank.get(a)! - rank.get(b)!);
}
