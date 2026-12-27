# Handoff: fewer clicks

The owner and a second player found the game heavy on clicks, most of all when changing trains. The [interface study](../docs/interface-study.md) measured it. The owner approved its five steps in the study's suggested order, each published by itself, and asked for the same study of [stations](../docs/station-study.md).

## Built

1. The panel stays beside the map. `stepTrain()` and `trainKey()` in `src/App.vue` go from train to train.
2. **Buy another like this** (`buyTwin()`), and engines for every train shown in `src/TrainList.vue`.
3. A click on a train opens it from any panel. `select()` in `src/map.ts` reports every train at the point, and `opensTrains()` in `src/App.vue` says when a train wins over the square.

## Next

4. A strip of trains beside the map with their cars drawn.
5. Changing cars and stops right on the train, at once, with **Undo**.

The station study has five proposals of its own. The owner has not chosen yet.
