// ==========================================
// Disk Analyzer Pro v3.2 - Frontend Engine
// ==========================================

let currentDrives = [];
let sidebarChartInstance = null;
let fileTypesChartInstance = null;
let folderPieChartInstance = null;
let currentLanguage = 'en';
let totalCleanedBytes = 0;

// Format Bytes Helper
function formatBytes(bytes, decimals = 2) {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

// Window Controls
document.getElementById('btnMin')?.addEventListener('click', () => window.electronAPI?.minWindow());
document.getElementById('btnMax')?.addEventListener('click', () => window.electronAPI?.maxWindow());
document.getElementById('btnClose')?.addEventListener('click', () => window.electronAPI?.closeWindow());

// Navigation Router
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const target = btn.getAttribute('data-target');
        document.querySelectorAll('.app-view').forEach(v => v.classList.add('hidden'));
        document.getElementById(target)?.classList.remove('hidden');

        // Update header
        const t = translations[currentLanguage] || translations.en;
        const titleMap = {
            'view-dashboard': [t.dashboard, 'Real-time disk metrics & overview'],
            'view-scanner': [t.scanner, 'Deep filesystem analysis & file ranking'],
            'view-cleaner': [t.cleaner, 'Purge junk and temporary caches'],
            'view-tips': [t.tips, 'SSD health & maintenance guidelines'],
            'view-customize': [t.customize, 'Fine-tune fonts, glow colors, and OLED blacks'],
            'view-settings': [t.settings, 'Application configuration & updates']
        };

        const [hTitle, hSub] = titleMap[target] || ['Disk Analyzer Pro', ''];
        document.getElementById('viewHeaderTitle').innerText = hTitle;
        document.getElementById('viewHeaderSub').innerText = hSub;
    });
});

// Update Language
function setLanguage(lang) {
    currentLanguage = lang;
    const t = translations[lang] || translations.en;

    document.getElementById('nav-dashboard').innerText = t.dashboard;
    document.getElementById('nav-scanner').innerText = t.scanner;
    document.getElementById('nav-cleaner').innerText = t.cleaner;
    document.getElementById('nav-tips').innerText = t.tips;
    document.getElementById('nav-customize').innerText = t.customize;
    document.getElementById('nav-settings').innerText = t.settings;
    document.getElementById('labelAnalytics').innerText = t.analytics;

    document.getElementById('labelTotalCap').innerText = t.totalStorage;
    document.getElementById('labelUsedCap').innerText = t.usedStorage;
    document.getElementById('labelFreeCap').innerText = t.freeStorage;
    document.getElementById('labelCleanedCap').innerText = t.cleanedStorage;
    document.getElementById('hdrDrives').innerText = t.driveOverview;

    document.getElementById('hdrCleanerTitle').innerText = t.cleanerTitle;
    document.getElementById('hdrCleanerSub').innerText = t.cleanerSub;
    document.getElementById('cardTempTitle').innerText = t.tempFiles;
    document.getElementById('cardCacheTitle').innerText = t.browserCache;
    document.getElementById('cardPrefetchTitle').innerText = t.prefetchFiles;
    document.getElementById('hdrTipsTitle').innerText = t.tipsTitle;
}

document.getElementById('langSelect')?.addEventListener('change', (e) => {
    setLanguage(e.target.value);
    localStorage.setItem('disk_analyzer_lang', e.target.value);
});

// Init Drives & Dashboard
async function loadDrives() {
    try {
        if (!window.electronAPI) return;
        const drives = await window.electronAPI.getDrives();
        currentDrives = drives;
        renderDrives(drives);
        updateSidebarChart(drives);
    } catch (e) {
        console.error('Failed to fetch drives:', e);
    }
}

