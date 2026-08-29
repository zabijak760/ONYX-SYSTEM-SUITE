const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('onyxAPI', {
  // Drives & SMART
  getDrives: () => ipcRenderer.invoke('get-drives'),
  getSmartTelemetry: () => ipcRenderer.invoke('get-smart-telemetry'),

  // Deep Scanning & Duplicate Detection
  scanDirectory: (targetPath, options) => ipcRenderer.invoke('scan-directory', targetPath, options),
  findDuplicates: (rootDir) => ipcRenderer.invoke('find-duplicates', rootDir),

  // Cleaner Suite & Shredder
  getCleanerAudit: () => ipcRenderer.invoke('get-cleaner-audit'),
  cleanTarget: (targetKey) => ipcRenderer.invoke('clean-target', targetKey),
  zeroFillShred: (filePath) => ipcRenderer.invoke('zero-fill-shred', filePath),
  deleteFile: (filePath) => ipcRenderer.invoke('delete-file', filePath),

  // Performance Engine (v5.0)
  getMemoryStats: () => ipcRenderer.invoke('get-memory-stats'),
  purgeRam: () => ipcRenderer.invoke('purge-ram'),
  runSsdTrim: (driveLetter) => ipcRenderer.invoke('run-ssd-trim', driveLetter),
  applyNtfsBoost: () => ipcRenderer.invoke('apply-ntfs-boost'),
  unlockUltimatePower: () => ipcRenderer.invoke('unlock-ultimate-power'),
  getStartupApps: () => ipcRenderer.invoke('get-startup-apps'),
  applyDebloatTweaks: (tweaks) => ipcRenderer.invoke('apply-debloat-tweaks', tweaks),
  flushNetworkDns: () => ipcRenderer.invoke('flush-network-dns'),

  // Utilities
  openExplorer: (itemPath) => ipcRenderer.invoke('open-explorer', itemPath),
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  checkForUpdates: () => ipcRenderer.invoke('check-for-updates')
});
