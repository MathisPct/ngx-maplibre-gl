import { bootstrapApplication } from '@angular/platform-browser';
import { provideMaplibreWorker } from '@maplibre/ngx-maplibre-gl/config';
import { DemoComponent } from './demo';

bootstrapApplication(DemoComponent, {
  providers: [provideMaplibreWorker('maplibre-gl-worker.mjs')],
}).catch((err) => console.error(err));
