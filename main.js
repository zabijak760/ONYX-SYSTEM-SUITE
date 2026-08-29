const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1500,
        height: 950,
        minWidth: 1200,
        minHeight: 800,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        },
        backgroundColor: '#0a0a0a',
        show: false,
        frame: true,
        titleBarStyle: 'default'
    });

    mainWindow.loadFile('index.html');

    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
    });

    mainWindow.setMenuBarVisibility(false);
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});

// Get all drives with detailed info
ipcMain.handle('get-drives', async () => {
    console.log('Getting drives...');
    const drives = [];
    
    if (process.platform === 'win32') {
        try {
            const exec = require('child_process').execSync;
            
            // Get all logical disks with detailed info
            const output = exec('wmic logicaldisk get DeviceID,Size,FreeSpace,VolumeName,FileSystem,DriveType /format:csv', { 
                encoding: 'utf8',
                maxBuffer: 1024 * 1024
            });
            
            console.log('Raw output:', output);
            
            const lines = output.split('\n').filter(line => line.trim() && line.includes(','));
            
            // Skip header line
            for (let i = 1; i < lines.length; i++) {
                const parts = lines[i].split(',');
                if (parts.length >= 6 && parts[1]) {
                    const deviceId = parts[1].trim();
                    const freeSpace = parseInt(parts[2]) || 0;
                    const totalSpace = parseInt(parts[3]) || 0;
                    const volumeName = parts[4]?.trim() || 'Local Disk';
                    const fileSystem = parts[5]?.trim() || 'NTFS';
                    
                    // Drive types: 0=Unknown, 1=No Root, 2=Removable, 3=Local, 4=Network, 5=CD, 6=RAM
                    const driveType = parseInt(parts[6]) || 3;
                    
                    if (deviceId && totalSpace > 0) {
                        drives.push({
                            letter: deviceId,
                            label: volumeName,
                            totalSpace: totalSpace,
                            freeSpace: freeSpace,
                            usedSpace: totalSpace - freeSpace,
                            fileSystem: fileSystem,
                            type: driveType,
                            typeName: getDriveTypeName(driveType)
                        });
                        console.log(`Found: ${deviceId} (${volumeName}) - ${formatBytes(freeSpace)} free of ${formatBytes(totalSpace)}`);
                    }
                }
            }
            
            // If no drives found, try alternative method
            if (drives.length === 0) {
                console.log('Trying alternative method...');
                return await getDrivesAlternative();
            }
            
        } catch (err) {
            console.error('WMIC error:', err.message);
            return await getDrivesAlternative();
        }
    }
    
    console.log(`Total drives found: ${drives.length}`);
    return drives;
});

// Alternative method to get drives
async function getDrivesAlternative() {
    const drives = [];
    const exec = require('child_process').execSync;
    
    for (let i = 65; i <= 90; i++) {
        const drive = String.fromCharCode(i) + ':';
        try {
            fs.accessSync(drive + '\\');
            
            // Get drive info using fs.statSync (less accurate but works)
            try {
                const output = exec(`powershell -Command "(Get-PSDrive -Name ${drive[0]}).Used;(Get-PSDrive -Name ${drive[0]}).Free"`, {
                    encoding: 'utf8'
                });
                
                const values = output.trim().split('\n');
                const used = parseInt(values[0]) || 0;
                const free = parseInt(values[1]) || 0;
                const total = used + free;
                
                if (total > 0) {
                    drives.push({
                        letter: drive,
                        label: 'Local Disk',
                        totalSpace: total,
                        freeSpace: free,
                        usedSpace: used,
                        fileSystem: 'NTFS',
                        type: 3,
                        typeName: 'Local Disk'
                    });
                }
            } catch (e) {
                // Skip this drive
            }
        } catch (err) {
            // Drive doesn't exist
        }
    }
    
    return drives;
}

function getDriveTypeName(type) {
    const types = {
        0: 'Unknown',
        1: 'No Root Directory',
        2: 'Removable Disk',
        3: 'Local Disk',
        4: 'Network Drive',
        5: 'Compact Disc',
        6: 'RAM Disk'
    };
    return types[type] || 'Local Disk';
}

function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Select folder dialog
ipcMain.handle('select-folder', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openDirectory']
    });
    
    if (!result.canceled && result.filePaths.length > 0) {
        return result.filePaths[0];
    }
    return null;
});

