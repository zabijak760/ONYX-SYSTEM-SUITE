// ========================================
// Disk Analyzer Pro v3.1 - Black & White
// ========================================

let currentLanguage = localStorage.getItem('language') || 'en';
let currentTheme = localStorage.getItem('theme') || 'dark';
let currentView = 'dashboard';
let scanData = null;
let drives = [];
let pieChart = null;
let barChart = null;
let sidebarChart = null;
let totalCleaned = 0;

// Initialize app
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Disk Analyzer Pro v3.1 - Black & White Edition');
    
    applyTheme(currentTheme);
    applyLanguage(currentLanguage);
    
    await checkAdminStatus();
    await loadDrives();
    calculateCleanerSizes();
    
    setupEventListeners();
    
    console.log('Initialization complete');
});

// ========================================
// Event Listeners
// ========================================
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            const view = item.dataset.view;
            switchView(view);
        });
    });
    
    // Language
    document.getElementById('languageSelect').addEventListener('change', (e) => {
        changeLanguage(e.target.value);
    });
    
    document.getElementById('interfaceLanguage')?.addEventListener('change', (e) => {
        changeLanguage(e.target.value);
    });
    
    // Theme
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    document.getElementById('themeSelect')?.addEventListener('change', (e) => {
        changeTheme(e.target.value);
    });
    
    // Scanner
    document.getElementById('scanBtn').addEventListener('click', startScan);
    document.getElementById('browseBtn').addEventListener('click', browseFolder);
    document.getElementById('refreshDrives').addEventListener('click', loadDrives);
    document.getElementById('newScanBtn')?.addEventListener('click', resetScan);
    document.getElementById('exportBtn')?.addEventListener('click', exportResults);
    
    // Filters
    document.getElementById('filterTypes')?.addEventListener('input', filterFileTypes);
    document.getElementById('sortTypes')?.addEventListener('change', sortFileTypes);
}

// ========================================
// View Management
// ========================================
function switchView(viewName) {
    currentView = viewName;
    
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        if (item.dataset.view === viewName) {
            item.classList.add('active', 'bg-black', 'dark:bg-white', 'text-white', 'dark:text-black', 'font-semibold', 'shadow-soft');
            item.classList.remove('hover:bg-gray-100', 'dark:hover:bg-gray-800');
        } else {
            item.classList.remove('active', 'bg-black', 'dark:bg-white', 'text-white', 'dark:text-black', 'font-semibold', 'shadow-soft');
            item.classList.add('hover:bg-gray-100', 'dark:hover:bg-gray-800');
        }
    });
    
    // Update views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.add('hidden');
    });
    document.getElementById(viewName + 'View').classList.remove('hidden');
    
    // Update page title
    const t = translations[currentLanguage];
    const titles = {
        'dashboard': t.dashboard,
        'scanner': t.scanner,
        'cleaner': t.diskCleaner,
        'tips': t.keepDiskClean,
        'settings': t.settings
    };
    document.getElementById('pageTitle').textContent = titles[viewName] || viewName;
}

// ========================================
// Theme & Language
// ========================================
function changeLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('language', lang);
    applyLanguage(lang);
    
    document.getElementById('languageSelect').value = lang;
    const interfaceLang = document.getElementById('interfaceLanguage');
    if (interfaceLang) interfaceLang.value = lang;
    
    showToast('Language changed', 'success');
}

function applyLanguage(lang) {
    const t = translations[lang] || translations.en;
    
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (t[key]) {
            el.textContent = t[key];
        }
    });
    
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (t[key]) {
            el.placeholder = t[key];
        }
    });
}

function toggleTheme() {
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    changeTheme(newTheme);
}

function changeTheme(theme) {
    currentTheme = theme;
    localStorage.setItem('theme', theme);
    applyTheme(theme);
    
    const themeSelect = document.getElementById('themeSelect');
    if (themeSelect) themeSelect.value = theme;
}

