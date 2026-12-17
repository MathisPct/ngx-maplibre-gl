/** Sample events: a few clusters and a few isolated points across France. */
const EVENTS: [title: string, lng: number, lat: number][] = [
  ['Lille', 3.06, 50.63],
  ['Paris', 2.35, 48.86],
  ['Versailles', 2.13, 48.8],
  ['Meaux', 2.88, 48.96],
  ['Angers', -0.55, 47.47],
  ['Saumur', -0.08, 47.26],
  ['Lyon', 4.83, 45.76],
  ['Saint-Étienne', 4.39, 45.44],
  ['Villefranche-sur-Saône', 4.72, 45.99],
  ['Vienne', 4.87, 45.52],
  ['Roanne', 4.07, 46.04],
  ['Bourg-en-Bresse', 5.22, 46.2],
  ['Mâcon', 4.83, 46.31],
  ['Villefranche-de-Conflent', 2.37, 42.59],
];

export const EVENTS_DATA: GeoJSON.FeatureCollection<GeoJSON.Point> = {
  type: 'FeatureCollection',
  features: EVENTS.map(([title, lng, lat]) => ({
    type: 'Feature',
    properties: { title },
    geometry: { type: 'Point', coordinates: [lng, lat] },
  })),
};