function renderDrives(drives) {
    const grid = document.getElementById('drivesGrid');
    if (!grid) return;
    grid.innerHTML = '';

    let totalAll = 0;
    let usedAll = 0;
    let freeAll = 0;

    drives.forEach(drive => {
        totalAll += drive.size;
        usedAll += drive.usedSpace;
        freeAll += drive.freeSpace;

        const card = document.createElement('div');
        card.className = 'group relative bg-oled-card border border-oled-border rounded-xl p-5 shadow-oled-card hover:shadow-oled-hover hover:border-neutral-700 transition-all duration-300 flex flex-col justify-between cursor-pointer';
        
        card.innerHTML = `
            <div>
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-3">
                        <!-- Modern Vector Disk Icon -->
                        <div class="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white group-hover:scale-105 transition-transform">
                            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <rect x="2" y="3" width="20" height="18" rx="3"></rect>
                                <path d="M7 7h10"></path>
                                <circle cx="7" cy="15" r="1.5"></circle>
                                <path d="M11 15h6"></path>
                            </svg>
                        </div>
                        <div>
                            <div class="flex items-center gap-1.5">
                                <span class="font-extrabold text-sm text-white">${drive.deviceId}</span>
                                <span class="text-xs text-neutral-400 font-medium">(${drive.volumeName || 'Drive'})</span>
                            </div>
                            <div class="text-[10px] font-mono text-neutral-500">NTFS Filesystem</div>
                        </div>
                    </div>
                    <span class="text-xs font-black font-mono px-2 py-1 rounded bg-neutral-900 border border-neutral-800 text-neutral-300">
                        ${drive.usedPercent}%
                    </span>
                </div>

                <!-- Custom Progress Bar -->
                <div class="w-full bg-neutral-950 rounded-full h-2 mt-5 p-0.5 border border-neutral-900">
                    <div class="bg-white h-full rounded-full transition-all duration-700" style="width: ${drive.usedPercent}%"></div>
                </div>

                <div class="flex justify-between items-center text-[11px] font-mono mt-3 text-neutral-400">
                    <div>Used: <strong class="text-white">${formatBytes(drive.usedSpace)}</strong></div>
                    <div>Free: <strong class="text-neutral-300">${formatBytes(drive.freeSpace)}</strong></div>
                </div>
            </div>

            <div class="mt-4 pt-3 border-t border-neutral-900/80 flex items-center justify-between text-xs">
                <span class="text-[10px] font-mono text-neutral-500">Total: ${formatBytes(drive.size)}</span>
                <button class="px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 group-hover:bg-white group-hover:text-black font-bold text-[11px] transition">
                    Scan Drive &rarr;
                </button>
            </div>
        `;

        card.addEventListener('click', () => {
            // Switch to scanner
            document.querySelector('[data-target="view-scanner"]')?.click();
            const scanInput = document.getElementById('inputScanPath');
            if (scanInput) scanInput.value = drive.deviceId + '\\';
            document.getElementById('btnStartScan')?.click();
        });

        grid.appendChild(card);
    });

    // Update global metrics
    document.getElementById('metricTotal').innerText = formatBytes(totalAll);
    document.getElementById('metricUsed').innerText = formatBytes(usedAll);
    document.getElementById('metricFree').innerText = formatBytes(freeAll);
    const overallPct = totalAll > 0 ? ((usedAll / totalAll) * 100).toFixed(1) : 0;
    document.getElementById('metricUsedPct').innerText = `${overallPct}% filled`;
    document.getElementById('metricFreePct').innerText = `${(100 - overallPct).toFixed(1)}% available`;
    document.getElementById('drivesCount').innerText = `${drives.length} Detected`;
}

// Sidebar Live Donut Chart
function updateSidebarChart(drives) {
    const canvas = document.getElementById('sidebarDonutChart');
    if (!canvas) return;

    let totalUsed = 0;
    let totalFree = 0;

    drives.forEach(d => {
        totalUsed += d.usedSpace;
        totalFree += d.freeSpace;
    });

    const total = totalUsed + totalFree;
    const usedPct = total > 0 ? ((totalUsed / total) * 100).toFixed(0) : 0;

    document.getElementById('donutCenterUsed').innerText = `${usedPct}%`;
    document.getElementById('legendUsedVal').innerText = formatBytes(totalUsed, 1);
    document.getElementById('legendFreeVal').innerText = formatBytes(totalFree, 1);

    if (sidebarChartInstance) {
        sidebarChartInstance.destroy();
    }

    const ctx = canvas.getContext('2d');
    sidebarChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Used Space', 'Free Space'],
            datasets: [{
                data: [totalUsed, totalFree],
                backgroundColor: ['#ffffff', '#262626'],
                borderWidth: 0,
                hoverOffset: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '76%',
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(item) {
                            return ` ${item.label}: ${formatBytes(item.raw)}`;
                        }
                    }
                }
            }
        }
    });
}

