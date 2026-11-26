# Colecția Bruno

Colecția are cererile din ghiduri, pregătite pentru rulare pe [sandbox-ul eSM](../../docs/glossary.md#sandbox), cu cheia privată a aplicației. Testele fiecărei cereri verifică statusul HTTP și, la erori, codul de eroare eSM din extensia `urn:esm:error-code`. Fără înrolare, aceleași cereri se trimit din Consola liberă a paginii „Simulatorul”, care rulează în browser; colecția Bruno rulează numai pe sandbox.

## Instalarea

Colecția se deschide în [Bruno](https://www.usebruno.com/), cu „Open Collection” pe folderul `bruno/esm-integrare`.

Scripturile colecției semnează `client_assertion`, citesc cheia privată și calculează [cheia slotului (`slotKey`)](../../docs/glossary.md#slotkey). Din acest motiv rulează numai în modul Developer, ales în setările colecției: „Script”, „JavaScript Sandbox”, opțiunea „Developer Mode”. În modul Safe, prima cerere se oprește cu un mesaj care indică modul necesar.

## Fișierul `.env`

Fișierul [`.env.example`](.env.example) se copiază în `.env`, în același folder. `.env` nu se adaugă în git. `SANDBOX_PRIVATE_KEY_PATH` primește calea cheii private a [aplicației](../../docs/glossary.md#aplicație), absolută sau relativă la acest folder, niciodată cheia privată însăși. Fără cale, colecția nu obține token, iar fiecare cerere se oprește cu un mesaj despre variabila lipsă.

## Mediul `sandbox`

Marcajele `<...>` din [`environments/sandbox.bru`](environments/sandbox.bru) se înlocuiesc cu datele de conectare din portalul eFurnizori (`<API_BASE_URL>`, `<TOKEN_URL>`, `<CLIENT_ID>`). Celelalte marcaje primesc datele de test ale sandbox-ului: medicul, [programul medicului (Schedule)](../../docs/glossary.md#programul-medicului-schedule) acordat aplicației, sala, serviciul (`serviceId` și `serviceName`, numele trimis ca text la creare) și CID-ul pacientului de test. `otherScheduleId` primește un Schedule neacordat aplicației, pentru cererea care primește `403`. `bookingReferencePrefix` primește prefixul [referințelor proprii](../../docs/glossary.md#referința-proprie), afișat în portalul eFurnizori la datele de conectare.

Colecția publică o [fereastră](../../docs/glossary.md#fereastră-publicată) de test. Ziua ei este prima zi de luni aflată la cel puțin două zile după data curentă. Pentru altă zi, `windowDay` primește data în forma `AAAA-LL-ZZ`.

## Ordinea de rulare

Folderele urmează ordinea ghidurilor. Dacă o cerere depinde de una anterioară care nu a rulat, Bruno nu o rulează și afișează în consolă un mesaj cu numele cererii anterioare.

Colecția rulează întreagă cu „Run” sau pe foldere, de la `01` la `10`, în ordine. Cererea `02 Program si sloturi / 04 Sloturi libere` publică fereastra de test dacă aceasta nu are încă sloturi libere și salvează sloturile folosite de folderele `04`–`07`.

O rulare completă creează [programări](../../docs/glossary.md#programare) în primele sloturi libere din fereastra de test, apoi le anulează și retrage fereastra. O rulare întreruptă lasă fereastra publicată; cererea `07 Mod offline / 08 Retragere fereastra de test` o retrage.

Folderul `10 Informativ` raportează [programări informative](../../docs/glossary.md#programare-informativă) la medicul din `informativePractitionerId`, în sala din `informativeLocationId`, aleși dintre medicii și sălile agenției. `informativeServiceName` este obligatoriu. Ora din `informativeFrom` este în orarul medicului, pentru ca programarea să fie înregistrată, iar ora din `informativeOutsideFrom` în afara lui, pentru refuzul `422 outside-working-hours`. Dacă orarul medicului de test este altul, cele două valori din `sandbox.bru` se schimbă. Fiecare rulare lasă pe sandbox o programare viitoare și una trecută, marcată `noshow`.
