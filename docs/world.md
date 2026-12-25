# Towns, industries and a changing map

[Handbook](README.md) · Proposed development beyond version 4 · Inventory W01–W15 and R04–R05

The current maps already separate town positions from site positions. In Iron Valley, a depot on the eastern edge of Pine Ridge reaches both a logging camp and a farm. In Cedar Bend an eastern depot at Easton adds a mine to the workshop's territory. The next step is to let those businesses change without losing the town or its travelers.

## Who owns the goods?

Give each settlement, site and station a permanent identity. Give each shipment its own reference to the producer and buyer. Two sites making the same commodity need separate inventories even if Markets displays one combined number.

| Entity | Persistent facts | Derived view |
| --- | --- | --- |
| Town | Location, population, growth history, destination queues | Potential passenger and mail traffic |
| Site | Location, owner if any, recipe, stock, orders, capacity, lifecycle | Available loads and input demand |
| Depot | Location, company, collection radius, improvements | Nearby sites and reachable towns |
| Reservation | Shipment, seller, buyer, amount, terms and status | Committed supply and warehouse space |
| Service | Stop sequence, equipment, loading policy, current leg | Projected pickup, delay reason, likely receipts |

In version 4, the depot market pools inventory and the coverage cache assumes static sites. Before adding closures, move stock to sites, give queues a single town owner and make depot coverage a derived view. Recompute affected depots when a site opens, moves, converts or closes. Train reservations must survive that recomputation.

### Two producers, one station

A depot reaches farms A and B. A holds four loads and B holds five. A train takes six. Under an illustrative oldest-stock-first rule with A's stock older, the manifest records four from A and two from B. B has three left. If A closes while the train is moving, the six loads stay on the train. The station should still show B's three available loads. Never reconstruct the split by dividing six equally at delivery.

In an older pooled save, the split may be unknowable. Record that stock as a legacy lot associated with the depot and let it drain. Do not invent ownership or generate new opening stock on top of it.

## Change over time

| State | Can create new orders? | What the player sees | Exit |
| --- | --- | --- | --- |
| Announced | No | Location, planned product, earliest opening | Opens or is withdrawn |
| Active | Yes | Stock, orders, capacity and production | Expands, contracts or issues notice |
| Closing | No under the first proposed policy | Last accepted shipment and affected routes | Settle commitments and resolve remaining goods |
| Closed | No | Former activity and date in local history | Site can be redeveloped under a new identity |

Distinguish a temporary drop in output from a closure. A recession can reduce orders without removing a business. A fire can interrupt production without erasing a town. A technology change might create a new buyer for a commodity. The dates, odds and available industries belong to regional scenario data once playtests justify them.

### Mill Creek loses its sawmill

1. A timber train is carrying two reserved loads to the sawmill. The station also has five loads of lumber and 18 people awaiting Pine Ridge.
2. Announce the closure. Mark the inbound timber route and the outbound lumber route. Block new timber reservations for that site. Keep passenger service running.
3. Save before arrival. Settle the two timber loads at the locked terms. Under this fixture the mill completes the last processing run, producing two more loads of lumber. Freeze local consumption during the fixture.
4. The station now has seven loads of legacy lumber. Let the player haul them away. A new grain elevator starts with its own inventory. The 18 people remain in the town queue unless a coach boards them.
5. If the timber train has no buyer, offer an eligible alternative and quote any new construction. Preserve the old orders until the player accepts an edit.
6. Reload both before and after the final delivery. Require one receipt, seven lumber loads before onward pickup, unchanged passenger accounting and zero new timber reservations.

### Protect scenario goals

Cedar Bend requires ten furniture deliveries. Suppose Easton is the only workshop and six deliveries have counted. Before closing it, calculate the remaining requirement, usable finished stock, committed production and reachable replacement sources. With one available load and no more production, three loads remain impossible. A scenario can postpone the closure, offer a replacement workshop with viable financing or announce a substitute objective. Never silently credit the shortfall.

## Growth and local investment

Start with a baseline growth path independent of the player. Compare otherwise identical towns with no service, sporadic service and reliable service. Use trailing months of actual deliveries and wait times. A large empty depot or a loop of empty trains should provide no benefit. Cap the service bonus so a busy town cannot produce unlimited riders just by serving its own growth.

Track which part of a change came from population, a business cycle, service quality or a local event. A player inspecting falling passenger totals needs to distinguish fewer travelers from a full train leaving people behind. Record both generated demand and people turned away at the queue cap.

For investment, show land and construction cost, time to open, input requirements, expected buyers and who receives the operating proceeds. Decide separately whether the railroad owns the enterprise or funds it to create traffic. Counting both an owner's full sales revenue and the railroad's hauling fee without recording the enterprise's expense would overstate returns.

## Moving beyond the two small maps

Keep the teaching scenarios deterministic. Use a larger experimental map to test navigation, simulation cost and service discovery before increasing the default size.

- At regional scale, show towns, main lines, river crossings and alerts. At town scale, reveal collection areas, producer inputs and available orders. Keep the selected train and survey through a zoom change.
- Build a scenario validator for distinct IDs, dry starting sites, reachable producers and buyers, affordable opening lines and at least one recoverable path to each contract.
- Measure time spent in pathfinding, economic updates, rendering and serialization separately. Test an empty map, a dense junction and a long save with many inactive regions.
- The current passenger matrix has one cell per ordered town pair, including the diagonal. Eight towns need 64 cells, 100 need 10,000 and 500 need 250,000. Measure replenishment and save size before choosing sparse demand or a limited set of destinations.
- Run the same saved company with the camera stationary, panning and viewing a different region. Cash, traffic, closures and rival decisions must agree at the same simulation second.

Regional dimensions and calendar scale remain open. The two current maps are useful teaching and regression scenarios. They do not establish a target size for a full campaign.
