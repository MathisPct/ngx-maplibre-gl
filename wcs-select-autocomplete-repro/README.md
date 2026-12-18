# Repro : `wcs-select` autocomplete (server-mode) n'affiche plus la valeur quand il est recréé

Versions : `wcs-core` / `wcs-angular` **7.8.1**, Angular 20, formulaires réactifs (Formly n'est pas nécessaire pour reproduire).

## Structure

- **Composant A** (`src/app/app.component.ts`) : crée le `FormGroup` et choisit où afficher le composant B avec un `@if` :
  - dialog ouverte (vue mobile) : B est dans une `wcs-modal`, avec une croix et un bouton « Voir les résultats » qui ferment la dialog ;
  - sinon (vue PC) : B est affiché directement dans la page.

  Chaque bascule **détruit l'instance de B et en crée une nouvelle**, qui reçoit le même `FormGroup`.
- **Composant B** (`src/app/search-form.component.ts`) : un `wcs-select` en `autocomplete` + `server-mode`, branché sur `formControlName`. Les options viennent d'un faux back-end (`src/app/stations.ts`) qui répond en 300 ms et renvoie les 5 premières gares correspondant au filtre. Sans filtre, il renvoie Bordeaux, Brest, Dijon, Grenoble et Lille.

## Étapes

1. Cliquer sur **« Ouvrir la dialog (vue mobile) »**.
2. Taper `Mar` dans le select, puis choisir **Marseille** : la valeur s'affiche.
3. Fermer la dialog avec la croix ou **« Voir les résultats »**.
4. **Bug** : en vue PC, le select est vide, alors que `form.value.station === "marseille"` (affiché sous le bouton) et que `wcsSelect.value === "marseille"`.
5. Rouvrir la dialog : le select est toujours vide.

Cas de contrôle : refaire les mêmes étapes en choisissant **Bordeaux** (`Bor`), qui fait partie des options par défaut. La valeur reste affichée après chaque recréation.

## Résultat attendu

Le `wcs-select` recréé affiche « Marseille », c'est-à-dire la valeur reçue du `FormControl` par `writeValue`.

## Analyse

- Quand le nouveau `wcs-select` se charge, `componentDidLoad` appelle `updateSelectedValue(this.value)`.
- Aucun `wcs-select-option` ne correspond à `marseille`, puisque la nouvelle instance n'a que les options par défaut. En `server-mode`, le composant fait alors `setAutocompleteValue('')` et `displayText = ''`.
- Il émet aussi `wcsFilterChange` avec `{ value: '', trigger: 'input' }`, alors que l'utilisateur n'a rien tapé (voir la console).
- Ensuite, `onSlotchange` relance la recherche de la valeur, mais seulement parmi les options présentes. Si l'option sélectionnée n'en fait pas partie, le libellé n'est jamais restauré.
- En vue PC, l'instance n'est pas recréée, donc le libellé reste affiché.

La console affiche les `wcsFilterChange` reçus par chaque instance de B (`[B#n]`).

## Lancer en local

```bash
npm install
npm start
```
