import { bootstrapApplication } from '@angular/platform-browser';
import { defineCustomElements } from 'wcs-core/loader';
import { AppComponent } from './app/app.component';

defineCustomElements();

bootstrapApplication(AppComponent).catch((err) => console.error(err));
