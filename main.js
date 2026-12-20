// Service afdeling – desktop-app (Electron)
// Opent de startpagina op de server in een eigen venster. Lukt dat niet
// (geen internet, server onbereikbaar), dan toont hij de ingebouwde kopie
// uit app/index.html. Het serveradres is aan te passen via Instellingen.
const { app, BrowserWindow, Menu, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

const STANDAARD_URL = 'https://meller.synology.me/service/';
const instellingenBestand = () => path.join(app.getPath('userData'), 'instellingen.json');

function leesInstellingen() {
  try {
    return { url: STANDAARD_URL, ...JSON.parse(fs.readFileSync(instellingenBestand(), 'utf8')) };
  } catch {
    return { url: STANDAARD_URL };
  }
}

function bewaarInstellingen(inst) {
  fs.mkdirSync(path.dirname(instellingenBestand()), { recursive: true });
  fs.writeFileSync(instellingenBestand(), JSON.stringify(inst, null, 2));
}

let hoofd = null;
let instVenster = null;

function laadStartpagina() {
  const { url } = leesInstellingen();
  hoofd.loadURL(url).catch(() => {
    hoofd.loadFile(path.join(__dirname, 'app', 'index.html'));
  });
}

function maakHoofdvenster() {
  hoofd = new BrowserWindow({
    width: 1100,
    height: 800,
    minWidth: 380,
    minHeight: 500,
    title: 'Service afdeling',
    backgroundColor: '#0f3d5e',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });

  // Links naar een andere site openen in de gewone browser.
  hoofd.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  hoofd.webContents.on('will-navigate', (e, url) => {
    if (/^(tel|mailto):/i.test(url)) { e.preventDefault(); shell.openExternal(url); }
  });
  hoofd.webContents.on('did-fail-load', (_e, code, _desc, url, isMain) => {
    if (isMain && code !== -3 && /^https?:/i.test(url)) {
      hoofd.loadFile(path.join(__dirname, 'app', 'index.html'));
    }
  });

  laadStartpagina();
}

function openInstellingen() {
  if (instVenster) { instVenster.focus(); return; }
  instVenster = new BrowserWindow({
    width: 520,
    height: 360,
    resizable: false,
    parent: hoofd,
    modal: true,
    title: 'Instellingen',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  instVenster.setMenu(null);
  instVenster.loadFile(path.join(__dirname, 'settings.html'));
  instVenster.on('closed', () => { instVenster = null; });
}

ipcMain.handle('instellingen:lees', () => ({ ...leesInstellingen(), standaard: STANDAARD_URL }));
ipcMain.handle('instellingen:bewaar', (_e, inst) => {
  const url = String(inst?.url || '').trim();
  if (!/^https?:\/\/\S+$/i.test(url)) return { ok: false, fout: 'Vul een adres in dat begint met https://' };
  bewaarInstellingen({ url });
  if (hoofd) laadStartpagina();
  return { ok: true };
});
ipcMain.handle('instellingen:sluit', () => { if (instVenster) instVenster.close(); });

function maakMenu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    {
      label: 'Bestand',
      submenu: [
        { label: 'Startpagina', accelerator: 'CmdOrCtrl+H', click: () => laadStartpagina() },
        { label: 'Instellingen…', accelerator: 'CmdOrCtrl+,', click: openInstellingen },
        { type: 'separator' },
        { label: 'Afsluiten', role: 'quit' },
      ],
    },
    {
      label: 'Beeld',
      submenu: [
        { label: 'Vernieuwen', role: 'reload' },
        { label: 'Terug', accelerator: 'Alt+Left', click: () => hoofd?.webContents.navigationHistory.goBack() },
        { type: 'separator' },
        { label: 'Inzoomen', role: 'zoomIn' },
        { label: 'Uitzoomen', role: 'zoomOut' },
        { label: 'Werkelijke grootte', role: 'resetZoom' },
        { type: 'separator' },
        { label: 'Volledig scherm', role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'Over Service afdeling',
          click: () => dialog.showMessageBox(hoofd, {
            type: 'info',
            title: 'Over Service afdeling',
            message: `Service afdeling ${app.getVersion()}`,
            detail: `Server: ${leesInstellingen().url}`,
          }),
        },
      ],
    },
  ]));
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (hoofd) { if (hoofd.isMinimized()) hoofd.restore(); hoofd.focus(); }
  });
  app.whenReady().then(() => {
    maakMenu();
    maakHoofdvenster();
  });
  app.on('window-all-closed', () => app.quit());
}
