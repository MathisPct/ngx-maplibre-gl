import { Component, input, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { WcsAngularModule } from 'wcs-angular';
import type { SelectFilterChangeEventDetail } from 'wcs-core';
import { log } from './event-log';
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
    @let selected = selectedStation();
    <p><small>Composant B – instance #{{ instanceId }}</small></p>
    <form [formGroup]="form()">
      <wcs-form-field>
        <wcs-label>Gare</wcs-label>
        <wcs-select
          formControlName="station"
          placeholder="Rechercher une gare"
          [autocomplete]="true"
          [serverMode]="true"
          (wcsFilterChange)="onFilterChange($event)">
          <!-- L'option de la valeur sélectionnée est toujours rendue, même hors des résultats -->
          @if (selected) {
            <wcs-select-option [value]="selected">{{ selected.label }}</wcs-select-option>
          }
          @for (station of results(); track station.value) {
            @if (station.value !== selected?.value) {
              <wcs-select-option [value]="station">{{ station.label }}</wcs-select-option>
            }
          }
        </wcs-select>
      </wcs-form-field>
    </form>
  `,
})
export class SearchFormComponent {
  readonly form = input.required<FormGroup>();
  readonly results = signal<Station[]>([]);
  readonly instanceId = ++instanceCount;

  selectedStation(): Station | null {
    return this.form().value.station ?? null;
  }

  onFilterChange(event: CustomEvent<SelectFilterChangeEventDetail>): void {
    const { value, trigger } = event.detail;
    const select = event.target as HTMLElement;
    const optionCount = select.querySelectorAll('wcs-select-option').length;
    const focused = select.matches(':focus-within');
    log(
      `B#${this.instanceId} wcsFilterChange { value: "${value}", trigger: "${trigger}" }` +
        ` — options dans le DOM : ${optionCount}, focus dans le select : ${focused ? 'oui' : 'non'}`,
    );

    if (trigger !== 'input') {
      return;
    }
    const query = String(value ?? '').trim();

    // Comportement voulu : si l'utilisateur vide le champ, on efface la sélection.
    const control = this.form().controls['station'];
    if (!query && control.value) {
      log(`B#${this.instanceId}   → filtre vide avec trigger "input" : setValue(null)`);
      control.setValue(null);
    }

    searchStations(query).then((stations) => this.results.set(stations));
  }
}
