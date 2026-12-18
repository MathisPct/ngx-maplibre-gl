import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { WcsAngularModule } from 'wcs-angular';
import { eventLog } from './event-log';
import { SearchFormComponent } from './search-form.component';
import { Station } from './stations';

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
    <h1>wcs-select autocomplete : wcsFilterChange « input » émis sur un changement de valeur par le code</h1>

    <div class="actions">
      <wcs-button id="open-dialog" (click)="dialogOpen.set(true)">Ouvrir la dialog (vue mobile)</wcs-button>
      <wcs-button id="set-lyon" mode="stroked" (click)="setLyon()">setValue(Lyon) par le code</wcs-button>
    </div>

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

    <pre id="form-value">form.value = {{ form.value | json }}</pre>

    <h2>Journal des wcsFilterChange</h2>
    <wcs-button mode="clear" size="s" (click)="eventLog.set([])">Vider le journal</wcs-button>
    <ol id="event-log">
      @for (line of eventLog(); track $index) {
        <li>{{ line }}</li>
      }
    </ol>
  `,
})
export class AppComponent {
  protected readonly eventLog = eventLog;
  readonly dialogOpen = signal(false);
  readonly form = new FormGroup({
    station: new FormControl<Station | null>(null),
  });

  /** Simule un bouton « Me localiser » qui renseigne la valeur par le code. */
  setLyon(): void {
    this.form.controls.station.setValue({ value: 'lyon', label: 'Lyon' });
  }
}
