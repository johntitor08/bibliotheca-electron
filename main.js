const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');

const CONFIG_PATH = path.join(app.getPath('userData'), 'firebase-config.json');

let mainWindow;

function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
      // Geçerli config: en az apiKey dolu olmalı
      if (cfg && cfg.apiKey) return cfg;
    }
  } catch (e) {}
  return null;
}

function saveConfig(cfg) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2), 'utf-8');
}

function createWindow(page) {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#0d0c0a',
    titleBarStyle: 'hiddenInset',
    frame: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false  // Firebase SDK'nın CDN'den yüklenmesi için
    }
  });

  mainWindow.loadFile(page);

  // Dış linkleri tarayıcıda aç
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(() => {
  const cfg = loadConfig();
  if (cfg) {
    createWindow('bibliotheca.html');
  } else {
    createWindow('setup.html');
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// IPC
ipcMain.handle('get-config', () => loadConfig());
ipcMain.handle('save-config', (_, cfg) => { saveConfig(cfg); return true; });
ipcMain.handle('clear-config', () => { try { fs.unlinkSync(CONFIG_PATH); } catch(e){} return true; });
ipcMain.handle('launch-app', () => { mainWindow.loadFile('bibliotheca.html'); });
ipcMain.handle('open-setup', () => { mainWindow.loadFile('setup.html'); });
ipcMain.handle('minimize', () => mainWindow.minimize());
ipcMain.handle('maximize', () => mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize());
ipcMain.handle('close',    () => mainWindow.close());
