# The Fencer

A red-haired duelist with a plumed tricorn and a rapier. This folder holds the unit on its own. **Nothing here is connected to the game yet**, so `index.html` plays exactly as before.

| | |
|---|---|
| Strength | 24 |
| Move | 4 hexes (forests and hills don't slow her) |
| Range | 1 |
| Damage | 500 to everything, and cover doesn't help |
| Special action | Lunge: dash up to 3 hexes and strike for 4 more, with no return fire |

- **Immortal:** nothing takes her below 1 strength.
- **Parry:** bullets, rockets and tank shells do her no damage. Each one flies off in its own random direction behind her and damages the first unit it hits, friend or foe. Mortars, howitzers, flames, mines and blades still hurt her.
- **Riposte:** she answers attacks from the next hex at full strength.
- **bob3 only:** the account check is part of the hooks. She never comes from crates and can't be sold or sacrificed.

## Files

- `fencer.js`: her 3D model, poses, idles, cloth and hair, and every fight animation. It uses helpers from `src/units.js` and `src/fx.js`, so it has to sit beside the Reaper's code.
- `hooks.json`: every edit that connects her to the rules, sounds, labels and Army screen, as `find` and `replace` pairs. `@@fencer.js@@` marks where `fencer.js` goes.

## Adding her to the game

The hooks were made and tested on an earlier version of Red Bridge. Of the 62, 47 still match the current `index.html` exactly (`"fitsCurrentGame": true`). The other 15 touch code that has changed since, such as the removed Shove and Suppress, and need to be fitted by hand. Make the edits in `src`, then run `build.sh`.
