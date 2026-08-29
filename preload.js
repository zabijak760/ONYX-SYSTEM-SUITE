const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    checkAdmin: () => ipcRenderer.invoke('check-admin'),
    getDrives: () => ipcRenderer.invoke('get-drives'),
    getSmartHealth: () => ipcRenderer.invoke('get-smart-health'),
    scanFolder: (path, options) => ipcRenderer.invoke('scan-folder', path, options),
    findDuplicates: (path, minSizeMb) => ipcRenderer.invoke('find-duplicates', path, minSizeMb),
    deleteFiles: (paths) => ipcRenderer.invoke('delete-files', paths),
    takeSnapshot: (scanData) => ipcRenderer.invoke('take-snapshot', scanData),
    listSnapshots: () => ipcRenderer.invoke('list-snapshots'),
    compareSnapshots: (id, scanData) => ipcRenderer.invoke('compare-snapshots', id, scanData),
    calculateCleanerSizes: () => ipcRenderer.invoke('calculate-cleaner-sizes'),
    cleanTemp: () => ipcRenderer.invoke('clean-temp'),
    cleanCache: () => ipcRenderer.invoke('clean-cache'),
    cleanPrefetch: () => ipcRenderer.invoke('clean-prefetch'),
    cleanDeveloper: () => ipcRenderer.invoke('clean-developer'),
    cleanSystemDumps: () => ipcRenderer.invoke('clean-system-dumps'),
    shredFile: (filePath) => ipcRenderer.invoke('shred-file', filePath),
    exportReport: (format, reportData) => ipcRenderer.invoke('export-report', format, reportData),
    checkUpdates: () => ipcRenderer.invoke('check-updates'),
    openPath: (p) => ipcRenderer.invoke('open-path', p),
    selectFolder: () => ipcRenderer.invoke('select-folder'),
    selectFile: () => ipcRenderer.invoke('select-file'),
    minWindow: () => ipcRenderer.invoke('window-min'),
    maxWindow: () => ipcRenderer.invoke('window-max'),
    closeWindow: () => ipcRenderer.invoke('window-close')
});
