# Opening, sound and logos

**Current behavior.** All of it is our own, in the manner of a PC game of about 1990.

## The opening

It plays once a visit, on any map: a prompt to press a key, the card of Slow Freight Software (a studio we made up), a night express crossing a trestle as the title lands, and a spike driven in three blows. Any key or click goes to the menu. A device that asks for less motion gets the menu over a still picture.

[intro.ts](../src/screens/intro.ts) paints it on a canvas of 320 by 200, and [Intro.vue](../src/screens/Intro.vue) runs the scenes and the menu. **Main menu**, under **Menu**, opens it again and pauses the railway. The menu continues a railway on any map, starts a new one, saves and loads files, and has the sound settings and credits. **Locomotives** opens the guide over the menu, with every region's engines at the prices of its first map's opening year, and closes back to the menu. Starting on a map whose railway is under way asks first.

## Sound

**Sound on** in the opening and under **Menu**, or the M key, silences everything at once. The menu has separate switches for the music and the effects, and one that turns it all into the beeps of a PC speaker. Choices are kept in the browser. A tab in the background is silent.

[sound.ts](../src/screens/sound.ts) makes every sound as it plays, from pairs of sine waves and noise, as the sound cards of the time did. The title tune is 32 bars, written as notes at the top of the file. Music plays only in the opening and menu.

| Sound | When |
| --- | --- |
| Whistle or horn, by kind of engine | A train sets out, at most every nine seconds |
| Cash register | Money comes in, at most every three seconds |
| Hammer | Track or a station is built, and in the opening |
| Bell | News, except in years of war |
| Rumble | A washout or a crash |

## Logos

| File | Use |
| --- | --- |
| [icon.svg](../public/icon.svg), icon.png | Browser tab and phone home screen |
| [logo.svg](../public/logo.svg) | The name of the game |
| [studio.svg](../public/studio.svg) | The made-up studio, for dark backgrounds |
| share.png | The picture shown with a link to the game |

`node scripts/logos.mjs` draws the two wordmarks from the letters of the opening. The PNG files were saved from a browser. `index.html` names the address of the picture for links, so change it if the game moves.

One picture in the game is a file and not drawn by code: `src/screens/dysentery.webp`, supplied by the owner on 2026-12-28 for a [surprise](operations.md#surprises).

The pictures of the game in the main README are in `docs/images/`. They are screenshots of railways that a script built. They were taken on 2026-12-28.
