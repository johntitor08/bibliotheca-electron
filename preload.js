const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  getConfig:   () => ipcRenderer.invoke('get-config'),
  saveConfig:  (cfg) => ipcRenderer.invoke('save-config', cfg),
  clearConfig: () => ipcRenderer.invoke('clear-config'),
  launchApp:   () => ipcRenderer.invoke('launch-app'),
  openSetup:   () => ipcRenderer.invoke('open-setup'),
  minimize:    () => ipcRenderer.invoke('minimize'),
  maximize:    () => ipcRenderer.invoke('maximize'),
  close:       () => ipcRenderer.invoke('close'),
  isElectron:  true
});
