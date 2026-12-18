export interface Station {
  value: string;
  label: string;
}

const STATIONS: Station[] = [
  'Bordeaux', 'Brest', 'Dijon', 'Grenoble', 'Lille', 'Lyon', 'Marseille',
  'Montpellier', 'Nantes', 'Nice', 'Paris', 'Rennes', 'Strasbourg', 'Toulouse',
].map((label) => ({ value: label.toLowerCase(), label }));

/**
 * Simule un appel back-end (server-mode) : renvoie, après 300 ms, les 5 premières
 * gares qui commencent par le filtre. Filtre vide : aucun résultat.
 */
export function searchStations(filter: string): Promise<Station[]> {
  const result = filter
    ? STATIONS.filter((s) => s.label.toLowerCase().startsWith(filter.toLowerCase())).slice(0, 5)
    : [];
  return new Promise((resolve) => setTimeout(() => resolve(result), 300));
}
