import { Component, DestroyRef, inject, signal } from '@angular/core';
import {
  ClusterPointDirective,
  GeoJSONSourceComponent,
  LayerComponent,
  MapComponent,
  MarkersForClustersComponent,
  PointDirective,
} from '@maplibre/ngx-maplibre-gl';
import type { LngLatLike, Map } from 'maplibre-gl';
import { EVENTS_DATA } from './events';

const VERSION = '22.2.0';
const FRANCE = { center: [2.6, 46.4] as LngLatLike, zoom: 4.6 };
const CONFLENT = { center: [2.37, 42.59] as LngLatLike, zoom: 8 };

/**
 * AVANT la PR #352 : `markerOptions` / `clusterMarkerOptions` n'existent pas
 * encore. Tous les marqueurs ont l'ancre par défaut (center) et le pin est
 * remonté de la moitié de sa hauteur en CSS pour que sa pointe soit sur le point.
 */
@Component({
  selector: 'demo-root',
  template: `
    <div class="panel">
      <strong>ngx-maplibre-gl {{ version }} (avant #352)</strong>
      <p>
        Pas de <code>markerOptions</code> : ancre <code>center</code> partout,
        pin remonté en CSS (<code>translateY(-50%)</code>).
      </p>
      <p>
        <span class="dot"></span> position réelle de l'événement : la pointe du
        pin et le centre d'un cluster doivent tomber dessus.
      </p>
      <p class="count" [class.ko]="misplaced() > 0">
        Marqueurs décalés : {{ misplaced() }}
      </p>
      <div class="buttons">
        <button type="button" (click)="flyTo(conflent)">
          Zoomer sur Villefranche-de-Conflent
        </button>
        <button type="button" (click)="flyTo(france)">
          Revenir sur la France
        </button>
        <button type="button" (click)="toggleLoop()">
          {{ looping() ? 'Arrêter' : 'Lancer' }} l'aller-retour
        </button>
      </div>
    </div>
    <mgl-map
      [mapStyle]="'https://demotiles.maplibre.org/style.json'"
      [zoom]="france.zoom"
      [center]="france.center"
      (mapLoad)="onMapLoad($event)"
    >
      <mgl-geojson-source
        id="events"
        [data]="events"
        [cluster]="true"
        [clusterRadius]="50"
        [clusterMaxZoom]="14"
      />
      <!-- Référence WebGL : la vraie position de chaque événement -->
      <mgl-geojson-source id="truth" [data]="events" />
      <mgl-layer
        id="truth-dots"
        source="truth"
        type="circle"
        [paint]="{
          'circle-radius': 5,
          'circle-color': '#e11d48',
          'circle-stroke-color': '#fff',
          'circle-stroke-width': 2,
        }"
      />
      <mgl-markers-for-clusters source="events">
        <ng-template mglClusterPoint let-feature>
          <button
            type="button"
            class="cluster"
            [attr.data-lng]="feature.geometry.coordinates[0]"
            [attr.data-lat]="feature.geometry.coordinates[1]"
          >
            {{ feature.properties.point_count_abbreviated }}
          </button>
        </ng-template>
        <ng-template mglPoint let-feature>
          <button
            type="button"
            class="pin"
            [title]="feature.properties.title"
            [attr.data-lng]="feature.geometry.coordinates[0]"
            [attr.data-lat]="feature.geometry.coordinates[1]"
          >
            <svg width="41" height="40" viewBox="0 0 41 40" aria-hidden="true">
              <path
                d="M20.391 22.0412C16.3331 22.0412 13.0439 18.752 13.0439 14.6942C13.0439 10.6363 16.3331 7.34708 20.391 7.34708C24.4488 7.34708 27.7381 10.6363 27.7381 14.6942C27.7381 18.752 24.4488 22.0412 20.391 22.0412ZM20.391 0C12.2753 0 5.69684 6.57846 5.69684 14.6942C5.69684 22.8099 15.3091 39.1837 20.391 39.1837C25.4729 39.1837 35.0851 22.8099 35.0851 14.6942C35.0851 6.57846 28.5067 0 20.391 0Z"
                fill="#651B32"
              />
            </svg>
          </button>
        </ng-template>
      </mgl-markers-for-clusters>
    </mgl-map>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      height: 100vh;
    }
    mgl-map {
      display: block;
      height: 100%;
    }
    .panel {
      position: absolute;
      z-index: 2;
      top: 10px;
      left: 10px;
      max-width: 320px;
      padding: 10px 12px;
      background: #fff;
      border-radius: 6px;
      box-shadow: 0 1px 4px rgb(0 0 0 / 0.3);
      font-size: 13px;
    }
    .panel p {
      margin: 6px 0;
    }
    .dot {
      display: inline-block;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #e11d48;
      vertical-align: middle;
    }
    .count {
      font-weight: 600;
      color: #15803d;
    }
    .count.ko {
      color: #e11d48;
    }
    .buttons {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .pin {
      display: block;
      width: 41px;
      height: 40px;
      padding: 0;
      border: 0;
      background: none;
      cursor: pointer;
      /* ancre center : on remonte le pin pour poser sa pointe sur le point */
      transform: translateY(-50%);
    }
    .pin svg {
      display: block;
    }
    .cluster {
      width: 40px;
      height: 40px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: #651b32;
      color: #fff;
      font: 600 14px system-ui, sans-serif;
      cursor: pointer;
    }
    .misplaced {
      outline: 3px dashed #e11d48;
      outline-offset: 2px;
    }
  `,
  imports: [
    MapComponent,
    GeoJSONSourceComponent,
    LayerComponent,
    MarkersForClustersComponent,
    PointDirective,
    ClusterPointDirective,
  ],
})
export class DemoComponent {
  readonly version = VERSION;
  readonly france = FRANCE;
  readonly conflent = CONFLENT;
  readonly events = EVENTS_DATA;

