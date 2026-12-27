# Handoff: research for an India map

## Attempted and outcome

Researched an India map on branch `india-research-map`. No game code. The proposal is [research-india.md](../docs/research-india.md), with 121 towns in [india-cities.csv](../docs/data/india-cities.csv). Not merged or pushed.

## What worked and what did not

- `censusindia.gov.in` refused the connection. The Internet Archive held copies of the two A-4 spreadsheets (Class I and II, 1901 to 2011), which were read by script.
- The *Imperial Gazetteer* scans on archive.org give 1872 to 1901 for many towns. The text is machine-read and was not checked against the page images.
- Many Indian population tables on Wikipedia cite Populstat. They were not used.
- In the A-4 sheets each agglomeration is followed by its component towns. A first parse took a component's figure for the total in years written like `1981 +`. The parse now stops at the first component.
- Scripts and downloads stayed outside the repository, so the CSV cannot be rebuilt from it.

## Current state

`npm test` passed. Nothing was drawn or played.

## Open questions and not done

- See "Questions for the owner" and "Not verified" in the research.
- 55 towns have no count before 1901.
- Locomotives are researched separately.

## Files

New: `docs/research-india.md`, `docs/data/india-cities.csv`, this file. Changed: `docs/README.md`.
