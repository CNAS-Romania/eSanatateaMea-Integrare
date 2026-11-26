# Istoricul versiunilor

Formatul urmează [Keep a Changelog](https://keepachangelog.com/ro/1.1.0/). Versiunile documentației corespund versiunii contractului (`urn:esm:feed-contract`).

## [v1] - Nepublicat

Prima versiune publică (v1).

- `code-systems/specialties.json` are lista oficială a eSM, cu cele 45 de specialități, codul și denumirea fiind scrise exact ca în eSM. Simulatorul folosește aceleași coduri.
- Dreptul `manage` și scope-ul `fhir.manage` nu mai fac parte din contract: prin API se anulează numai programările făcute de aplicație.
- Acordul nu mai are moduri de lucru, iar eroarea `mode-mismatch` a fost scoasă. Orice aplicație înrolată programează prin API, retrimite programările făcute offline și raportează programări informative, în limita drepturilor primite pe programul medicului. Ghidul pentru programările făcute offline se numește „Modul offline”.
- Simulatorul rulează în paginile documentației, fără înrolare și fără instalare, cu un token demo emis de pagină.
- Clientul Java de referință, simulatorul Java și perechea de chei demo nu mai fac parte din repo. Repo-ul nu are nicio cheie privată, iar livrabilele se construiesc numai după ce o scanare a întregului repo confirmă asta.
- Pagina Simulatorul arată diagrama de secvență a scenariului, sloturile ferestrei și programările văzute de agenție în eSM; pașii rulați se păstrează la reîncărcare și se pot salva ca fișier JSON.
- Pagina de limite nu mai există: valorile numerice stau în Referință și în ghidurile care le folosesc.
- Colecția Bruno rulează pe sandbox, cu cheia privată a aplicației; nu mai are mediul și cererile pentru simulator.
- Endpoint-ul de control `POST /sandbox/control/faults/fail-next` al simulatorului produce `502 upstream-unavailable` sau `500 internal-error` la următoarea cerere care corespunde filtrului.
- Endpoint-ul de control `POST /sandbox/control/identity/freshness?state=degraded` al simulatorului marchează datele de identitate ca neactualizate la timp, iar `state=fresh` le readuce la zi. Simulatorul produce `meta.lastUpdated` pe datele de identitate, iar resursele lor au codurile serviciilor, valorile implicite ale sălii, `telecom` și rolul încheiat al medicului, ca în eSM.
- La jurnalul de evenimente, pentru `_count` mai mic decât 1, eSM folosește valoarea implicită.
- La crearea unei programări, `422 profile-validation` apare și când hold-ul aparține programului altui medic decât cel al slotului din `slot`.

### Alinierea cu implementarea

- Referința proprie începe cu prefixul aplicației, `bookingReferencePrefix` din portalul eFurnizori. O referință fără prefix sau în alt format primește `422 profile-validation`, la creare, la `$hold` și în lotul informativ.
- O referință proprie deja folosită primește la creare `409 booking-reference-used`, nu `409 slot-taken`.
- `$hold` primește opțional un `Parameters` cu `bookingReference`; un `slot-taken` primit astfel intră în raportul de conflicte, iar intrarea poate fi fără referința câștigătoare. Raportul are extensia `urn:esm:ext:replay-received-at`.
- `urn:esm:winning-booking-reference` apare doar când slotul este ocupat de o programare a aplicației.
- La creare, intervalul care nu este al slotului din hold și mai multe `slot` primesc `422 profile-validation`; `window-invalid` privește doar ferestrele, iar `diagnostics` descrie motivul fără cod.
- Retragerea ferestrei altei aplicații primește `403`, iar o fereastră care începe după ultima zi a intervalului de citire primește `422 window-invalid`.
- `_count` mai mic decât 1 primește `400 invalid-search-parameter` la căutările de `Schedule`, `Slot`, `Appointment` și la raportul de conflicte; `schedule` care nu este UUID primește tot `400`.
- Sloturile libere care au început nu mai apar în căutare; `_lastUpdated=gt` exclude momentul dat; la căutarea după `_lastUpdated`, `next` apare după orice pagină plină.
- `Appointment.slot` are `Slot/{slotKey}` la programările create pe un hold.
- Specialitatea din `PractitionerRole` și `HealthcareService` are și codul din `specialties.json`, sub `urn:esm:internal:specialty-code`; serviciile au, când există, codul sub `urn:esm:internal:service-code`. `HealthcareService` poate avea `urn:esm:ext:default-slot-duration` și `urn:esm:ext:default-max-bookings`.
- `Practitioner` nu mai are `telecom`.
- Datele de identitate au `meta.lastUpdated` și, când actualizarea a întârziat, antetul `X-ESM-Identity-Freshness: degraded` și `identity-freshness-degraded`.
- Reprogramarea din eSM: `appointment.cancelled` pe programarea veche, apoi `appointment.rescheduled` pe cea nouă, cu extensia `urn:esm:ext:replaces`; programarea făcută de aplicație își păstrează referința.
- O intrare a lotului informativ poate primi `500 internal-error`; programarea poate fi totuși înregistrată, deci aplicația o caută după referință înainte să o retrimită.
- Capturile 18 și 19 din `examples/fhir/` au fost redenumite `18-appointment-create-replay.json` și `19-conflict-report.json`.
- O programare făcută direct în sistemul agenției se raportează ca programare informativă și într-o fereastră publicată, dacă medicul este liber la acea oră.
- `422 too-far-in-past` apare numai în lotul informativ, pentru o programare care începe cu mai mult de 7 zile înainte de primirea lotului.
- Intrarea în plus din căutările de identitate, la datele întârziate, are `issue.severity` = `information` și `search.mode` = `outcome`.
- Sistemele `urn:esm:internal:medical-grade` și `urn:esm:internal:specialty-code` au coduri stabile din nomenclatoare; celelalte sisteme `urn:esm:internal:` au ID-uri tehnice.
- Documentația are pagina „Termeni”, cu termenii integrării.
