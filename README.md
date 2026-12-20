# Service afdeling – desktop-app

Deze repository bevat de Windows desktop-app voor de **Service afdeling**-startpagina.
De app is een Electron-schil: hij opent de startpagina op de server
(standaard `https://meller.synology.me/service/`) in een eigen venster zonder adresbalk.
Is de server niet bereikbaar, dan toont hij de ingebouwde kopie uit `app/index.html`.

## Bestanden

| Bestand | Wat het doet |
| --- | --- |
| `app/index.html` | Ingebouwde kopie van de startpagina (reserve als de server onbereikbaar is) |
| `main.js` | Hoofdproces: venster, menu, instellingen, terugval naar de ingebouwde pagina |
| `preload.js` | Veilige brug tussen het instellingenvenster en het hoofdproces |
| `settings.html` | Instellingenvenster (menu **Bestand > Instellingen…**) om het serveradres te wijzigen |
| `package.json` | Afhankelijkheden, build-instellingen en npm-scripts |
| `installer/installer.nsi` | NSIS-script voor de Nederlandstalige Windows-installer |
| `build/icon.png` | App-icoon |

## Bouwen

Nodig: [Node.js](https://nodejs.org) 20 of nieuwer en [NSIS](https://nsis.sourceforge.io) (`makensis` in het PATH).
Op Linux: `sudo apt-get install nsis`.

```bash
npm install          # afhankelijkheden installeren
npm start            # app lokaal starten om te testen
npm run pack         # app verpakken naar dist/win-unpacked/ (electron-builder --win --dir)
npm run installer    # installer maken met makensis -DVERSION=1.0.0 installer/installer.nsi
npm run dist         # pack + installer in één keer
```

De installer komt in `dist/ServiceAfdeling-Setup-1.0.0.exe`.
Bij een nieuwe versie: pas `version` in `package.json` en `-DVERSION=` in het `installer`-script aan.
Alles in `dist/` en `node_modules/` is build-uitvoer en staat in `.gitignore`.

## Installeren

1. Dubbelklik op `ServiceAfdeling-Setup-1.0.0.exe`.
2. Windows SmartScreen kan waarschuwen omdat de installer niet ondertekend is:
   klik op **Meer informatie** en daarna op **Toch uitvoeren**.
3. Volg de stappen. Er zijn **geen beheerdersrechten** nodig.
   De app komt in `%LOCALAPPDATA%\Programs\Service afdeling` en krijgt een snelkoppeling in het Startmenu.

Verwijderen gaat via **Instellingen > Apps** in Windows of met `Verwijderen.exe` in de installatiemap.

### Serveradres wijzigen

Kies in de app **Bestand > Instellingen…**, vul het nieuwe adres in en klik op **Opslaan**.
De instelling wordt bewaard in `%APPDATA%\Service afdeling\instellingen.json`.
