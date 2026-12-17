# `mgl-markers-for-clusters` : pins mal ancrés depuis la PR #352

Deux projets identiques, seule la version de `@maplibre/ngx-maplibre-gl` change :

| Projet | Version | StackBlitz |
| --- | --- | --- |
| [`avant-352`](./avant-352) | 22.2.0 (dernière version sans #352) | [Ouvrir](https://stackblitz.com/github/MathisPct/ngx-maplibre-gl/tree/d19d2149b14c940be1278ca41cb5379d5aa5ad2c/repro/markers-for-clusters-anchor/avant-352?file=src%2Fdemo.ts) |
| [`apres-352`](./apres-352) | 22.3.4 (avec #352) | [Ouvrir](https://stackblitz.com/github/MathisPct/ngx-maplibre-gl/tree/d19d2149b14c940be1278ca41cb5379d5aa5ad2c/repro/markers-for-clusters-anchor/apres-352?file=src%2Fdemo.ts) |

## Ce que montre la démo

- Les points rouges (couche WebGL) donnent la **position réelle** des événements.
  La pointe d'un pin et le centre d'un cluster doivent tomber dessus.
- Le compteur « Marqueurs décalés » vérifie toutes les 250 ms, carte immobile, que
  chaque marqueur HTML est posé sur sa coordonnée. Un marqueur décalé est entouré
  de rouge.
- Boutons : « Zoomer sur Villefranche-de-Conflent », « Revenir sur la France »,
  ou l'aller-retour automatique.

## Résultat attendu

- **avant-352** : le compteur reste à 0.
- **apres-352** : après un ou deux allers-retours, le pin de
  Villefranche-de-Conflent est centré sur sa coordonnée au lieu d'avoir sa pointe
  dessus (décalé d'environ 20 px), en vue proche comme en vue France.

## Cause

Depuis #352, le template n'a plus qu'un seul `<mgl-marker>`, réutilisé par
`@for (...; track $index)` qu'il affiche un cluster ou un point. `mgl-marker` ne lit
`anchor` (et `offset`) qu'à sa création : un marqueur créé pour un cluster
(`anchor: 'center'`) qui reçoit ensuite un point garde `center`.

Avant #352, `@if (cluster) { <mgl-marker> } @else { <mgl-marker> }` recréait le
marqueur quand le type changeait.

## Lancer en local

```bash
cd apres-352   # ou avant-352
npm install
npm start
```
