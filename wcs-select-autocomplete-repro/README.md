# Repro : `wcs-select` émet `wcsFilterChange` avec `trigger: 'input'` quand la valeur change par le code

Versions : `wcs-core` / `wcs-angular` **7.8.1**, Angular 20, formulaires réactifs.

En `autocomplete` + `server-mode`, quand la valeur du `wcs-select` est modifiée **par le code** (`writeValue` d'Angular) et que l'option correspondante n'est pas encore dans le DOM, le composant :

1. vide le texte de l'autocomplete ;
2. émet `wcsFilterChange` avec `{ value: '', trigger: 'input' }`.

Rien ne distingue alors cet événement d'un utilisateur qui vide le champ. Une application qui efface la sélection sur « filtre vide saisi par l'utilisateur » perd donc la valeur.

## Structure

- **Composant A** (`src/app/app.component.ts`) : crée le `FormGroup` et choisit où afficher le composant B avec un `@if` :
  - dialog ouverte (vue mobile) : B est dans une `wcs-modal` ;
  - sinon (vue PC) : B est affiché directement dans la page.

  Chaque bascule **détruit l'instance de B et en crée une nouvelle**, qui reçoit le même `FormGroup`. A propose aussi un bouton **« setValue(Lyon) par le code »**, qui simule un bouton « Me localiser ».
- **Composant B** (`src/app/search-form.component.ts`) : un `wcs-select` en `autocomplete` + `server-mode`. La valeur est un objet `{ value, label }`. Les résultats viennent d'un faux back-end (`src/app/stations.ts`). L'option de la valeur sélectionnée est **toujours rendue**, même hors des résultats. Sur `wcsFilterChange` avec `trigger: 'input'` et un filtre vide, B efface la sélection (`setValue(null)`), comme le ferait une appli où « vider le champ » efface la valeur.
- Un journal affiche chaque `wcsFilterChange` reçu, avec le nombre de `wcs-select-option` présents dans le DOM et si le focus est dans le select.

## Scénario 1 : recréation du composant

1. Cliquer sur **« Ouvrir la dialog (vue mobile) »**.
2. Taper `Mar`, puis choisir **Marseille**.
3. Fermer la dialog avec la croix ou **« Voir les résultats »**.

**Résultat :** le champ est vide et `form.value.station === null`. Le journal montre :

```
B#3 wcsFilterChange { value: "", trigger: "input" } — options dans le DOM : 0, focus dans le select : non
B#3   → filtre vide avec trigger "input" : setValue(null)
```

## Scénario 2 : `setValue` par le code, sans recréation

1. Recharger la page.
2. En vue PC, taper `Lil` sans rien choisir.
3. Cliquer sur **« setValue(Lyon) par le code »**.

**Résultat :** le champ est vide et `form.value.station === null`. Le journal montre :

```
B#1 wcsFilterChange { value: "", trigger: "input" } — options dans le DOM : 1, focus dans le select : non
B#1   → filtre vide avec trigger "input" : setValue(null)
```

## Résultat attendu

Un changement de valeur fait par le code ne devrait pas émettre `wcsFilterChange` avec `trigger: 'input'`. Il pourrait ne rien émettre, ou utiliser un autre `trigger`. Si la valeur n'est pas effacée entre-temps, le `wcs-select` affiche déjà correctement le libellé dès que l'option arrive dans le DOM.

## Analyse

Pile d'appels relevée dans le scénario 1 (du plus récent au plus ancien) :

```
Select.setAutocompleteValue
Select.updateSelectedValue
Select.onValueChangeHandler      ← @Watch('value')
setValue / HostElement.set value
SelectValueAccessor.writeValue   ← wcs-angular
setUpControl / FormControlDirective.ngOnChanges
```

- `writeValue` donne la valeur au `wcs-select` pendant la détection de changements de B. À ce moment-là, l'option de la valeur n'est pas encore rendue : le `@if` qui la crée passe juste après, dans le même cycle.
- Le watcher `value` appelle `updateSelectedValue`, qui ne trouve pas l'option. En `server-mode`, il appelle alors `setAutocompleteValue('', false, false, shouldEmitFilterChangeEvent)` **sans préciser le `trigger`**. Le `trigger` prend donc sa valeur par défaut, `'input'`.
- L'événement n'est émis que si le texte de l'autocomplete change. Il part donc à la création d'une nouvelle instance (texte initial `undefined`), ou si l'utilisateur avait commencé à taper (scénario 2).
- Les `{ value: "", trigger: "input" }` émis au premier affichage, quand la valeur est encore `null`, sont sans conséquence ici.

## Contournement côté application

Ne traiter un filtre vide comme un effacement que si le focus est dans le select :

```ts
const userIsTyping = (event.target as HTMLElement).matches(':focus-within');
if (!query && !userIsTyping) {
  return;
}
```

## Lancer en local

```bash
npm install
npm start
```
