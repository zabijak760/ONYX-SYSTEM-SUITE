const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('onyxAPI', {
  // Drives & Hardware Telemetry
  getDrives: () => ipcRenderer.invoke('get-drives'),
  getSmartTelemetry: () => ipcRenderer.invoke('get-smart-telemetry'),
  getBatteryTelemetry: () => ipcRenderer.invoke('get-battery-telemetry'),

  // Crash Analysis & Deep App Uninstaller
  analyzeCrashDumps: () => ipcRenderer.invoke('analyze-crash-dumps'),
  getInstalledApps: () => ipcRenderer.invoke('get-installed-applications'),
  deepUninstallApp: (appData) => ipcRenderer.invoke('deep-uninstall-app', appData),

  // Game Boost & System Component Purge
  applyGameBoost: () => ipcRenderer.invoke('apply-game-boost'),
  runDismCleanup: () => ipcRenderer.invoke('run-dism-cleanup'),
  runSfcScannow: () => ipcRenderer.invoke('run-sfc-scannow'),
  applyServiceProfile: (profile) => ipcRenderer.invoke('apply-service-profile', profile),

  // GPU & Display Driver Recovery
  getGpuStats: () => ipcRenderer.invoke('get-gpu-stats'),
  resetDisplayDriver: () => ipcRenderer.invoke('reset-display-driver'),

  // Process & CPU Priority Allocator
  getTopProcesses: () => ipcRenderer.invoke('get-top-processes'),
  setProcessPriority: (data) => ipcRenderer.invoke('set-process-priority', data),

  // Disk Benchmark & 4K IOPS
  runDiskBenchmark: (driveLetter) => ipcRenderer.invoke('run-disk-benchmark', driveLetter),

  // Shell Context Menus
  registerShellMenu: () => ipcRenderer.invoke('register-shell-context-menu'),
  unregisterShellMenu: () => ipcRenderer.invoke('unregister-shell-context-menu'),

  // Memory & Sub-system Tuning
  getMemoryStats: () => ipcRenderer.invoke('get-memory-stats'),
  purgeRam: () => ipcRenderer.invoke('purge-ram'),
  runSsdTrim: (letter) => ipcRenderer.invoke('run-ssd-trim', letter),
  applyNtfsBoost: () => ipcRenderer.invoke('apply-ntfs-boost'),
  unlockUltimatePower: () => ipcRenderer.invoke('unlock-ultimate-power'),
  getStartupApps: () => ipcRenderer.invoke('get-startup-apps'),
  applyDebloatTweaks: (tweaks) => ipcRenderer.invoke('apply-debloat-tweaks', tweaks),
  flushNetworkDns: () => ipcRenderer.invoke('flush-network-dns'),

  // Storage Matrix & Zero-Fill
  scanDirectory: (dirPath, options) => ipcRenderer.invoke('scan-directory', dirPath, options),
  findDuplicates: (scanPath) => ipcRenderer.invoke('find-duplicates', scanPath),
  getCleanerAudit: () => ipcRenderer.invoke('get-cleaner-audit'),
  cleanTarget: (key) => ipcRenderer.invoke('clean-target', key),
  zeroFillShred: (filePath) => ipcRenderer.invoke('zero-fill-shred', filePath),
  openExplorer: (targetPath) => ipcRenderer.invoke('open-explorer', targetPath),
  deleteFile: (targetPath) => ipcRenderer.invoke('delete-file', targetPath),
  checkForUpdates: () => ipcRenderer.invoke('check-updates')
});
