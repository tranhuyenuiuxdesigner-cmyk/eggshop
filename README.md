# The Egg Store

A cozy 3D game by Tetta where visitors hatch a mascot for their brand. It is a static site: no build step, no server, no database.

## Run it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

- `index.html`: the whole game (Three.js, loaded from jsDelivr)
- `maker.js`: fallback mascot drawings
- `mascot.json`, `mascot-walk.json`: the shopkeeper model and its walk
- `art/`, `faces/`, `ui/`, `music/`: images and sound
- `vendor/polar-checkout-0.6.2.js`: Polar's checkout script (`@polar-sh/checkout`, Apache-2.0, unchanged)

## Egg pack sales (Polar)

- The ids in the `POLAR` object in `index.html` are public. Never put a `POLAR_ACCESS_TOKEN` in this repository; the game does not need one.
- Visitors get 3 free eggs a day. After that, each hatch uses one of the 10 uses on the license key saved in `localStorage` as `tetta_egg_license_key`.
- The checkout only opens inside the game on hosts listed in Polar's embed settings. Add the host there when the site moves.
