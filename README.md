# Integrare eSănătateaMea (eSM)

Resurse pentru furnizorii de servicii medicale și echipele tehnice care integrează sistemele de programări cu platforma eSănătateaMea (eSM).

[![Documentație online](https://img.shields.io/badge/documenta%C8%9Bie-online-2ea44f)](https://cnas-romania.github.io/eSanatateaMea-Integrare/)
[![FHIR R4](https://img.shields.io/badge/FHIR-R4-blue)](https://hl7.org/fhir/R4/)
[![Sandbox](https://img.shields.io/badge/mediu-sandbox-orange)](https://cnas-romania.github.io/eSanatateaMea-Integrare/)

> **Începeți aici:** [Documentația eSM](https://cnas-romania.github.io/eSanatateaMea-Integrare/) · [Înrolare și autentificare](docs/onboarding.html) · [Referință API](docs/reference.html)

## Despre integrare

Acest repository este destinat **utilizatorilor terți ai integrării**: furnizori medicali, integratori și echipele care dezvoltă sau configurează aplicațiile conectate la eSM. Include ghiduri, exemple de mesaje FHIR R4 și o colecție Bruno pentru testare pe sandbox.

Materialele acoperă autentificarea aplicației, identificarea medicilor și programelor, publicarea ferestrelor, căutarea sloturilor, rezervarea și anularea programărilor, sincronizarea modificărilor și raportarea programărilor informative.

## Parcurs recomandat

1. **Înțelegeți integrarea:** parcurgeți [ghidul de început](docs/getting-started.html) și [glosarul](docs/glossary.html).
2. **Înrolați aplicația:** urmați pașii din [ghidul de înrolare și autentificare](docs/onboarding.html). Obțineți datele de conectare și credențialele de test prin canalele oficiale eSM.
3. **Configurați accesul la sandbox:** utilizați valorile și datele de test atribuite aplicației; nu folosiți credențiale de producție.
4. **Rulați scenariile de test:** importați [colecția Bruno](bruno/esm-integrare/) și urmați [instrucțiunile de configurare și rulare](bruno/esm-integrare/README.md).
5. **Implementați fluxurile aplicației:** consultați [ghidurile tematice](docs/getting-started.html), [referința API](docs/reference.html) și [exemplele FHIR](examples/README.md).
6. **Validați integrarea:** testați comportamentul pe sandbox, inclusiv răspunsurile de eroare, idempotency, reluarea cererilor și sincronizarea, înainte de a solicita sau activa accesul operațional conform procedurilor eSM.

> Simulatorul interactiv din documentație permite explorarea scenariilor direct în browser, fără înrolare. Acesta este un instrument de învățare și nu înlocuiește testarea pe sandbox.

## Resurse

| Resursă | Pentru ce o folosiți |
|---|---|
| [Documentație online](https://cnas-romania.github.io/eSanatateaMea-Integrare/) | Ghiduri, referință, glosar și simulator |
| [Înrolare și autentificare](docs/onboarding.html) | Pregătirea aplicației și autentificarea către API |
| [Referință API](docs/reference.html) | Resurse, operații, parametri și răspunsuri |
| [Ghiduri de integrare](docs/getting-started.html) | Fluxuri de programare, sincronizare și operare |
| [Colecția Bruno](bruno/esm-integrare/) | Cereri API executabile pe sandbox |
| [Instrucțiunile Bruno](bruno/esm-integrare/README.md) | Configurarea mediului, cheia locală și ordinea scenariilor |
| [Exemple FHIR](examples/README.md) | Cereri și răspunsuri reprezentative |
| [Nomenclatoare eSM](code-systems/) | Coduri și valori utilizate în integrare |
| [Istoricul versiunilor](CHANGELOG.md) | Modificări ale contractului și documentației |

## Testarea cu Bruno

Colecția este configurată pentru **sandbox**, nu pentru producție. Pentru a o folosi:

- Instalați [Bruno](https://www.usebruno.com/) și deschideți folderul `bruno/esm-integrare`.
- Activați **Developer Mode** pentru scripturile colecției, conform instrucțiunilor Bruno.
- Configurați local mediul `sandbox` cu datele de conectare și datele de test ale aplicației.
- Configurați `SANDBOX_PRIVATE_KEY_PATH` în fișierul `.env` local, indicând calea către cheia PEM autorizată.
- Rulați folderele numerotate în ordine și consultați instrucțiunile colecției înainte de rularea completă.

Unele scenarii creează programări de test și publică o fereastră temporară. O rulare întreruptă poate necesita retragerea ferestrei; pașii sunt documentați în [README-ul colecției](bruno/esm-integrare/README.md).

## Securitatea credențialelor și a datelor

- Nu introduceți în repository și nu transmiteți prin issue-uri sau pull request-uri chei private, tokenuri, secrete, fișiere `.env` ori date personale.
- Păstrați cheia privată local și configurați numai calea ei în `.env`. Nu copiați cheia în fișierul de mediu.
- Folosiți date de test și credențiale de sandbox pentru exemple și teste.
- Nu folosiți date reale ale pacienților în simulator, exemple sau rapoarte de depanare.
- Dacă o credențială a fost expusă, solicitați revocarea/rotirea ei prin canalul oficial corespunzător; ștergerea fișierului din ultima versiune nu elimină expunerea din istoricul Git.

## Publicarea și accesul la documentație

Documentația publicată este disponibilă la:

**https://cnas-romania.github.io/eSanatateaMea-Integrare/**

Accesul la site și disponibilitatea GitHub Pages pot depinde de politicile organizației. Dacă pagina nu este disponibilă, consultați copiile HTML din directorul [`docs/`](docs/) sau contactați administratorul GitHub al organizației prin canalul intern.

## Suport

Pentru acces la sandbox, înrolarea aplicației, credențiale sau clarificări privind contractul API, utilizați canalele oficiale de suport eSM/eFurnizori disponibile organizației dumneavoastră. Nu publicați secrete, date personale sau detalii sensibile într-un issue public.

Pentru o solicitare de suport tehnic, includeți versiunea contractului, operația API, momentul aproximativ și identificatorii de corelare disponibili; eliminați tokenurile, datele personale și orice alt secret. Consultați [CHANGELOG.md](CHANGELOG.md) pentru versiunea și modificările relevante.

## Versiune

Documentația urmărește versiunea contractului eSM. Starea și modificările cunoscute sunt consemnate în [CHANGELOG.md](CHANGELOG.md). Exemplele din repository sunt demonstrative și pot conține date statice; verificați întotdeauna cerințele și valorile actuale din documentația oficială înainte de implementare.
