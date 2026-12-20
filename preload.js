// Geeft het instellingenvenster veilig toegang tot lezen en bewaren.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('instellingen', {
  lees: () => ipcRenderer.invoke('instellingen:lees'),
  bewaar: (inst) => ipcRenderer.invoke('instellingen:bewaar', inst),
  sluit: () => ipcRenderer.invoke('instellingen:sluit'),
});
