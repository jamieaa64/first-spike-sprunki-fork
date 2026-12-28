# Service orders, signals and congestion

[Handbook](README.md) · Partly built. Sections after **What is built** are proposals · Inventory R01–R12

Today a train has two to four stops, mixed cars and a leaving rule at each stop, and its route can be changed. See the [operating guide](operations.md#trains-and-routes). These proposals extend that model in stages so each change can be tested separately.

## What is built

The game has [signals](operations.md#signals). Stations and towers bound the blocks, one train runs in a block or two on double track, and waiting trains are clear of the line. The highest cargo class enters first, then the longest wait. The player can pause a train at the next signal and lay a second track. Not built: train length in a block, directional reservations, conflict reports, time broken down by cause and a maximum wait for stock.

## First give the player control of one train

An order names a stop, what to unload, what to collect, a loading policy and an optional maximum wait. A train also needs its current order, direction, manifest and any pending change. Show the current assignment and the point where an edit will take effect.

| Player action | Proposed safe point | Preserve |
| --- | --- | --- |
| Change the next destination | After already committed deliveries | Existing buyer, quoted terms and reserved space |
| Add a car | At a depot that can supply it | Current passengers, prior receipts and cash reservation |
| Suspend | After unloading at a safe station | Fleet identity, history and ability to resume |
| Replace engine | At home after settlement and before pickup | Service orders and lifetime results |
| Retire | At a safe depot with no outstanding load or riders | Completed-trip history and one sale receipt |
| Remove track | Once occupied and reserved movements clear | Warn about services that would lose a path |

**Current behavior** differs for the next destination: a train can be [sent to any station](operations.md#sending-a-train-elsewhere) and takes the new way at once, but turns only at a station or signal tower or around a triangle.

A pending edit needs a visible cancel action. Revalidate the path, destination, car compatibility, funds and access before applying. On failure, explain what changed and leave the last feasible plan available. Never teleport a train to make an edit work.

### Loading policy example

A four-car freight train reaches a farm with one load ready. Three more can appear at five-second intervals. Assume four open orders, sufficient room at the buyer and no competition.

| Policy | Departure | Loads |
| --- | ---: | ---: |
| First available | Second 0 | 1 |
| Wait for four | Second 15 | 4 |
| Wait for four or 12 seconds | Second 12 | 3 |

For the first implementation, inspect available stock while waiting and reserve the full actual shipment atomically at departure. The preview may change if another train leaves first. A train waiting on a closed supplier needs an alert and an opportunity to change orders. Let it wait in a platform or siding clear of the main line.

## A local and a limited-stop train

Build a line from Pine Ridge through Mill Creek to Kingsport. The local calls at the mill. The limited-stop train passes through. Routing through a tile must not imply a station call.

Give 20 people at Pine Ridge a Kingsport destination and another 10 a Mill Creek destination. With a 20-seat through train, allow only the first group to board. At Mill Creek those riders stay aboard and generate no receipt. The remaining 10 still need the local. A later transfer system would need a through-ticket record to avoid charging the full journey twice.

For freight, test a loaded return on a compatible route using separate buyer reservations in each direction. Recheck whether the assigned cars can carry the new product. A postal van does not become a hopper because grain is waiting. Make any equipment swap visible, priced and timed before the player confirms it.

## Then make track scarce

The first model of protected sections is built, as described above. The rest of this section is a proposal.

Group track into protected sections bounded by safe stopping points. A section can have one authorized movement at a time in the first model. A long train still occupies the section behind it until its final car clears. A signal displays permission to enter. The dispatcher owns the permission.

1. Gather requests from trains ready to move. Include approach direction, required sections, earliest request time and the next safe stopping point.
2. Release sections cleared by the last car. Keep physical occupancy separate from permission granted to a train that has yet to enter.
3. Reject conflicting moves and movements with nowhere safe to stop. Allocate the complete movement through a narrow stretch before admitting opposing trains.
4. Resolve simultaneous eligible requests using priority, time waiting and a stable tie-breaker. Include a maximum-wait rule to avoid starving local freight.
5. Display the holding reason and the occupying train. Save the grant, occupancy, direction and request age so a reload cannot reverse priority.

### The bridge test

A westbound freight train and an eastbound passenger train request the same single-track crossing at second 40. Both exits are clear. In this fixture the passenger train wins a simultaneous request. Its engine clears at 46 and the final coach clears at 48.

| Second | Crossing | Freight result |
| ---: | --- | --- |
| 40 | Passenger granted entry | Held outside |
| 46 | Engine clear, coach still inside | Still held |
| 47 | Save and reload | Same holder and request time |
| 48 | Coach clears | Freight may enter after release |

The freight delay is eight seconds. Repeat with freight already inside at second 40. A priority passenger must wait. Repeat with the passenger exit blocked. A movement that cannot clear the bridge should stay outside. Finally add a parallel crossing with independent approaches and measure both completion times.

A siding only helps when a train fits between its clearance points. Two routes that share a switch can still conflict even if both have their own bridge. Measure conflict time by section before recommending another track.

## Reports and release checks

Break elapsed journey time into movement, station work, demand wait, signal hold and disruption. Attribute each second to one category. Show the most delayed trains, the busiest sections and whether the delay changed receipts or only running costs. Keep station dwell separate from time waiting to enter a station.

Compare unconstrained and protected runs with identical manifests. Require no simultaneous occupancy of an exclusive section, no duplicate receipt after a hold, no train stranded by a confirmed edit and no change in ownership from operating another company's track. Railroads do not share track, so the ownership check applies only if access rights are ever added.
