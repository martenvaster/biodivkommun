# Biologisk mångfald – kommunal aktivitetskartläggning

Statisk prototyp för GitHub Pages: https://martenvaster.github.io/biodivkommun/

## Funktioner

- Sju kartläggningsområden med 32 grundfrågor, plus möjlighet att lägga till egna frågor.
- Gemensam svarsskala: 0 **Inte uppfyllt**, 1 **Delvis uppfyllt**, 2 **Uppfyllt till stor del**, 3 **Helt uppfyllt**, samt **Vet ej** och **Ej tillämpligt**.
- Relativ aktivitetsprofil per verksamhetsområde.
- **Se åtgärdsförslag** per område, med redigerbara förslag och möjlighet att lägga till nya.
- **Slumpa fram testresultat** för att prova resultat och åtgärdsdel.
- Export/import av JSON och export av svar till CSV.

## Så fungerar lagringen från version 1.4

Grundfrågor ligger i `index.html` och grundåtgärder i `actions.js`. De kan uppdateras via GitHub utan att användarens egna ändringar ska ersättas.

Webbplatsen lagrar i stället **bara användarens avvikelser** från grundfrågorna i `localStorage`, separat från svaren. När sidan öppnas byggs frågekatalogen upp med GitHubs aktuella grundversion och därefter läggs de lokala ändringarna ovanpå. Det går att:
- jämföra egna formuleringar med grundversionen under **Hantera frågor & data → Jämför med grundversion**;
- återställa enskilda frågetexter till grundversionen;
- spara och återställa lokala versionskopior;
- exportera hela kartläggningen som JSON för säkerhetskopiering.

Första gången version 1.4 öppnas på en webbläsare som redan använt den gamla prototypen görs en migrering. En separat kopia av den gamla lagringsposten behålls och kan exporteras under **Hantera frågor & data**.

**Begränsning:** All lagring sker fortfarande i den aktuella webbläsaren, inte i GitHub. Versionskopior i samma webbläsare försvinner också om webbplatsens data rensas. Använd export till JSON för en säker kopia. Inkognitoläge är olämpligt för redigeringar som ska sparas över tid.

## Publicera

`index.html`, `actions.js` och `persistence.js` måste ligga tillsammans i repositoryts rot. Aktivera GitHub Pages genom **Settings → Pages → Deploy from a branch → main / (root)**.

## Metod

Kartläggningen mäter aktiviteter, inte ekologisk effekt. Politisk styrning och övergripande organisation bedöms inte som egna kartläggningsområden utan används i åtgärdsförslagen för de olika verksamheterna.
