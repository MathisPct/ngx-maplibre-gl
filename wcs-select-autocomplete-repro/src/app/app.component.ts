import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { WcsAngularModule } from 'wcs-angular';
import { SearchFormComponent } from './search-form.component';

/**
 * Composant A : crée le formulaire et choisit où afficher le composant B :
 * - dialog ouverte (vue mobile) : B est projeté dans une wcs-modal
 * - sinon (vue PC) : B est affiché directement dans la page
 * À chaque bascule, le @if détruit une instance de B et en crée une nouvelle.
 */
@Component({
  selector: 'app-root',
  imports: [JsonPipe, WcsAngularModule, SearchFormComponent],
  template: `
    <h1>wcs-select autocomplete : valeur perdue quand l'instance est recréée</h1>

    <wcs-button id="open-dialog" (click)="dialogOpen.set(true)">Ouvrir la dialog (vue mobile)</wcs-button>

    @if (dialogOpen()) {
      <wcs-modal [show]="true" [showCloseButton]="true" modal-trigger-controls-id="open-dialog" (wcsDialogClosed)="dialogOpen.set(false)">
        <span slot="header">Filtres (vue mobile)</span>
        <app-search-form [form]="form" />
        <wcs-button slot="actions" (click)="dialogOpen.set(false)">Voir les résultats</wcs-button>
      </wcs-modal>
    } @else {
      <h2>Vue PC</h2>
      <app-search-form [form]="form" />
    }

    <pre>form.value = {{ form.value | json }}</pre>
  `,
})
export class AppComponent {
  readonly dialogOpen = signal(false);
  readonly form = new FormGroup({
    station: new FormControl<string | null>(null),
  });
}
