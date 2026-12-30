# Rail route export

The route-export branch adds a train details button, a pure export helper, a test and a section in [Saves](../docs/saves.md). The current run uses the same path and progress as the map. When stopped, it selects the next departure. It exports local metres and side scenery, with no save version change or dependency on a viewer. The export-only branch passed npm ci, 613 tests and the production build on Node 24.

The local/rail-viewer branch additionally exposes an optional development link in ExportRoute.vue. Set VITE_RAIL_VIEWER to the exact viewer origin without a final slash before running Vite. The other tab has to reply with rail-route-ready from that origin. This shortcut is only for testing. The branch for upstream review is route-export. No upstream submission or deployment was made.

Checked both the download and the direct handoff using generated Iron Valley train runs. The selected train appears on its current section and can be ridden or driven independently. A run ends at the next call. Ferry runs are rejected. The test viewer cannot follow an immediate reversal inside a single leg. Agree the scale, vocabulary and treatment of turnbacks before extending this to multiple stops. For the existing screen and art conventions see [the map handoff](handoff-2026-12-28-map-icons-codex.md).

Codex wrote the implementation and tests. Mention this in any upstream submission.

## Hosted fork follow-up

On the fork's sprunki-rail branch, the map card and train details both use ExportRoute.vue. Set VITE_RAIL_VIEWER for Preview to the exact HTTPS viewer origin. The builder sends a greeting while the viewer goes through its sign-in screen. Only a reply from the opened tab at the configured origin receives the run. The viewer also checks its own list of allowed builder origins. The export-only branch stays independent. TrainCard.vue, ExportRoute.vue, Intro.vue, public/licenses.txt and vite.config.js cover the new shortcut and the link to the modified source. The original company save and the optional device transfer service are unchanged. The local Chrome round trip and Node 24 build passed.
