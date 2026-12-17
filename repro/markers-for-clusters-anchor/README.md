# `mgl-markers-for-clusters`: misplaced markers since #352

Two identical apps, only the `@maplibre/ngx-maplibre-gl` version differs:

| Project | Version | StackBlitz |
| --- | --- | --- |
| [`before-352`](./before-352) | 22.2.0 (last release without #352) | [Open](https://stackblitz.com/github/MathisPct/ngx-maplibre-gl/tree/7ad2aa02a0d218b72ba6b5a45886682a7a36d164/repro/markers-for-clusters-anchor/before-352?file=src%2Fdemo.ts) |
| [`after-352`](./after-352) | 22.3.4 (latest, with #352) | [Open](https://stackblitz.com/github/MathisPct/ngx-maplibre-gl/tree/7ad2aa02a0d218b72ba6b5a45886682a7a36d164/repro/markers-for-clusters-anchor/after-352?file=src%2Fdemo.ts) |

## What the demo shows

- Red dots (a WebGL circle layer on a non-clustered copy of the data) show the
  **real position** of each event. The tip of a pin and the center of a cluster
  should sit on them.
- While the map is still, the "Misplaced markers" counter checks every 250 ms
  that each HTML marker sits on its coordinates. A misplaced marker gets a red
  dashed outline.
- Buttons: "Zoom in on Villefranche-de-Conflent", "Back to France", or zoom in
  and out automatically.

## Expected result

- **before-352**: the counter stays at 0.
- **after-352**: after one or two round trips, the Villefranche-de-Conflent pin
  is centered on its coordinates instead of having its tip on them (about 20 px
  off), when zoomed in as well as on the France view.

## Cause

Since #352 the template has a single `<mgl-marker>`, reused by
`@for (...; track $index)` whether it shows a cluster or a point. `mgl-marker`
only reads `anchor` (and `offset`) when it is created: a marker created for a
cluster (`anchor: 'center'`) that then receives a point keeps `center`.

Before #352, `@if (cluster) { <mgl-marker> } @else { <mgl-marker> }` recreated
the marker when the feature type changed.

## Run locally

```bash
cd after-352   # or before-352
npm install
npm start
```
