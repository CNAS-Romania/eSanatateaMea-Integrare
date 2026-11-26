# Exemple

| Fișier | Conținut |
|---|---|
| [`fhir/`](fhir/) | Mesaje FHIR R4 complete, în forma în care [aplicația](../docs/glossary.md#aplicație) le trimite sau le primește |
| [`generate-client-assertion.sh`](generate-client-assertion.sh) | Generează `client_assertion` (JWT RS256, cu `kid`, amprenta cheii afișată în portalul eFurnizori) numai cu `openssl`, din identificatorul clientului, adresa endpoint-ului de token și cheia privată a aplicației |
| [`slot-key.sh`](slot-key.sh), [`slot-key.ps1`](slot-key.ps1) | Calculează [cheia ferestrei](../docs/glossary.md#cheia-ferestrei) și cheile sloturilor ei |

Răspunsurile din `fhir/` sunt capturi din simulatorul documentației, cu datele lui de test, iar cererile sunt cele care le-au produs. Toate folosesc [fereastra publicată](../docs/glossary.md#fereastră-publicată) de luni 2026-11-16, 10:00-12:00, a Dr. Ionescu.

| Fișier | Ce arată |
|---|---|
| `01-slot-window-put.json`, `02-slot-window-response.json` | Publicarea unei ferestre și răspunsul `201` |
| `03-slot-search-bundle.json` | [Sloturile](../docs/glossary.md#slot) libere ale ferestrei, înainte de programare |
| `04-hold-response.json` | Răspunsul la `$hold`, blocarea temporară a unui slot |
| `05-appointment-create.json`, `06-appointment-create-response.json` | Crearea [programării](../docs/glossary.md#programare) cu acel hold și răspunsul `201`; eSM alocă referința programării (`booking-reference`) |
| `07-appointment-cancel-patch.json`, `08-appointment-cancel-response.json` | Anularea cu `PATCH` și răspunsul `200` |
| `09-feed-bundle-history.json`, `10-feed-bundle-empty.json` | Jurnalul de evenimente (feed): lotul gol de la pornirea cu `cursor=now` (`10`), apoi lotul următor, cu evenimentele de publicare, creare și anulare (`09`); [cursorul](../docs/glossary.md#cursor) este semnul de carte din jurnal |
| `12-error-window-invalid.json` | Eroarea `window-invalid`, pentru o fereastră în afara orarului medicului |
| `17-info-window-retracted.json` | Retragerea unei ferestre care are programări confirmate |
| `22-hold-replay-request.json`, `18-appointment-create-replay.json`, `19-conflict-report.json` | Retrimiterea unei programări făcute în modul offline: blocarea cu referința proprie în corp, crearea cu aceeași referință și raportul de conflicte ([modul offline](../docs/guides/offline-mode.md)) |
| `23-error-booking-reference-used.json` | Eroarea `409 booking-reference-used`, la o programare nouă cu o [referință proprie](../docs/glossary.md#referința-proprie) deja folosită |
| `24-appointment-rescheduled.json` | Programarea nouă după ce pacientul și-a mutat programarea în aplicația eSM, cu extensia `urn:esm:ext:replaces` ([sincronizarea](../docs/guides/sync.md#reprogramarea-din-esm)) |
| `20-schedule-read.json`, `21-practitioner-search-bundle.json` | Citirea programului medicului (`Schedule`) și căutarea medicului după codul de parafă |

ID-urile programărilor și ale hold-urilor diferă la fiecare rulare, ca și referințele alocate de eSM: `BR-…` la o creare fără referință proprie, `ESM-…` pentru programările din aplicația eSM. Referințele proprii, `clinica-exemplu.CLEX-…`, încep cu prefixul aplicației demo, `clinica-exemplu.`; eSM refuză o referință proprie fără prefixul aplicației. Cheile ferestrei și ale sloturilor sunt calculate pentru intervalul din fiecare mesaj.
