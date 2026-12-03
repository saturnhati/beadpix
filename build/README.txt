BeadPix - first launch / primo avvio

Grazie per aver scaricato BeadPix.
Thanks for downloading BeadPix.

============================================================
macOS
============================================================

1. Trascina BeadPix.app nella cartella Applicazioni.
   Drag BeadPix.app into the Applications folder.

2. Prova ad aprirla. Se macOS dice che Apple non ha potuto verificarla:
   Try to open it. If macOS says Apple could not verify the app:

   a. Apri Impostazioni di Sistema > Privacy e sicurezza.
      Open System Settings > Privacy & Security.

   b. Scorri fino alla sezione Sicurezza e clicca "Apri comunque" accanto a BeadPix.
      Scroll to the Security section and click "Open Anyway" next to BeadPix.

   c. Autentica e conferma "Apri comunque".
      Authenticate and confirm "Open Anyway".

   In alternativa, dal Terminale / Alternatively, from Terminal:

   xattr -dr com.apple.quarantine "/Applications/BeadPix.app"
   open "/Applications/BeadPix.app"

L'app non e' notarizzata: l'avviso e' normale e non indica malware.
The app is not notarized: the warning is expected and does not mean malware.

Se macOS dice che l'app e' danneggiata / If macOS says the app is damaged:

   codesign --verify --deep --strict "/Applications/BeadPix.app"
   xattr -cr "/Applications/BeadPix.app"

============================================================
Windows
============================================================

1. Esegui l'installer BeadPix-*-win-x64.exe.
   Run the BeadPix-*-win-x64.exe installer.
2. Se SmartScreen avvisa, scegli "Ulteriori informazioni" > "Esegui comunque".
   If SmartScreen warns, choose "More info" > "Run anyway".

============================================================
Linux
============================================================

1. Rendi eseguibile l'AppImage:
   Make the AppImage executable:

   chmod +x BeadPix-*-linux-*.AppImage

2. Avvialo / Run it:

   ./BeadPix-*-linux-*.AppImage

============================================================
Link
============================================================

Demo:    https://beadpix.saturnhati.com
Source:  https://github.com/saturnhati/beadpix
License: MIT

BeadPix is an independent project, not affiliated with Hama, Artkal or Perler.

============================================================
Licenza / License
============================================================

BeadPix è distribuito con licenza MIT.
BeadPix is released under the MIT License.

Il testo completo è nel file LICENSE incluso nell'app (Resources/LICENSE)
e nel repository: https://github.com/saturnhati/beadpix

I font Press Start 2P e VT323 sono inclusi con licenza SIL Open Font
License 1.1; i testi sono in src/fonts/OFL-*.txt.