function applyTheme(theme) {
    if (theme === 'dark') {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
    
    const icon = document.querySelector('.theme-icon');
    if (icon) {
        icon.textContent = theme === 'dark' ? '🌙' : '☀️';
    }
    
    if (pieChart || barChart || sidebarChart) {
        updateChartsTheme();
    }
}

// ========================================
// Admin Status
// ========================================
async function checkAdminStatus() {
    try {
        const result = await window.electronAPI.checkAdmin();
        const statusDiv = document.getElementById('adminStatus');
        const statusDot = statusDiv.querySelector('.w-2');
        const statusText = statusDiv.querySelector('.status-text');
        
        if (result.isAdmin) {
            statusDot.classList.remove('bg-yellow-500');
            statusDot.classList.add('bg-green-500');
            statusText.textContent = 'Administrator';
        } else {
            statusDot.classList.remove('bg-yellow-500');
            statusDot.classList.add('bg-orange-500');
            statusText.textContent = 'Limited Access';
        }
    } catch (error) {
        console.error('Error checking admin status:', error);
    }
}

// ========================================
// Drives Management
// ========================================
async function loadDrives() {
    const grid = document.getElementById('drivesGrid');
    grid.innerHTML = `
        <div class="col-span-full flex items-center justify-center py-16 text-gray-500 dark:text-gray-400">
            <div class="flex flex-col items-center gap-3">
                <div class="animate-spin w-8 h-8 border-3 border-gray-300 dark:border-gray-700 border-t-black dark:border-t-white rounded-full"></div>
                <span class="font-bold" data-i18n="loadingDrives">Loading drives...</span>
            </div>
        </div>
    `;
    
    try {
        drives = await window.electronAPI.getDrives();
        console.log('Drives loaded:', drives);
        
        if (!drives || drives.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full flex items-center justify-center py-16 text-gray-500 dark:text-gray-400">
                    <span class="font-bold">No drives found. Use the Scanner to enter a custom path.</span>
                </div>
            `;
            return;
        }
        
        grid.innerHTML = '';
        
        drives.forEach(drive => {
            const card = createDriveCard(drive);
            grid.appendChild(card);
        });
        
    } catch (error) {
        console.error('Error loading drives:', error);
        grid.innerHTML = `
            <div class="col-span-full flex items-center justify-center py-16 text-gray-500 dark:text-gray-400">
                <span class="font-bold">Error loading drives. Please try again.</span>
            </div>
        `;
        showToast('Error loading drives', 'error');
    }
}

function createDriveCard(drive) {
    const card = document.createElement('div');
    card.className = 'bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-6 cursor-pointer transition-all hover:shadow-elevated dark:hover:shadow-elevated-dark shadow-card dark:shadow-card-dark';
    
    const usedPercent = drive.totalSpace > 0 
        ? ((drive.usedSpace / drive.totalSpace) * 100).toFixed(1)
        : 0;
    
    const driveIcon = getDriveIcon(drive.type);
    
    card.innerHTML = `
        <div class="flex items-center gap-3 mb-4">
            <span class="text-4xl">${driveIcon}</span>
            <div class="flex-1">
                <h3 class="text-2xl font-black text-black dark:text-white">${drive.letter}</h3>
                <span class="text-xs text-gray-600 dark:text-gray-400 font-bold">${drive.label}</span>
            </div>
        </div>
        <div class="space-y-3">
            <div class="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                <div class="h-full bg-black dark:bg-white rounded-full transition-all" style="width: ${usedPercent}%"></div>
            </div>
            <div class="flex justify-between text-xs font-bold text-gray-700 dark:text-gray-300">
                <span>${formatBytes(drive.freeSpace)} free</span>
                <span>${formatBytes(drive.totalSpace)}</span>
            </div>
        </div>
    `;
    
    card.addEventListener('click', () => {
        selectDrive(drive, card);
    });
    
    return card;
}

function getDriveIcon(type) {
    const icons = {
        2: '💿', // Removable
        3: '💾', // Local
        4: '🌐', // Network
        5: '💿', // CD
        6: '⚡'  // RAM
    };
    return icons[type] || '💾';
}

function selectDrive(drive, card) {
    document.querySelectorAll('#drivesGrid > div').forEach(c => {
        c.classList.remove('ring-2', 'ring-black', 'dark:ring-white', 'ring-offset-2');
    });
    card.classList.add('ring-2', 'ring-black', 'dark:ring-white', 'ring-offset-2');
    
    document.getElementById('scanPathInput').value = drive.letter + '\\\\';
    switchView('scanner');
    
    showToast(`Selected ${drive.letter}`, 'info');
}

// ========================================
// Scanner
// ========================================
async function browseFolder() {
    try {
        const folder = await window.electronAPI.selectFolder();
        if (folder) {
            document.getElementById('scanPathInput').value = folder;
        }
    } catch (error) {
        showToast('Error selecting folder', 'error');
    }
}

async function startScan() {
    const path = document.getElementById('scanPathInput').value.trim();
    
    if (!path) {
        showToast('Please enter a path or select a drive', 'warning');
        return;
    }
    
    const options = {
        maxDepth: parseInt(document.getElementById('scanDepth')?.value || 8),
        skipSystemFolders: document.getElementById('skipSystemFolders').checked,
        skipHiddenFiles: document.getElementById('skipHiddenFiles').checked,
        minFileSize: parseInt(document.getElementById('minFileSize').value)
    };
    
    document.getElementById('scanProgress').classList.remove('hidden');
    document.getElementById('scanResults').classList.add('hidden');
    document.getElementById('scanBtn').disabled = true;
    document.getElementById('scanBtn').classList.add('opacity-50', 'cursor-not-allowed');
    
    let progress = 0;
    const progressInterval = setInterval(() => {
        progress += Math.random() * 5;
        if (progress > 90) progress = 90;
        updateProgressBar(progress);
    }, 200);
    
    try {
        scanData = await window.electronAPI.scanDirectory(path, options);
        
        clearInterval(progressInterval);
        updateProgressBar(100);
        
        setTimeout(() => {
            document.getElementById('scanProgress').classList.add('hidden');
            document.getElementById('scanResults').classList.remove('hidden');
            displayResults();
            showToast('Scan complete!', 'success');
        }, 500);
        
    } catch (error) {
        clearInterval(progressInterval);
        console.error('Scan error:', error);
        showToast('Scan failed: ' + error.message, 'error');
        document.getElementById('scanProgress').classList.add('hidden');
    } finally {
        document.getElementById('scanBtn').disabled = false;
        document.getElementById('scanBtn').classList.remove('opacity-50', 'cursor-not-allowed');
    }
}

function updateProgressBar(percent) {
    document.getElementById('progressFill').style.width = percent + '%';
    document.getElementById('progressText').textContent = `Scanning... ${Math.round(percent)}%`;
}

function resetScan() {
    scanData = null;
    document.getElementById('scanResults').classList.add('hidden');
    document.getElementById('scanPathInput').value = '';
    document.getElementById('scanPathInput').focus();
}

// ========================================
// Results Display
// ========================================
function displayResults() {
    if (!scanData) return;
    
    document.getElementById('resultTotalSize').textContent = formatBytes(scanData.totalSize);
    document.getElementById('resultFiles').textContent = scanData.fileCount.toLocaleString();
    document.getElementById('resultFolders').textContent = scanData.folderCount.toLocaleString();
    document.getElementById('resultSkipped').textContent = scanData.skippedFolders?.length || 0;
    
    document.getElementById('statTotalFiles').textContent = scanData.fileCount.toLocaleString();
    document.getElementById('statTotalFolders').textContent = scanData.folderCount.toLocaleString();
    document.getElementById('statTotalSize').textContent = formatBytes(scanData.totalSize);
    document.getElementById('statExtensions').textContent = scanData.items?.length || 0;
    document.getElementById('quickStatsSection').classList.remove('hidden');
    
    updateCharts();
    displayFileTypes();
    displayTopFiles();
}

function displayFileTypes() {
    const list = document.getElementById('fileTypesList');
    if (!list || !scanData.items) return;
    
    list.innerHTML = '';
    
    const maxSize = scanData.items[0]?.totalSize || 1;
    
    scanData.items.forEach(item => {
        const div = document.createElement('div');
        div.className = 'bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-4 flex items-center gap-4 hover:shadow-card dark:hover:shadow-card-dark transition-all shadow-soft';
        
        const percent = ((item.totalSize / maxSize) * 100).toFixed(1);
        
        div.innerHTML = `
            <div class="w-12 h-12 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg text-2xl">
                ${getExtensionIcon(item.extension)}
            </div>
            <div class="flex-1 min-w-0">
                <div class="font-black text-black dark:text-white text-sm">${item.extension}</div>
                <div class="text-xs text-gray-600 dark:text-gray-400 font-bold">${item.count.toLocaleString()} files</div>
            </div>
            <div class="text-right">
                <div class="font-black text-black dark:text-white text-sm">${formatBytes(item.totalSize)}</div>
                <div class="w-24 h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden mt-2">
                    <div class="h-full bg-black dark:bg-white rounded-full" style="width: ${percent}%"></div>
                </div>
            </div>
        `;
        
        list.appendChild(div);
    });
}

function displayTopFiles() {
    const list = document.getElementById('topFilesList');
    if (!list || !scanData.topFiles) return;
    
    list.innerHTML = '';
    
    scanData.topFiles.slice(0, 50).forEach((file, index) => {
        const div = document.createElement('div');
        div.className = 'bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-4 flex items-center gap-4 hover:shadow-card transition-all shadow-soft';
        
        div.innerHTML = `
            <div class="w-10 h-10 flex items-center justify-center bg-black dark:bg-white text-white dark:text-black rounded-lg text-xs font-black">
                ${index + 1}
            </div>
            <div class="flex-1 min-w-0">
                <div class="font-bold text-black dark:text-white text-sm truncate">${file.name}</div>
                <div class="text-xs text-gray-600 dark:text-gray-400 truncate font-semibold">${file.path}</div>
            </div>
            <div class="px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded-lg text-xs font-bold flex-shrink-0">
                ${formatBytes(file.size)}
            </div>
            <button onclick="openFileLocation('${file.path.replace(/\\/g, '\\\\')}')" class="p-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-all shadow-soft flex-shrink-0">
                <span class="text-lg">📂</span>
            </button>
        `;
        
        list.appendChild(div);
    });
}

function filterFileTypes() {
    const query = document.getElementById('filterTypes').value.toLowerCase();
    const items = document.querySelectorAll('#fileTypesList > div');
    
    items.forEach(item => {
        const name = item.querySelector('div:nth-child(2) > div:first-child').textContent.toLowerCase();
        item.style.display = name.includes(query) ? 'flex' : 'none';
    });
}

function sortFileTypes() {
    const sortBy = document.getElementById('sortTypes').value;
    
    if (!scanData.items) return;
    
    if (sortBy === 'size') {
        scanData.items.sort((a, b) => b.totalSize - a.totalSize);
    } else if (sortBy === 'count') {
        scanData.items.sort((a, b) => b.count - a.count);
    } else if (sortBy === 'name') {
        scanData.items.sort((a, b) => a.extension.localeCompare(b.extension));
    }
    
    displayFileTypes();
}

async function openFileLocation(path) {
    try {
        await window.electronAPI.openLocation(path);
    } catch (error) {
        showToast('Could not open location', 'error');
    }
}

function exportResults() {
    if (!scanData) return;
    
    const dataStr = JSON.stringify(scanData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `disk-scan-${Date.now()}.json`;
    a.click();
    
    URL.revokeObjectURL(url);
    showToast('Results exported!', 'success');
}

// ========================================
// Cleaner Functions
// ========================================
async function calculateCleanerSizes() {
    try {
        // Calculate temp size
        const tempSize = await window.electronAPI.calculateFolderSize(process.env.TEMP || 'C:\\Windows\\Temp');
        document.getElementById('tempSize').textContent = formatBytes(tempSize);
        
        // Calculate cache size
        const cacheSize = await window.electronAPI.calculateFolderSize(
            process.env.LOCALAPPDATA + '\\Temp'
        );
        document.getElementById('cacheSize').textContent = formatBytes(cacheSize);
        
        // Calculate prefetch size
        const prefetchSize = await window.electronAPI.calculateFolderSize('C:\\Windows\\Prefetch');
        document.getElementById('prefetchSize').textContent = formatBytes(prefetchSize);
        
        // Update total recoverable
        const total = tempSize + cacheSize + prefetchSize;
        document.getElementById('totalRecoverable').textContent = formatBytes(total);
        document.getElementById('remaining').textContent = formatBytes(total - totalCleaned);
        
    } catch (error) {
        console.error('Error calculating sizes:', error);
    }
}

async function cleanTemp() {
    if (!confirm('Delete temporary files? This action cannot be undone.')) return;
    
    try {
        const button = event.target.closest('button');
        button.disabled = true;
        button.textContent = 'Cleaning...';
        
        await window.electronAPI.cleanTemporaryFiles();
        
        showToast('Temporary files cleaned!', 'success');
        totalCleaned += 1024 * 1024 * 100; // Estimate 100MB
        calculateCleanerSizes();
        
        button.disabled = false;
        button.textContent = 'Clean Now';
    } catch (error) {
        showToast('Error cleaning temp files: ' + error.message, 'error');
        event.target.closest('button').disabled = false;
        event.target.closest('button').textContent = 'Clean Now';
    }
}

async function cleanCache() {
    if (!confirm('Delete browser cache? This action cannot be undone.')) return;
    
    try {
        const button = event.target.closest('button');
        button.disabled = true;
        button.textContent = 'Cleaning...';
        
        await window.electronAPI.cleanBrowserCache();
        
        showToast('Browser cache cleaned!', 'success');
        totalCleaned += 1024 * 1024 * 50; // Estimate 50MB
        calculateCleanerSizes();
        
        button.disabled = false;
        button.textContent = 'Clean Now';
    } catch (error) {
        showToast('Error cleaning cache: ' + error.message, 'error');
        event.target.closest('button').disabled = false;
        event.target.closest('button').textContent = 'Clean Now';
    }
}

async function cleanPrefetch() {
    if (!confirm('Delete prefetch files? This action cannot be undone.')) return;
    
    try {
        const button = event.target.closest('button');
        button.disabled = true;
        button.textContent = 'Cleaning...';
        
        await window.electronAPI.cleanPrefetchFiles();
        
        showToast('Prefetch files cleaned!', 'success');
        totalCleaned += 1024 * 1024 * 30; // Estimate 30MB
        calculateCleanerSizes();
        
        button.disabled = false;
        button.textContent = 'Clean Now';
    } catch (error) {
        showToast('Error cleaning prefetch: ' + error.message, 'error');
        event.target.closest('button').disabled = false;
        event.target.closest('button').textContent = 'Clean Now';
    }
}

async function cleanAllItems() {
    if (!confirm('Clean all items? This action cannot be undone.')) return;
    
    try {
        await cleanTemp();
        await cleanCache();
        await cleanPrefetch();
        showToast('All items cleaned!', 'success');
    } catch (error) {
        showToast('Error cleaning all items', 'error');
    }
}

// ========================================
// Charts
// ========================================
function updateCharts() {
    if (!scanData || !scanData.items || typeof Chart === 'undefined') return;
    
    updatePieChart();
    updateBarChart();
    updateSidebarChart();
}

function updatePieChart() {
    if (typeof Chart === 'undefined') return;
    
    const canvas = document.getElementById('pieChart');
    if (!canvas) return;
    
    if (pieChart) pieChart.destroy();
    
    const top10 = scanData.items.slice(0, 10);
    const colors = generateColors(top10.length);
    
    pieChart = new Chart(canvas, {
        type: 'doughnut',
        data: {
            labels: top10.map(item => item.extension),
            datasets: [{
                data: top10.map(item => item.totalSize),
                backgroundColor: colors,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: currentTheme === 'dark' ? '#fff' : '#000',
                        font: { size: 11, weight: 'bold' },
                        padding: 15
                    }
                },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            const label = context.label || '';
                            const value = formatBytes(context.parsed);
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percent = ((context.parsed / total) * 100).toFixed(1);
                            return `${label}: ${value} (${percent}%)`;
                        }
                    }
                }
            }
        }
    });
}

function updateBarChart() {
    if (typeof Chart === 'undefined') return;
    
    const canvas = document.getElementById('barChart');
    if (!canvas) return;
    
    if (barChart) barChart.destroy();
    
    const top10 = scanData.items.slice(0, 10);
    const bgColor = currentTheme === 'dark' ? '#fff' : '#000';
    
    barChart = new Chart(canvas, {
        type: 'bar',
        data: {
            labels: top10.map(item => item.extension),
            datasets: [{
                label: 'Size',
                data: top10.map(item => item.totalSize),
                backgroundColor: bgColor,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: (value) => formatBytes(value),
                        color: '#999',
                        font: { weight: 'bold' }
                    },
                    grid: {
                        color: currentTheme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
                    }
                },
                x: {
                    ticks: {
                        color: '#999',
                        font: { weight: 'bold' }
                    },
                    grid: {
                        display: false
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function updateSidebarChart() {
    if (typeof Chart === 'undefined') {
        showSidebarStats();
        return;
    }
    
    const canvas = document.getElementById('sidebarChart');
    if (!canvas) return;
    
    document.getElementById('analyticsEmpty').classList.add('hidden');
    document.getElementById('analyticsContent').classList.remove('hidden');
    
    if (sidebarChart) sidebarChart.destroy();
    
    const top5 = scanData.items.slice(0, 5);
    const colors = generateColors(top5.length);
    const bgColor = currentTheme === 'dark' ? '#fff' : '#000';
    
    sidebarChart = new Chart(canvas, {
        type: 'doughnut',
        data: {
            labels: top5.map(item => item.extension),
            datasets: [{
                data: top5.map(item => item.totalSize),
                backgroundColor: colors,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            const label = context.label || '';
                            const value = formatBytes(context.parsed);
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percent = ((context.parsed / total) * 100).toFixed(1);
                            return `${label}: ${value} (${percent}%)`;
                        }
                    }
                }
            }
        }
    });
    
    document.getElementById('sidebarFiles').textContent = scanData.fileCount.toLocaleString();
    document.getElementById('sidebarFolders').textContent = scanData.folderCount.toLocaleString();
    document.getElementById('sidebarSize').textContent = formatBytes(scanData.totalSize);
    
    updateSidebarLegend(top5, colors);
}

function showSidebarStats() {
    document.getElementById('analyticsEmpty').classList.add('hidden');
    document.getElementById('analyticsContent').classList.remove('hidden');
    
    document.getElementById('sidebarFiles').textContent = scanData.fileCount.toLocaleString();
    document.getElementById('sidebarFolders').textContent = scanData.folderCount.toLocaleString();
    document.getElementById('sidebarSize').textContent = formatBytes(scanData.totalSize);
}

function updateSidebarLegend(items, colors) {
    const legend = document.getElementById('analyticsLegend');
    legend.innerHTML = '';
    
    const total = items.reduce((sum, item) => sum + item.totalSize, 0);
    
    items.forEach((item, index) => {
        const percent = ((item.totalSize / total) * 100).toFixed(1);
        
        const legendItem = document.createElement('div');
        legendItem.className = 'flex items-center gap-2 text-xs py-2 font-bold';
        legendItem.innerHTML = `
            <span class="w-3 h-3 rounded flex-shrink-0" style="background: ${colors[index]}"></span>
            <span class="flex-1 text-gray-700 dark:text-gray-300 truncate">${item.extension}</span>
            <span class="text-black dark:text-white">${formatBytes(item.totalSize)}</span>
            <span class="text-gray-500 dark:text-gray-500 text-xs">${percent}%</span>
        `;
        legend.appendChild(legendItem);
    });
}

function updateChartsTheme() {
    if (pieChart) pieChart.destroy();
    if (barChart) barChart.destroy();
    if (sidebarChart) sidebarChart.destroy();
    
    setTimeout(() => {
        if (scanData) {
            updateCharts();
        }
    }, 100);
}

function generateColors(count) {
    const colors = [];
    for (let i = 0; i < count; i++) {
        const hue = (i * 360 / count) % 360;
        colors.push(`hsl(${hue}, 75%, 55%)`);
    }
    return colors;
}

// ========================================
// Utilities
// ========================================
function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function getExtensionIcon(ext) {
    const icons = {
        '.mp4': '🎥', '.avi': '🎥', '.mkv': '🎥', '.mov': '🎥',
        '.mp3': '🎵', '.wav': '🎵', '.flac': '🎵', '.m4a': '🎵',
        '.jpg': '🖼️', '.png': '🖼️', '.gif': '🖼️', '.bmp': '🖼️', '.svg': '🖼️',
        '.pdf': '📄', '.doc': '📄', '.docx': '📄', '.txt': '📄',
        '.xls': '📊', '.xlsx': '📊', '.csv': '📊',
        '.zip': '📦', '.rar': '📦', '.7z': '📦', '.tar': '📦',
        '.exe': '⚙️', '.msi': '⚙️', '.dll': '⚙️',
        '.js': '📜', '.html': '📜', '.css': '📜', '.json': '📜',
        'other': '📄'
    };
    return icons[ext] || icons['other'];
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    
    const typeClasses = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        warning: 'bg-yellow-500',
        info: 'bg-blue-500'
    };
    
    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
    };
    
    toast.className = `${typeClasses[type]} text-white px-8 py-4 rounded-xl shadow-elevated flex items-center gap-3 animate-slide-in font-bold text-sm`;
    toast.innerHTML = `
        <span class="text-lg">${icons[type]}</span>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.remove('animate-slide-in');
        toast.classList.add('animate-slide-out');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
