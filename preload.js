const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    checkAdmin: () => ipcRenderer.invoke('check-admin'),
    getDrives: () => ipcRenderer.invoke('get-drives'),
    scanFolder: (path, options) => ipcRenderer.invoke('scan-folder', path, options),
    calculateCleanerSizes: () => ipcRenderer.invoke('calculate-cleaner-sizes'),
    cleanTemp: () => ipcRenderer.invoke('clean-temp'),
    cleanCache: () => ipcRenderer.invoke('clean-cache'),
    cleanPrefetch: () => ipcRenderer.invoke('clean-prefetch'),
    checkUpdates: () => ipcRenderer.invoke('check-updates'),
    openPath: (p) => ipcRenderer.invoke('open-path', p),
    selectFolder: () => ipcRenderer.invoke('select-folder'),
    minWindow: () => ipcRenderer.invoke('window-min'),
    maxWindow: () => ipcRenderer.invoke('window-max'),
    closeWindow: () => ipcRenderer.invoke('window-close')
});
