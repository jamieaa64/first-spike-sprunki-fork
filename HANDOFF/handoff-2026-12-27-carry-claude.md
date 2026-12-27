# Handoff: continue on another device

The owner asked for a short code that carries a game from a computer to a phone, provided that the storage is free.

- `api/carry.js` is the first server code in the project. It runs on Vercel and keeps packed railways in a private Blob store, `first-spike-carry`, connected to production only. The owner's plan is the free one, which stops at its limits and does not charge.
- `src/carry.ts` packs, sends and collects. `src/Carry.vue` is the page in the menu. `replaceWith` in `src/App.vue` opens what arrives, as it does files and copies.
- Two packages are new: `@vercel/blob` for the server, `qrcode-generator` for the picture.
- `test/carry.mjs` runs the real handler over a store in memory. See [saves](../docs/saves.md#another-device) for the limits.

An unused railway stays in the store for a day or two after its code stops, since a day is the shortest term the store offers.