// Protected system paths
const PROTECTED_PATHS = [
    'System Volume Information',
    '$RECYCLE.BIN',
    '$Windows.~WS',
    '$Windows.~BT',
    'Windows\\WinSxS',
    'Windows\\System32',
    'Windows\\SysWOW64',
    'Windows\\Installer',
    'Program Files\\WindowsApps',
    'Program Files (x86)\\WindowsApps',
    'ProgramData\\Microsoft\\Windows',
    'Recovery',
    'Boot',
    'EFI',
    'Config.Msi',
    'pagefile.sys',
    'hiberfil.sys',
    'swapfile.sys',
    'DumpStack.log.tmp'
];

function isProtectedPath(fullPath) {
    const normalized = fullPath.toLowerCase();
    return PROTECTED_PATHS.some(p => normalized.includes(p.toLowerCase()));
}

// Scan directory with progress
ipcMain.handle('scan-directory', async (event, dirPath, options = {}) => {
    console.log('Starting scan for:', dirPath, 'with options:', options);
    
    const {
        maxDepth = 8,
        skipSystemFolders = true,
        skipHiddenFiles = false,
        minFileSize = 0
    } = options;
    
    const results = {
        items: [],
        totalSize: 0,
        fileCount: 0,
        folderCount: 0,
        skippedFolders: [],
        scanPath: dirPath,
        scanDate: new Date().toISOString()
    };
    
    let itemsMap = new Map();
    let processedCount = 0;
    
    async function scanRecursive(currentPath, depth) {
        if (depth > maxDepth) return;
        
        // Skip protected paths
        if (skipSystemFolders && isProtectedPath(currentPath)) {
            results.skippedFolders.push({
                path: currentPath,
                reason: 'System/Protected folder'
            });
            return;
        }
        
        let entries;
        try {
            entries = fs.readdirSync(currentPath, { withFileTypes: true });
        } catch (err) {
            results.skippedFolders.push({
                path: currentPath,
                reason: err.code === 'EPERM' ? 'Access denied' : err.message
            });
            return;
        }
        
        for (const entry of entries) {
            const fullPath = path.join(currentPath, entry.name);
            
            // Skip hidden files if option enabled
            if (skipHiddenFiles && entry.name.startsWith('.')) {
                continue;
            }
            
            // Apply min file size filter
            if (minFileSize > 0 && entry.isFile()) {
                try {
                    const stat = fs.statSync(fullPath);
                    if (stat.size < minFileSize) continue;
                } catch (e) {
                    continue;
                }
            }
            
            if (entry.isDirectory()) {
                results.folderCount++;
                
                // Scan subdirectory
                await scanRecursive(fullPath, depth + 1);
                
            } else if (entry.isFile()) {
                results.fileCount++;
                
                try {
                    const stat = fs.statSync(fullPath);
                    results.totalSize += stat.size;
                    
                    // Track by extension
                    const ext = path.extname(entry.name).toLowerCase() || 'other';
                    
                    if (!itemsMap.has(ext)) {
                        itemsMap.set(ext, {
                            extension: ext,
                            totalSize: 0,
                            count: 0,
                            files: []
                        });
                    }
                    
                    const extData = itemsMap.get(ext);
                    extData.totalSize += stat.size;
                    extData.count++;
                    extData.files.push({
                        name: entry.name,
                        path: fullPath,
                        size: stat.size,
                        modified: stat.mtime
                    });
                    
                } catch (err) {
                    // Skip files we can't read
                }
            }
            
            processedCount++;
            
            // Send progress every 100 items
            if (processedCount % 100 === 0) {
                event.sender.send('scan-progress', {
                    processed: processedCount,
                    files: results.fileCount,
                    folders: results.folderCount
                });
            }
        }
    }
    
    try {
        await scanRecursive(dirPath, 0);
        
        // Convert map to sorted array
        results.items = Array.from(itemsMap.values())
            .sort((a, b) => b.totalSize - a.totalSize);
        
        // Sort files within each extension
        results.items.forEach(ext => {
            ext.files.sort((a, b) => b.size - a.size);
            // Keep only top 50 files per extension
            ext.files = ext.files.slice(0, 50);
        });
        
        // Get top 100 largest items overall
        results.topFiles = [];
        results.items.forEach(ext => {
            results.topFiles.push(...ext.files);
        });
        results.topFiles.sort((a, b) => b.size - a.size);
        results.topFiles = results.topFiles.slice(0, 100);
        
        console.log('Scan complete:', {
            totalSize: formatBytes(results.totalSize),
            files: results.fileCount,
            folders: results.folderCount,
            extensions: results.items.length,
            skipped: results.skippedFolders.length
        });
        
        return results;
        
    } catch (error) {
        console.error('Scan error:', error);
        throw error;
    }
});