// Scanner Actions
document.getElementById('btnBrowseFolder')?.addEventListener('click', async () => {
    if (!window.electronAPI) return;
    const p = await window.electronAPI.selectFolder();
    if (p) {
        document.getElementById('inputScanPath').value = p;
    }
});

document.getElementById('btnStartScan')?.addEventListener('click', async () => {
    const targetPath = document.getElementById('inputScanPath')?.value || 'C:\\';
    const skipSystem = document.getElementById('chkSkipSystem')?.checked;
    const maxDepth = parseInt(document.getElementById('selMaxDepth')?.value || '10');

    const statusBox = document.getElementById('scanStatusBox');
    const resultsContainer = document.getElementById('scanResultsContainer');
    const statusPath = document.getElementById('scanStatusPath');

    statusBox?.classList.remove('hidden');
    resultsContainer?.classList.add('hidden');
    if (statusPath) statusPath.innerText = targetPath;

    try {
        const scanRes = await window.electronAPI.scanFolder(targetPath, { skipSystem, maxDepth });
        
        statusBox?.classList.add('hidden');
        resultsContainer?.classList.remove('hidden');

        // Populate Summary
        document.getElementById('resScannedSize').innerText = formatBytes(scanRes.totalSize);
        document.getElementById('resTotalFiles').innerText = scanRes.totalFiles.toLocaleString();
        document.getElementById('resTotalFolders').innerText = scanRes.totalFolders.toLocaleString();

        // Populate Charts
        renderScanCharts(scanRes);

        // Populate Table
        renderTopFilesTable(scanRes.topFiles);

    } catch (e) {
        console.error('Scan failed:', e);
        statusBox?.classList.add('hidden');
    }
});

function renderScanCharts(data) {
    // 1. File types bar chart
    const ctxBar = document.getElementById('fileTypesBarChart')?.getContext('2d');
    if (ctxBar) {
        if (fileTypesChartInstance) fileTypesChartInstance.destroy();
        const topExt = data.extensions.slice(0, 6);
        fileTypesChartInstance = new Chart(ctxBar, {
            type: 'bar',
            data: {
                labels: topExt.map(e => e.name || 'Other'),
                datasets: [{
                    label: 'Size',
                    data: topExt.map(e => e.size),
                    backgroundColor: '#ffffff',
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { grid: { display: false }, ticks: { color: '#888888', font: { family: 'monospace' } } },
                    y: { grid: { color: '#1a1a1a' }, ticks: { color: '#888888', callback: v => formatBytes(v, 0) } }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: item => ` ${formatBytes(item.raw)}`
                        }
                    }
                }
            }
        });
    }

    // 2. Folder Pie Chart
    const ctxPie = document.getElementById('folderPieChart')?.getContext('2d');
    if (ctxPie) {
        if (folderPieChartInstance) folderPieChartInstance.destroy();
        const topF = data.topFolders.slice(0, 5);
        folderPieChartInstance = new Chart(ctxPie, {
            type: 'pie',
            data: {
                labels: topF.map(f => f.name),
                datasets: [{
                    data: topF.map(f => f.size),
                    backgroundColor: ['#ffffff', '#a3a3a3', '#737373', '#404040', '#262626'],
                    borderWidth: 1,
                    borderColor: '#000000'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'right', labels: { color: '#a3a3a3', font: { family: 'monospace', size: 10 } } },
                    tooltip: { callbacks: { label: item => ` ${item.label}: ${formatBytes(item.raw)}` } }
                }
            }
        });
    }
}

