# Handoff: fewer clicks

The owner and a second player found the game heavy on clicks, most of all when changing trains. The [interface study](../docs/interface-study.md) measured it. The owner approved its five steps in the study's suggested order, each published by itself, and asked for the same study of [stations](../docs/station-study.md).

## Built

1. The panel stays beside the map. `stepTrain()` and `trainKey()` in `src/App.vue` go from train to train.
2. **Buy another like this** (`buyTwin()`), and engines for every train shown in `src/TrainList.vue`.
3. A click on a train opens it from any panel. `select()` in `src/map.ts` reports every train at the point, and `opensTrains()` in `src/App.vue` says when a train wins over the square.
4. A strip of trains at the top of the panel with their cars drawn, `src/TrainStrip.vue`. `App.vue` works out the groups and troubles once, for the strip and the list below the map.
5. Cars, stops and type are changed on the train's page, `src/TrainRoute.vue`, with **Undo**. `sim.losses()` tells which loads a route would lose, and the page asks only then. `RouteEditor.vue` has a `compact` form for it. The planner for new trains and for whole groups is as before.

The owner also asked to see plainly whether signals are on, and suggested that games begin with them off. Both are done: a button above the map with a lamp, and `dispatcher: false` in a new game. Tests that need signals turn them on.

## Next

- The owner and a second player try it.
- The station study has five proposals of its own. The owner has not chosen yet.
- Undo is forgotten when another train is opened.