// Get folder size for quick preview
ipcMain.handle('get-folder-size', async (event, folderPath) => {
    let totalSize = 0;
    let fileCount = 0;
    
    function scanFolder(dir) {
        try {
            const entries = fs.readdirSync(dir, { withFileTypes: true });
            
            for (const entry of entries) {
                const fullPath = path.join(dir, entry.name);
                
                try {
                    if (entry.isDirectory()) {
                        scanFolder(fullPath);
                    } else if (entry.isFile()) {
                        const stat = fs.statSync(fullPath);
                        totalSize += stat.size;
                        fileCount++;
                    }
                } catch (e) {
                    // Skip
                }
            }
        } catch (e) {
            // Skip
        }
    }
    
    scanFolder(folderPath);
    
    return { size: totalSize, fileCount };
});

// Open file location in Explorer
ipcMain.handle('open-location', async (event, filePath) => {
    try {
        shell.showItemInFolder(filePath);
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
});

// Delete file
ipcMain.handle('delete-file', async (event, filePath) => {
    try {
        fs.unlinkSync(filePath);
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
});

// Clean temporary files (Windows Temp, %TEMP%, Prefetch)
ipcMain.handle('clean-temporary-files', async () => {
    try {
        const exec = require('child_process').execSync;
        const pathsToClean = [
            'C:\\Windows\\Temp',
            process.env.TEMP || '%TEMP%',
            process.env.TMP || '%TMP%',
            'C:\\Windows\\Prefetch'
        ];
        
        let cleanedSize = 0;
        
        for (const path of pathsToClean) {
            if (fs.existsSync(path)) {
                try {
                    const sizeBefore = calculateFolderSizeRecursive(path);
                    cleanFolder(path);
                    const sizeAfter = calculateFolderSizeRecursive(path);
                    cleanedSize += sizeBefore - sizeAfter;
                } catch (err) {
                    console.log(`Could not clean ${path}:`, err.message);
                }
            }
        }
        
        // Clear recycle bin
        try {
            exec('powershell -Command "Clear-RecycleBin -Force"', { 
                stdio: ['ignore', 'pipe', 'pipe'],
                encoding: 'utf8'
            });
        } catch (err) {
            console.log('Could not clear recycle bin:', err.message);
        }
        
        return { 
            success: true, 
            cleanedSize: cleanedSize,
            message: 'Temporary files cleaned successfully'
        };
    } catch (err) {
        return { 
            success: false, 
            error: err.message,
            message: 'Error cleaning temporary files'
        };
    }
});

// Clean browser cache
ipcMain.handle('clean-browser-cache', async () => {
    try {
        let cleanedSize = 0;
        const browserPaths = [
            // Chrome
            process.env.LOCALAPPDATA + '\\Google\\Chrome\\User Data\\Default\\Cache',
            process.env.LOCALAPPDATA + '\\Google\\Chrome\\User Data\\Default\\Code Cache',
            process.env.LOCALAPPDATA + '\\Google\\Chrome\\User Data\\Default\\Service Worker\\CacheData',
            
            // Edge
            process.env.LOCALAPPDATA + '\\Microsoft\\Edge\\User Data\\Default\\Cache',
            process.env.LOCALAPPDATA + '\\Microsoft\\Edge\\User Data\\Default\\Code Cache',
            
            // Firefox
            process.env.APPDATA + '\\Mozilla\\Firefox\\Profiles'
        ];
        
        for (const path of browserPaths) {
            if (fs.existsSync(path)) {
                try {
                    const sizeBefore = calculateFolderSizeRecursive(path);
                    cleanFolder(path);
                    cleanedSize += sizeBefore;
                } catch (err) {
                    console.log(`Could not clean browser cache ${path}:`, err.message);
                }
            }
        }
        
        // Also try to find and clean all cache folders
        try {
            cleanedSize += cleanBrowserCacheFolder(process.env.LOCALAPPDATA);
        } catch (err) {
            console.log('Error scanning browser cache folders:', err.message);
        }
        
        return { 
            success: true, 
            cleanedSize: cleanedSize,
            message: 'Browser cache cleaned successfully'
        };
    } catch (err) {
        return { 
            success: false, 
            error: err.message,
            message: 'Error cleaning browser cache'
        };
    }
});

// Clean Prefetch files
ipcMain.handle('clean-prefetch-files', async () => {
    try {
        const prefetchPath = 'C:\\Windows\\Prefetch';
        
        if (!fs.existsSync(prefetchPath)) {
            return { 
                success: true, 
                cleanedSize: 0,
                message: 'Prefetch folder not found'
            };
        }
        
        const sizeBefore = calculateFolderSizeRecursive(prefetchPath);
        cleanFolder(prefetchPath);
        const cleanedSize = sizeBefore;
        
        return { 
            success: true, 
            cleanedSize: cleanedSize,
            message: 'Prefetch files cleaned successfully'
        };
    } catch (err) {
        return { 
            success: false, 
            error: err.message,
            message: 'Error cleaning prefetch files'
        };
    }
});

// Helper functions for cleaning
function calculateFolderSizeRecursive(folderPath) {
    let totalSize = 0;
    
    try {
        const entries = fs.readdirSync(folderPath, { withFileTypes: true });
        
        for (const entry of entries) {
            const fullPath = path.join(folderPath, entry.name);
            
            if (entry.isDirectory()) {
                // Skip system folders that might cause issues
                if (entry.name.startsWith('$') || 
                    entry.name === 'System Volume Information' ||
                    entry.name === 'Recycle.Bin') {
                    continue;
                }
                totalSize += calculateFolderSizeRecursive(fullPath);
            } else if (entry.isFile()) {
                try {
                    totalSize += fs.statSync(fullPath).size;
                } catch (err) {
                    // Skip files that can't be accessed
                }
            }
        }
    } catch (err) {
        // Return 0 if folder can't be accessed
    }
    
    return totalSize;
}

function cleanFolder(folderPath) {
    try {
        const entries = fs.readdirSync(folderPath, { withFileTypes: true });
        
        for (const entry of entries) {
            const fullPath = path.join(folderPath, entry.name);
            
            if (entry.isDirectory()) {
                // Skip system folders that might cause issues
                if (entry.name.startsWith('$') || 
                    entry.name === 'System Volume Information' ||
                    entry.name === 'Recycle.Bin' ||
                    entry.name === 'Temp' && folderPath === 'C:\\Windows') {
                    continue;
                }
                cleanFolder(fullPath);
                // Try to remove empty directory
                try {
                    fs.rmdirSync(fullPath);
                } catch (err) {
                    // Directory not empty, skip
                }
            } else if (entry.isFile()) {
                try {
                    fs.unlinkSync(fullPath);
                } catch (err) {
                    // File in use or can't be deleted, skip
                }
            }
        }
    } catch (err) {
        // Folder can't be accessed, skip
    }
}

function cleanBrowserCacheFolder(rootPath) {
    let totalCleaned = 0;
    
    try {
        const entries = fs.readdirSync(rootPath, { withFileTypes: true });
        
        for (const entry of entries) {
            const fullPath = path.join(rootPath, entry.name);
            
            if (entry.isDirectory()) {
                // Check for cache folder
                if (entry.name.toLowerCase().includes('cache')) {
                    try {
                        totalCleaned += calculateFolderSizeRecursive(fullPath);
                        cleanFolder(fullPath);
                    } catch (err) {
                        // Skip if can't access
                    }
                }
                
                // Recurse into subdirectories
                totalCleaned += cleanBrowserCacheFolder(fullPath);
            }
        }
    } catch (err) {
        // Can't access this folder
    }
    
    return totalCleaned;
}

// Check admin status
ipcMain.handle('check-admin', async () => {
    try {
        if (process.platform === 'win32') {
            const exec = require('child_process').execSync;
            try {
                exec('net session 2>&1', { encoding: 'utf8' });
                return { isAdmin: true };
            } catch {
                return { isAdmin: false };
            }
        }
        return { isAdmin: true };
    } catch {
        return { isAdmin: false };
    }
});

// Open external link
ipcMain.handle('open-external', async (event, url) => {
    try {
        await shell.openExternal(url);
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
});