function renderTopFilesTable(files) {
    const tbody = document.getElementById('topFilesTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (!files || files.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="p-4 text-center text-neutral-500">No large files found in this path.</td></tr>`;
        return;
    }

    files.slice(0, 50).forEach(f => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-neutral-900/50 transition';
        tr.innerHTML = `
            <td class="p-3 truncate max-w-xs" title="${f.path}">${f.name}</td>
            <td class="p-3 text-neutral-400 uppercase text-[10px]">${f.ext || 'FILE'}</td>
            <td class="p-3 font-bold text-white">${formatBytes(f.size)}</td>
            <td class="p-3 text-right">
                <button class="px-2.5 py-1 rounded bg-neutral-900 border border-neutral-800 hover:bg-white hover:text-black font-semibold text-[10px] transition btn-open-file" data-path="${f.path}">
                    Open Folder
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.btn-open-file').forEach(b => {
        b.addEventListener('click', () => {
            const p = b.getAttribute('data-path');
            window.electronAPI?.openPath(p);
        });
    });
}

// Cleaner Logic
async function loadCleanerSizes() {
    if (!window.electronAPI) return;
    try {
        const res = await window.electronAPI.calculateCleanerSizes();
        document.getElementById('cleanerTempSize').innerText = formatBytes(res.temp.size);
        document.getElementById('cleanerTempCount').innerText = `${res.temp.count} files`;

        document.getElementById('cleanerCacheSize').innerText = formatBytes(res.cache.size);
        document.getElementById('cleanerCacheCount').innerText = `${res.cache.count} files`;

        document.getElementById('cleanerPrefetchSize').innerText = formatBytes(res.prefetch.size);
        document.getElementById('cleanerPrefetchCount').innerText = `${res.prefetch.count} files`;
    } catch (e) {
        console.error('Error fetching cleaner sizes:', e);
    }
}

document.getElementById('btnCleanTemp')?.addEventListener('click', async () => {
    const btn = document.getElementById('btnCleanTemp');
    btn.innerText = 'Cleaning...';
    const res = await window.electronAPI?.cleanTemp();
    totalCleanedBytes += (res.freed || 0);
    document.getElementById('metricCleaned').innerText = formatBytes(totalCleanedBytes);
    btn.innerText = 'Cleaned!';
    setTimeout(() => { btn.innerText = 'Clean'; loadCleanerSizes(); }, 1500);
});

document.getElementById('btnCleanCache')?.addEventListener('click', async () => {
    const btn = document.getElementById('btnCleanCache');
    btn.innerText = 'Cleaning...';
    const res = await window.electronAPI?.cleanCache();
    totalCleanedBytes += (res.freed || 0);
    document.getElementById('metricCleaned').innerText = formatBytes(totalCleanedBytes);
    btn.innerText = 'Cleaned!';
    setTimeout(() => { btn.innerText = 'Clean'; loadCleanerSizes(); }, 1500);
});

document.getElementById('btnCleanPrefetch')?.addEventListener('click', async () => {
    const btn = document.getElementById('btnCleanPrefetch');
    btn.innerText = 'Cleaning...';
    const res = await window.electronAPI?.cleanPrefetch();
    totalCleanedBytes += (res.freed || 0);
    document.getElementById('metricCleaned').innerText = formatBytes(totalCleanedBytes);
    btn.innerText = 'Cleaned!';
    setTimeout(() => { btn.innerText = 'Clean'; loadCleanerSizes(); }, 1500);
});

document.getElementById('btnCleanAll')?.addEventListener('click', async () => {
    const btn = document.getElementById('btnCleanAll');
    btn.innerText = 'Purging all junk...';
    const [r1, r2, r3] = await Promise.all([
        window.electronAPI?.cleanTemp(),
        window.electronAPI?.cleanCache(),
        window.electronAPI?.cleanPrefetch()
    ]);
    const freed = (r1?.freed || 0) + (r2?.freed || 0) + (r3?.freed || 0);
    totalCleanedBytes += freed;
    document.getElementById('metricCleaned').innerText = formatBytes(totalCleanedBytes);
    btn.innerText = `Freed ${formatBytes(freed)}!`;
    setTimeout(() => { btn.innerText = 'Clean All Items'; loadCleanerSizes(); }, 2000);
});

// Update Checker
document.getElementById('btnCheckUpdate')?.addEventListener('click', async () => {
    const btn = document.getElementById('btnCheckUpdate');
    const msg = document.getElementById('updateStatusMsg');
    btn.innerText = 'Checking...';
    btn.disabled = true;

    try {
        const update = await window.electronAPI?.checkUpdates();
        msg.innerText = `✓ Up to date! Version ${update.latestVersion} (Latest stable release).`;
        btn.innerText = 'Up to date';
    } catch {
        msg.innerText = 'Could not check updates at this moment.';
        btn.innerText = 'Check for Updates';
    } finally {
        btn.disabled = false;
    }
});

// Customization Engine (Font & Accent Colors)
function applyFont(fontName) {
    document.documentElement.style.setProperty('--app-font', fontName);
    localStorage.setItem('disk_analyzer_font', fontName);
    
    document.querySelectorAll('.font-btn').forEach(btn => {
        if (btn.getAttribute('data-font') === fontName) {
            btn.classList.add('accent-border');
        } else {
            btn.classList.remove('accent-border');
        }
    });
}

function applyAccent(colorHex, glowRgba) {
    document.documentElement.style.setProperty('--accent-color', colorHex);
    document.documentElement.style.setProperty('--accent-glow', glowRgba);
    document.documentElement.style.setProperty('--accent-border', colorHex + '40');
    localStorage.setItem('disk_analyzer_accent_color', colorHex);
    localStorage.setItem('disk_analyzer_accent_glow', glowRgba);

    document.querySelectorAll('.color-btn').forEach(btn => {
        if (btn.getAttribute('data-color') === colorHex) {
            btn.classList.add('accent-border');
        } else {
            btn.classList.remove('accent-border');
        }
    });
}

document.querySelectorAll('.font-btn').forEach(b => {
    b.addEventListener('click', () => applyFont(b.getAttribute('data-font')));
});

document.querySelectorAll('.color-btn').forEach(b => {
    b.addEventListener('click', () => {
        const c = b.getAttribute('data-color');
        const g = b.getAttribute('data-glow');
        applyAccent(c, g);
    });
});

document.getElementById('btnResetStyles')?.addEventListener('click', () => {
    applyFont('Inter');
    applyAccent('#ffffff', 'rgba(255,255,255,0.12)');
});

// Refresh button
document.getElementById('btnRefreshDrives')?.addEventListener('click', () => {
    loadDrives();
    loadCleanerSizes();
});

// Init on Launch
window.addEventListener('DOMContentLoaded', async () => {
    // Saved preferences
    const savedLang = localStorage.getItem('disk_analyzer_lang') || 'en';
    const savedFont = localStorage.getItem('disk_analyzer_font') || 'Inter';
    const savedAccent = localStorage.getItem('disk_analyzer_accent_color') || '#ffffff';
    const savedGlow = localStorage.getItem('disk_analyzer_accent_glow') || 'rgba(255,255,255,0.12)';

    document.getElementById('langSelect').value = savedLang;
    setLanguage(savedLang);
    applyFont(savedFont);
    applyAccent(savedAccent, savedGlow);

    // Check Admin status
    if (window.electronAPI) {
        const adm = await window.electronAPI.checkAdmin();
        const dot = document.getElementById('adminStatusDot');
        const lbl = document.getElementById('adminStatusLabel');
        if (adm?.isAdmin) {
            dot.className = 'w-2 h-2 rounded-full bg-emerald-400';
            lbl.innerText = 'Admin Elevated';
        } else {
            dot.className = 'w-2 h-2 rounded-full bg-amber-400';
            lbl.innerText = 'Standard User';
        }
    }

    loadDrives();
    loadCleanerSizes();
});
