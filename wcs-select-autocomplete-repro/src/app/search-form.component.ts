import { Component, input, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { WcsAngularModule } from 'wcs-angular';
import { searchStations, Station } from './stations';

let instanceCount = 0;

/**
 * Composant B : le formulaire, avec un wcs-select autocomplete en server-mode.
 * Il reçoit la même instance de FormGroup, qu'il soit affiché dans la dialog
 * (vue mobile) ou dans la page (vue PC).
 */
@Component({
  selector: 'app-search-form',
  imports: [ReactiveFormsModule, WcsAngularModule],
  template: `
    <p><small>Composant B – instance #{{ instanceId }}</small></p>
    <form [formGroup]="form()">
      <wcs-form-field>
        <wcs-label>Gare</wcs-label>
        <wcs-select
          formControlName="station"
          placeholder="Rechercher une gare"
          [autocomplete]="true"
          [serverMode]="true"
          (wcsFilterChange)="onFilterChange($event.detail.value, $event.detail.trigger)">
          @for (station of options(); track station.value) {
            <wcs-select-option [value]="station.value">{{ station.label }}</wcs-select-option>
          }
        </wcs-select>
      </wcs-form-field>
    </form>
  `,
})
export class SearchFormComponent {
  readonly form = input.required<FormGroup>();
  readonly options = signal<Station[]>([]);
  readonly instanceId = ++instanceCount;

  constructor() {
    // Options par défaut (les 5 premiers résultats), comme le conseille la doc WCS du server-mode.
    console.log(`[B#${this.instanceId}] création, chargement des options par défaut`);
    this.search('');
  }

  onFilterChange(value: string | number | null | undefined, trigger: string): void {
    console.log(`[B#${this.instanceId}] wcsFilterChange`, { value, trigger });
    this.search(String(value ?? ''));
  }

  private search(filter: string): void {
    searchStations(filter).then((stations) => this.options.set(stations));
  }
}
