# Biologisk mångfald – kommunal aktivitetskartläggning

Första prototypen av en statisk webbapp för GitHub Pages. Ingen inloggning eller server krävs.

## Kom igång med GitHub Pages

1. Skapa ett nytt **public** GitHub-repository, exempelvis `biologisk-mangfald`.
2. Lägg filen `index.html` i repositoryts rot på grenen `main`.
3. Gå till **Settings → Pages**, välj **Deploy from a branch**, gren `main`, mapp `/ (root)` och spara.
4. Öppna webbplatsen på `https://DITT-GITHUB-NAMN.github.io/biologisk-mangfald/`.

Det går också att dubbelklicka på `index.html` för att testa den lokalt.

## Det som ingår

- Sju kartläggningsområden, sammanlagt 32 initiala aktiviteter.
- Bedömning 0–4 med områdesanpassade svarstexter, plus `Vet ej` och `Ej tillämpligt` som inte räknas som 0.
- Redigering av rubrik, beskrivning och samtliga fem poängsatta svarsalternativ.
- Möjlighet att lägga till, flytta och ta bort frågor samt redigera områdesrubriker.
- Automatiskt sparade svar och frågeändringar via webbläsarens `localStorage`.
- Export/import av hela kartläggningen som JSON och export av resultat som CSV.
- Relativ aktivitetsprofil per verksamhetsområde (normaliserat 0–100 %).

## Viktig begränsning för lagring

Ändringar lagras **enbart i den aktuella webbläsaren på den aktuella enheten**. De läggs **inte automatiskt** i GitHub-repositoryt och synkroniseras inte mellan personer. Privat läge, rensad webbplatsdata eller byte av webbläsare kan radera ändringarna. Använd därför **Exportera allt som JSON** för säkerhetskopiering. Importera samma fil på annan enhet för att fortsätta.

En senare version kan använda en molndatabas eller behörighetsstyrd serverlagring för gemensam kommunal kartläggning. Undvik att lägga in sekretessbelagd information i en offentlig GitHub Pages-app.

## Modellen

De två ursprungliga självskattningsområdena politisk styrning och övergripande organisation ingår inte i aktivitetskartläggningen. De ska i en senare fas användas som grund för systeminriktade åtgärdsförslag. Resultatet är en **relativ aktivitetsprofil**, inte ett mått på ekologisk effekt.

Fråge- och svarstexter är ett första arbetsutkast. De ska prövas och revideras gemensamt innan eventuell bred användning.