  readonly misplaced = signal(0);
  readonly looping = signal(false);

  private map?: Map;

  constructor() {
    // Vérifie régulièrement, carte immobile, que chaque marqueur HTML est
    // bien posé sur la coordonnée de sa feature.
    const timer = setInterval(() => this.measure(), 250);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  onMapLoad(map: Map) {
    this.map = map;
  }

  flyTo(view: { center: LngLatLike; zoom: number }) {
    this.map?.flyTo({ ...view, speed: 1.6 });
  }

  toggleLoop() {
    this.looping.update((looping) => !looping);
    if (this.looping()) {
      this.loop(this.conflent);
    }
  }

  private loop(view: { center: LngLatLike; zoom: number }) {
    if (!this.looping() || !this.map) {
      return;
    }
    this.map.once('moveend', () =>
      setTimeout(
        () => this.loop(view === this.conflent ? this.france : this.conflent),
        1500,
      ),
    );
    this.flyTo(view);
  }

  /** Compte les marqueurs dont la pointe (pin) ou le centre (cluster) n'est pas sur leur coordonnée. */
  private measure() {
    const map = this.map;
    if (!map || map.isMoving()) {
      return;
    }
    const container = map.getContainer().getBoundingClientRect();
    let misplaced = 0;
    map
      .getContainer()
      .querySelectorAll<HTMLElement>('[data-lng]')
      .forEach((element) => {
        const expected = map.project([
          Number(element.dataset['lng']),
          Number(element.dataset['lat']),
        ]);
        const rect = element.getBoundingClientRect();
        const x = rect.left + rect.width / 2 - container.left;
        const y = element.classList.contains('pin')
          ? rect.bottom - container.top
          : rect.top + rect.height / 2 - container.top;
        const isMisplaced = Math.hypot(x - expected.x, y - expected.y) > 6;
        element.classList.toggle('misplaced', isMisplaced);
        if (isMisplaced) {
          misplaced++;
        }
      });
    this.misplaced.set(misplaced);
  }
}
