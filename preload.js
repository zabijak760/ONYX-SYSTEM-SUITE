const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    getDrives: () => ipcRenderer.invoke('get-drives'),
    selectFolder: () => ipcRenderer.invoke('select-folder'),
    scanDirectory: (path, options) => ipcRenderer.invoke('scan-directory', path, options),
    getFolderSize: (path) => ipcRenderer.invoke('get-folder-size', path),
    openLocation: (path) => ipcRenderer.invoke('open-location', path),
    deleteFile: (path) => ipcRenderer.invoke('delete-file', path),
    checkAdmin: () => ipcRenderer.invoke('check-admin'),
    openExternal: (url) => ipcRenderer.invoke('open-external', url),
    onScanProgress: (callback) => ipcRenderer.on('scan-progress', (event, data) => callback(data))
});
