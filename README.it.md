# BeadPix

[![CI](https://github.com/saturnhati/beadpix/actions/workflows/ci.yml/badge.svg)](https://github.com/saturnhati/beadpix/actions/workflows/ci.yml)

Editor desktop di pixel art per perline a fusione. Disegni su una griglia di
perline, crei template riutilizzabili e ricalchi un'immagine di riferimento.
Conti le perline necessarie ed esporti il risultato in PNG o in un backup JSON.

**Demo live:** https://beadpix.saturnhati.com (browser desktop; sui telefoni appare un avviso).

[English](README.md)

## Funzionalità

- **Editor a griglia**: penna, gomma, riempimento, contagocce, selezione
  rettangolare con sposta/copia/taglia/incolla, annulla/ripeti e svuota.
- **Template e design**: i template sono mappe di perline riutilizzabili; un
  design può nascere vuoto o da un template, mantenendone la forma bloccata.
- **Ricalco immagine**: carica un'immagine di riferimento e spostala,
  ingrandiscila o rendila più trasparente sotto la griglia. Adattala alla griglia
  o bloccala a un pixel immagine per perlina.
- **Palette Artkal serie C**: 48 colori con hex reali; aggiungi, modifica o
  elimina colori e filtra la palette per marca.
- **Interfaccia italiana e inglese**: l'app segue la lingua del browser e ricorda
  la scelta; si cambia con i pulsanti IT / EN nella barra in alto.
- **Conteggio perline**: totali per colore più le celle ancora da colorare.
- **Export PNG**: immagine pulita, senza griglia né immagine di ricalco.
- **Backup JSON**: esporta e reimporta l'intero stato (colori, template,
  design).
- **Salvataggio automatico**: ogni modifica finisce nel `localStorage`
  dell'app.

## Compatibilità e marchi

BeadPix è pensato per perline a fusione da 5 mm e include la palette Artkal
serie C. Le perline Hama hanno lo stesso passo da 5 mm, ma i codici mostrati
sono Artkal.

BeadPix è un progetto indipendente, non affiliato né approvato da Hama, Malte
Haaning Plastic A/S, Artkal o Perler. I nomi dei marchi indicano solo
compatibilità.

## Download

Le app pronte sono nella [release più recente](https://github.com/saturnhati/beadpix/releases/latest).

- **macOS**: `.zip` per Apple Silicon o Intel. Scompattalo, trascina `BeadPix.app` in Applicazioni, poi consentila in Impostazioni di Sistema > Privacy e sicurezza. Lo ZIP include `README.txt` con tutti i passaggi.
- **Windows**: installer `.exe`. SmartScreen può avvisare; scegli Ulteriori informazioni poi Esegui comunque.
- **Linux**: `.AppImage`; rendilo eseguibile con `chmod +x`.

## Requisiti

- Node.js 22.12+ (Electron 41)
- npm
- macOS, Windows o Linux

## Avvio

```bash
git clone https://github.com/saturnhati/beadpix.git
cd beadpix
npm install
npm start
```

`npm start` esegue `electron .`; non ci sono build step né bundler.

## Build

```bash
npm run dist:mac
npm run dist:win
npm run dist:linux
```

Installer e archivi finiscono in `dist/`. Le build macOS e Windows non sono firmate.

## Dove finiscono i tuoi lavori

Tutto lo stato vive nel `localStorage` del renderer Electron con chiave
`beadpix:v1`.

### Cartelle del profilo

- macOS: `~/Library/Application Support/BeadPix`
- Windows: `%APPDATA%\BeadPix`
- Linux: `~/.config/BeadPix`

Cancellare i dati dell'app o la cartella del profilo elimina template e design.
Usa **Esporta** per scaricare un file `beadpix-backup.json` e **Importa** per
ripristinarlo; fallo prima di reinstallare o spostare l'app su un altro computer.

## Uso dell'editor

1. Crea un **template** con il `+` nel pannello *Template*, oppure un **design**
   con il `+` nel pannello *Design*.
2. Scegli un colore dalla palette e disegna sulla tela. In un template la penna
   segna le celle "da colorare"; in un design dipinge il colore selezionato.
3. Apri un template e premi `▸` per iniziare un design da lì; le celle del
   template restano bloccate, così la forma non si può alterare.
4. Usa **Tracing** per caricare un'immagine di riferimento e allinearla sotto la
   griglia.
5. Premi **Conteggio** per l'elenco delle perline, **PNG** per un'immagine,
   **Esporta** per un backup JSON.
6. Premi **Salva** per memorizzare il documento corrente (il campo del nome è
   modificabile).

Le griglie arrivano fino a 200 x 200 perline. Lo zoom va dal 25% al 400%; `#`
mostra o nasconde la griglia.

### Mouse e tastiera

- Tasto destro su una cella per prenderne il colore.
- Doppio clic o tasto destro su un campione per modificare quel colore.
- `Cmd/Ctrl+C` o `Cmd/Ctrl+X` per copiare o tagliare la selezione.
- `Cmd/Ctrl+V` per incollare e `Esc` per annullare.
- Rotella del mouse per lo zoom dell'immagine ricalcata. Trascina con *Sposta*
  per spostarla.

## Struttura del progetto

```
main.js           processo principale Electron (finestra)
src/index.html    markup dell'interfaccia
src/style.css     stili
src/js/palette.js palette Artkal e marche
src/js/core.js    helper puri (uid, linee, conversione griglia)
src/js/store.js   localStorage e migrazioni
src/js/history.js snapshot undo/redo
src/js/modals.js  modali prompt e conferme
src/js/io.js      export/import JSON e PNG
src/js/i18n.js    stringhe IT/EN e switch lingua
src/js/views.js   rendering toolbar, palette e liste
src/js/renderer.js rendering della tela
src/js/app.js     orchestrazione editor (stato, eventi, azioni)
```

`package.json` contiene le dipendenze di sviluppo Electron, la configurazione
di build e lo script `start`.

## Test e lint

```bash
npm install
npx playwright install chromium
npm test
npm run lint
```

I test Playwright usano il renderer web con un server statico locale sulla porta
4174. Coprono avvio, disegno, undo/redo, riempimento, svuotamento, template →
design, rilevamento lingua e switch IT/EN, migrazione del vecchio store,
collegamento design/template, migrazione palette, export JSON e PNG, import JSON
e file non validi. GitHub Actions esegue lint e test a ogni push e pull request.

## Limiti noti

- Le build macOS e Windows non sono firmate: il sistema può avvisare al primo avvio.
- `src/js/app.js` resta l'orchestratore; resta la pulizia dei selettori CSS
  legacy.
- Lo stato è legato al profilo dell'app, quindi i backup sono l'unico formato
  portabile.

## Licenza

[MIT](LICENSE) Copyright (c) 2026 saturnhati

Font inclusi: VT323 e Press Start 2P, SIL Open Font License (vedi `src/fonts`).
