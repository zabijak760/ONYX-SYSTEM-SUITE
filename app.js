// ========================================================
// Disk Analyzer Pro v4.0 Titanium — Core Frontend Engine
// ========================================================

let currentDrives = [];
let currentScanData = null;
let sidebarChartInstance = null;
let fileTypesChartInstance = null;
let folderPieChartInstance = null;
let currentLanguage = 'en';
let totalCleanedBytes = 0;
let selectedShredFilePath = null;
let treemapCurrentNode = null;
let treemapHistory = [];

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

        const t = translations[currentLanguage] || translations.en;
        const titleMap = {
            'view-dashboard': [t.dashboard, 'Real-time disk metrics & S.M.A.R.T. health telemetry'],
            'view-treemap': [t.treemap, 'SpaceSniffer & WizTree interactive visual layout'],
            'view-scanner': [t.scanner, 'Deep recursive filesystem scan & file distribution'],
            'view-duplicates': [t.duplicates, 'Identify and purge redundant identical files'],
            'view-snapshots': [t.snapshots, 'Compare historical scan diffs & growth delta'],
            'view-cleaner': [t.cleaner, 'Purge dev caches (node_modules/pip), temp and dumps'],
            'view-shredder': [t.shredder, 'Irreversible zero-fill byte-level physical erasure'],
            'view-tips': [t.tips, 'SSD lifecycle, trim & wear-leveling recommendations'],
            'view-customize': [t.customize, 'Fine-tune typography, accent glows, and OLED contrast'],
            'view-settings': [t.settings, 'Application configurations and version integrity']
        };

        const [hTitle, hSub] = titleMap[target] || ['Disk Analyzer Pro Titanium', ''];
        document.getElementById('viewHeaderTitle').innerText = hTitle;
        document.getElementById('viewHeaderSub').innerText = hSub;

        if (target === 'view-treemap' && currentScanData?.treemap) {
            renderTreemap(currentScanData.treemap);
        }
    });
});

// Update Language
function setLanguage(lang) {
    currentLanguage = lang;
    const t = translations[lang] || translations.en;

    document.getElementById('nav-dashboard').innerText = t.dashboard;
    document.getElementById('nav-treemap').innerText = t.treemap;
    document.getElementById('nav-scanner').innerText = t.scanner;
    document.getElementById('nav-duplicates').innerText = t.duplicates;
    document.getElementById('nav-snapshots').innerText = t.snapshots;
    document.getElementById('nav-cleaner').innerText = t.cleaner;
    document.getElementById('nav-shredder').innerText = t.shredder;
    document.getElementById('nav-tips').innerText = t.tips;
    document.getElementById('nav-customize').innerText = t.customize;
    document.getElementById('nav-settings').innerText = t.settings;
    document.getElementById('labelAnalytics').innerText = t.analytics;

    document.getElementById('labelTotalCap').innerText = t.totalStorage;
    document.getElementById('labelUsedCap').innerText = t.usedStorage;
    document.getElementById('labelFreeCap').innerText = t.freeStorage;
    document.getElementById('labelCleanedCap').innerText = t.cleanedStorage;
    document.getElementById('hdrDrives').innerText = t.driveOverview;
    document.getElementById('staleFilesTitle').innerText = t.staleFilesTitle;
}

document.getElementById('langSelect')?.addEventListener('change', (e) => {
    setLanguage(e.target.value);
    localStorage.setItem('disk_analyzer_lang', e.target.value);
});

// 1. Dashboard: Load Drives & S.M.A.R.T. Health
async function loadDrivesAndSmart() {
    if (!window.electronAPI) return;
    try {
        const [drives, smart] = await Promise.all([
            window.electronAPI.getDrives(),
            window.electronAPI.getSmartHealth()
        ]);
        currentDrives = drives;
        renderDrives(drives);
        renderSmartTelemetry(smart);
        updateSidebarChart(drives);
    } catch (e) {
        console.error('Telemetry fetch error:', e);
    }
}

function renderSmartTelemetry(smartList) {
    const grid = document.getElementById('smartGrid');
    if (!grid) return;
    grid.innerHTML = '';

    smartList.forEach(item => {
        const card = document.createElement('div');
        card.className = 'bg-oled-card border border-oled-border rounded-xl p-4 shadow-oled-card flex flex-col justify-between';
        
        card.innerHTML = `
            <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full ${item.healthStatus === 'Healthy' ? 'bg-emerald-400' : 'bg-amber-400'}"></span>
                    <span class="text-xs font-black text-white truncate max-w-[150px]">${item.name}</span>
                </div>
                <span class="text-[9px] font-mono px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-300">${item.mediaType}</span>
            </div>
            <div class="grid grid-cols-3 gap-2 mt-4 text-center border-t border-neutral-900 pt-3">
                <div>
                    <div class="text-[9px] font-mono uppercase text-neutral-500">Health</div>
                    <div class="text-sm font-bold text-emerald-400 font-mono mt-0.5">${item.wearPercent}%</div>
                </div>
                <div>
                    <div class="text-[9px] font-mono uppercase text-neutral-500">Temp</div>
                    <div class="text-sm font-bold text-neutral-200 font-mono mt-0.5">${item.temperature}°C</div>
                </div>
                <div>
                    <div class="text-[9px] font-mono uppercase text-neutral-500">Wear</div>
                    <div class="text-sm font-bold text-neutral-300 font-mono mt-0.5">${item.tbw}</div>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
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
        card.className = 'group bg-oled-card border border-oled-border rounded-xl p-5 shadow-oled-card hover:shadow-oled-hover hover:border-neutral-700 transition-all duration-300 flex flex-col justify-between cursor-pointer';
        
        card.innerHTML = `
            <div>
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white group-hover:scale-105 transition-transform">
                            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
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
            document.querySelector('[data-target="view-scanner"]')?.click();
            const scanInput = document.getElementById('inputScanPath');
            if (scanInput) scanInput.value = drive.deviceId + '\\';
            document.getElementById('btnStartScan')?.click();
        });

        grid.appendChild(card);
    });

    document.getElementById('metricTotal').innerText = formatBytes(totalAll);
    document.getElementById('metricUsed').innerText = formatBytes(usedAll);
    document.getElementById('metricFree').innerText = formatBytes(freeAll);
    const overallPct = totalAll > 0 ? ((usedAll / totalAll) * 100).toFixed(1) : 0;
    document.getElementById('metricUsedPct').innerText = `${overallPct}% filled`;
    document.getElementById('metricFreePct').innerText = `${(100 - overallPct).toFixed(1)}% available`;
    document.getElementById('drivesCount').innerText = `${drives.length} Active`;
}

// Sidebar Donut Chart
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

    if (sidebarChartInstance) sidebarChartInstance.destroy();
    const ctx = canvas.getContext('2d');
    sidebarChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Used Space', 'Free Space'],
            datasets: [{
                data: [totalUsed, totalFree],
                backgroundColor: ['#ffffff', '#222222'],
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
                        label: item => ` ${item.label}: ${formatBytes(item.raw)}`
                    }
                }
            }
        }
    });
}

// 2. Interactive Treemap Layout Algorithm (SpaceSniffer & WizTree Style)
function renderTreemap(rootNode) {
    treemapCurrentNode = rootNode;
    const container = document.getElementById('treemapCanvas');
    const pathLabel = document.getElementById('treemapCurrentPath');
    if (!container) return;
    container.innerHTML = '';
    if (pathLabel) pathLabel.innerText = rootNode.path || rootNode.name;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 550;

    const children = (rootNode.children || []).filter(c => c.value > 0);
    if (children.length === 0) {
        container.innerHTML = `<div class="p-12 text-center text-xs font-mono text-neutral-500">No subdirectories to visualize for this folder.</div>`;
        return;
    }

    // Squarify / Slice-and-dice layout
    layoutTreemap(children, 0, 0, width, height, rootNode.value);
}

function layoutTreemap(nodes, x, y, w, h, totalVal) {
    const container = document.getElementById('treemapCanvas');
    let currentX = x;
    let currentY = y;
    const isHorizontal = w >= h;

    nodes.sort((a, b) => b.value - a.value);

    nodes.forEach((node, idx) => {
        const ratio = totalVal > 0 ? (node.value / totalVal) : 0;
        let nw, nh, nx, ny;

        if (isHorizontal) {
            nw = Math.max(1, w * ratio);
            nh = h;
            nx = currentX;
            ny = y;
            currentX += nw;
        } else {
            nw = w;
            nh = Math.max(1, h * ratio);
            nx = x;
            ny = currentY;
            currentY += nh;
        }

        if (nw > 3 && nh > 3) {
            const cell = document.createElement('div');
            cell.className = 'treemap-cell';
            cell.style.left = `${nx}px`;
            cell.style.top = `${ny}px`;
            cell.style.width = `${nw}px`;
            cell.style.height = `${nh}px`;

            // Grayscale tones with high contrast
            const shades = ['#ffffff', '#e5e5e5', '#d4d4d4', '#a3a3a3', '#737373', '#525252', '#262626', '#171717'];
            const color = shades[idx % shades.length];
            const isLight = idx < 4;

            cell.style.backgroundColor = color;
            cell.style.color = isLight ? '#000000' : '#ffffff';

            if (nw > 60 && nh > 35) {
                cell.innerHTML = `
                    <div class="p-1.5 font-mono text-[10px] leading-tight select-none">
                        <div class="font-black truncate">${node.name}</div>
                        <div class="opacity-80">${formatBytes(node.value)}</div>
                    </div>
                `;
            }

            cell.addEventListener('click', () => {
                if (node.children && node.children.length > 0) {
                    treemapHistory.push(treemapCurrentNode);
                    renderTreemap(node);
                } else if (node.path) {
                    window.electronAPI?.openPath(node.path);
                }
            });

            container.appendChild(cell);
        }
    });
}

document.getElementById('btnTreemapZoomOut')?.addEventListener('click', () => {
    if (treemapHistory.length > 0) {
        const prev = treemapHistory.pop();
        renderTreemap(prev);
    }
});

document.getElementById('btnTreemapRescan')?.addEventListener('click', () => {
    document.querySelector('[data-target="view-scanner"]')?.click();
    document.getElementById('btnStartScan')?.click();
});

// 3. Deep Scanner & Stale Files
document.getElementById('btnBrowseFolder')?.addEventListener('click', async () => {
    const p = await window.electronAPI?.selectFolder();
    if (p) document.getElementById('inputScanPath').value = p;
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
        const scanRes = await window.electronAPI?.scanFolder(targetPath, { skipSystem, maxDepth });
        currentScanData = scanRes;

        statusBox?.classList.add('hidden');
        resultsContainer?.classList.remove('hidden');

        document.getElementById('resScannedSize').innerText = formatBytes(scanRes.totalSize);
        document.getElementById('resTotalFiles').innerText = scanRes.totalFiles.toLocaleString();
        document.getElementById('resTotalFolders').innerText = scanRes.totalFolders.toLocaleString();

        renderScanCharts(scanRes);
        renderTopFilesTable(scanRes.topFiles);
        renderStaleFilesTable(scanRes.staleFiles);

    } catch (e) {
        console.error('Scan error:', e);
        statusBox?.classList.add('hidden');
    }
});

function renderScanCharts(data) {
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
                    tooltip: { callbacks: { label: item => ` ${formatBytes(item.raw)}` } }
                }
            }
        });
    }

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
        b.addEventListener('click', () => window.electronAPI?.openPath(b.getAttribute('data-path')));
    });
}

function renderStaleFilesTable(files) {
    const tbody = document.getElementById('staleFilesTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (!files || files.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="p-3 text-center text-neutral-500">No inactive ghost files detected.</td></tr>`;
        return;
    }

    files.forEach(f => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-neutral-900/50 transition';
        tr.innerHTML = `
            <td class="p-2.5 truncate max-w-xs" title="${f.path}">${f.name}</td>
            <td class="p-2.5 font-bold text-white">${formatBytes(f.size)}</td>
            <td class="p-2.5 text-amber-400">${f.daysInactive} days ago</td>
            <td class="p-2.5 text-right">
                <button class="px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 hover:bg-white hover:text-black font-semibold text-[10px] transition btn-open-file" data-path="${f.path}">
                    Inspect
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.btn-open-file').forEach(b => {
        b.addEventListener('click', () => window.electronAPI?.openPath(b.getAttribute('data-path')));
    });
}

// 4. Duplicate File Finder
document.getElementById('btnRunDuplicates')?.addEventListener('click', async () => {
    const btn = document.getElementById('btnRunDuplicates');
    const folder = document.getElementById('inputDupPath')?.value || 'C:\\Users';
    btn.innerText = 'Hashing & Searching...';
    btn.disabled = true;

    try {
        const dups = await window.electronAPI?.findDuplicates(folder, 5);
        renderDuplicates(dups);
    } catch (e) {
        console.error('Duplicate search failed:', e);
    } finally {
        btn.innerText = 'Scan For Duplicates';
        btn.disabled = false;
    }
});

function renderDuplicates(dups) {
    const container = document.getElementById('duplicateList');
    const wastedLabel = document.getElementById('dupWastedSpace');
    if (!container) return;
    container.innerHTML = '';

    let totalWasted = 0;
    dups.forEach(d => totalWasted += d.wastedBytes);
    if (wastedLabel) wastedLabel.innerText = `${formatBytes(totalWasted)} Recoverable`;

    if (!dups || dups.length === 0) {
        container.innerHTML = `<div class="p-8 text-center text-xs font-mono text-neutral-500 bg-oled-card border border-oled-border rounded-xl">No duplicate files found in this path.</div>`;
        return;
    }

    dups.forEach((group, idx) => {
        const card = document.createElement('div');
        card.className = 'bg-oled-card border border-oled-border rounded-xl p-4 space-y-3';
        
        let filesHtml = '';
        group.files.forEach((f, fIdx) => {
            const isOriginal = fIdx === 0;
            filesHtml += `
                <div class="flex items-center justify-between p-2 rounded bg-black border border-neutral-900 text-xs font-mono">
                    <div class="flex items-center gap-2 truncate max-w-lg">
                        <span class="text-[9px] px-1.5 py-0.5 rounded ${isOriginal ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'} font-bold">
                            ${isOriginal ? 'KEEP ORIGINAL' : 'DUPLICATE'}
                        </span>
                        <span class="truncate text-neutral-300" title="${f.path}">${f.path}</span>
                    </div>
                    <div class="flex items-center gap-2">
                        ${!isOriginal ? `<button class="px-2 py-1 rounded bg-neutral-900 border border-neutral-800 hover:bg-rose-600 hover:text-white text-[10px] btn-delete-dup" data-path="${f.path}">Delete Copy</button>` : ''}
                    </div>
                </div>
            `;
        });

        card.innerHTML = `
            <div class="flex items-center justify-between text-xs">
                <div class="flex items-center gap-2 font-bold text-white">
                    <span>${group.files[0].name}</span>
                    <span class="text-neutral-500 font-mono">(${formatBytes(group.fileSize)} each)</span>
                </div>
                <span class="text-[10px] font-mono text-rose-400 font-bold">${group.files.length} Copies Found</span>
            </div>
            <div class="space-y-1.5">${filesHtml}</div>
        `;
        container.appendChild(card);
    });

    container.querySelectorAll('.btn-delete-dup').forEach(b => {
        b.addEventListener('click', async () => {
            const p = b.getAttribute('data-path');
            await window.electronAPI?.deleteFiles([p]);
            b.innerText = 'Deleted';
            b.disabled = true;
        });
    });
}

// 5. What's Eating My Space? (Snapshots)
document.getElementById('btnTakeSnapshot')?.addEventListener('click', async () => {
    if (!currentScanData) {
        alert('Please run a Deep Scan first before creating a storage snapshot.');
        return;
    }
    const res = await window.electronAPI?.takeSnapshot(currentScanData);
    if (res?.success) {
        loadSnapshots();
    }
});

async function loadSnapshots() {
    const listContainer = document.getElementById('snapshotList');
    if (!listContainer) return;
    const snaps = await window.electronAPI?.listSnapshots();
    listContainer.innerHTML = '';

    if (!snaps || snaps.length === 0) {
        listContainer.innerHTML = `<div class="text-[10px] font-mono text-neutral-500 p-2">No snapshots stored yet.</div>`;
        return;
    }

    snaps.forEach(snap => {
        const item = document.createElement('div');
        item.className = 'p-3 rounded-lg bg-black border border-oled-border hover:border-neutral-700 transition cursor-pointer flex items-center justify-between text-xs';
        item.innerHTML = `
            <div>
                <div class="font-bold text-white font-mono text-[11px]">${snap.date}</div>
                <div class="text-[10px] text-neutral-500 font-mono">${snap.path}</div>
            </div>
            <span class="font-mono text-neutral-300 font-bold">${formatBytes(snap.totalSize)}</span>
        `;
        item.addEventListener('click', async () => {
            if (!currentScanData) {
                alert('Run a scan on current drives to compare with this historical snapshot.');
                return;
            }
            const diff = await window.electronAPI?.compareSnapshots(snap.id, currentScanData);
            renderSnapshotDiff(diff);
        });
        listContainer.appendChild(item);
    });
}

function renderSnapshotDiff(diff) {
    const tbody = document.getElementById('snapshotDiffTableBody');
    const summary = document.getElementById('snapDiffSummary');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (!diff) {
        tbody.innerHTML = `<tr><td colspan="4" class="p-6 text-center text-neutral-500 font-mono">No differences detected.</td></tr>`;
        return;
    }

    const isGrowing = diff.sizeDelta > 0;
    if (summary) {
        summary.innerText = `Total Net Change: ${isGrowing ? '+' : ''}${formatBytes(diff.sizeDelta)}`;
        summary.className = `text-xs font-mono font-black ${isGrowing ? 'text-rose-400' : 'text-emerald-400'}`;
    }

    (diff.folderChanges || []).forEach(fc => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-neutral-900/50 transition';
        tr.innerHTML = `
            <td class="p-2.5 font-bold text-white truncate max-w-xs">${fc.name}</td>
            <td class="p-2.5 text-neutral-400">${formatBytes(fc.pastSize)}</td>
            <td class="p-2.5 text-white">${formatBytes(fc.currentSize)}</td>
            <td class="p-2.5 text-right font-black ${fc.growth ? 'text-rose-400' : 'text-emerald-400'}">
                ${fc.growth ? '+' : ''}${formatBytes(fc.delta)}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// 6. Cleaner Suite
async function loadCleanerSizes() {
    if (!window.electronAPI) return;
    try {
        const res = await window.electronAPI.calculateCleanerSizes();
        document.getElementById('cleanerTempSize').innerText = formatBytes(res.temp.size);
        document.getElementById('cleanerTempCount').innerText = `${res.temp.count} files`;

        document.getElementById('cleanerDevSize').innerText = formatBytes(res.developer.size);
        document.getElementById('cleanerDevCount').innerText = `${res.developer.count} files`;

        document.getElementById('cleanerDumpSize').innerText = formatBytes(res.systemDumps.size);
        document.getElementById('cleanerDumpCount').innerText = `${res.systemDumps.count} files`;
    } catch (e) {
        console.error('Cleaner error:', e);
    }
}

document.getElementById('btnCleanTemp')?.addEventListener('click', async () => {
    const btn = document.getElementById('btnCleanTemp');
    btn.innerText = 'Cleaning...';
    const res = await window.electronAPI?.cleanTemp();
    totalCleanedBytes += (res?.freed || 0);
    document.getElementById('metricCleaned').innerText = formatBytes(totalCleanedBytes);
    btn.innerText = 'Cleaned!';
    setTimeout(() => { btn.innerText = 'Clean'; loadCleanerSizes(); }, 1500);
});

document.getElementById('btnCleanDev')?.addEventListener('click', async () => {
    const btn = document.getElementById('btnCleanDev');
    btn.innerText = 'Purging...';
    const res = await window.electronAPI?.cleanDeveloper();
    totalCleanedBytes += (res?.freed || 0);
    document.getElementById('metricCleaned').innerText = formatBytes(totalCleanedBytes);
    btn.innerText = 'Purged!';
    setTimeout(() => { btn.innerText = 'Clean'; loadCleanerSizes(); }, 1500);
});

document.getElementById('btnCleanDumps')?.addEventListener('click', async () => {
    const btn = document.getElementById('btnCleanDumps');
    btn.innerText = 'Clearing...';
    const res = await window.electronAPI?.cleanSystemDumps();
    totalCleanedBytes += (res?.freed || 0);
    document.getElementById('metricCleaned').innerText = formatBytes(totalCleanedBytes);
    btn.innerText = 'Cleared!';
    setTimeout(() => { btn.innerText = 'Clean'; loadCleanerSizes(); }, 1500);
});

document.getElementById('btnCleanAll')?.addEventListener('click', async () => {
    const btn = document.getElementById('btnCleanAll');
    btn.innerText = 'Purging all caches...';
    const [r1, r2, r3, r4] = await Promise.all([
        window.electronAPI?.cleanTemp(),
        window.electronAPI?.cleanCache(),
        window.electronAPI?.cleanDeveloper(),
        window.electronAPI?.cleanSystemDumps()
    ]);
    const freed = (r1?.freed || 0) + (r2?.freed || 0) + (r3?.freed || 0) + (r4?.freed || 0);
    totalCleanedBytes += freed;
    document.getElementById('metricCleaned').innerText = formatBytes(totalCleanedBytes);
    btn.innerText = `Freed ${formatBytes(freed)}!`;
    setTimeout(() => { btn.innerText = 'Clean All Items'; loadCleanerSizes(); }, 2000);
});

// 7. Secure File Shredder
document.getElementById('btnBrowseShredFile')?.addEventListener('click', async () => {
    const p = await window.electronAPI?.selectFile();
    if (p) {
        selectedShredFilePath = p;
        document.getElementById('shredFileName').innerText = p.split('\\').pop();
        document.getElementById('shredFilePath').innerText = p;
        document.getElementById('btnConfirmShred').disabled = false;
    }
});

document.getElementById('btnConfirmShred')?.addEventListener('click', async () => {
    if (!selectedShredFilePath) return;
    const btn = document.getElementById('btnConfirmShred');
    btn.innerText = 'Zero-filling physical blocks...';
    btn.disabled = true;

    const res = await window.electronAPI?.shredFile(selectedShredFilePath);
    if (res?.success) {
        btn.innerText = 'Wiped & Unlinked!';
        document.getElementById('shredFileName').innerText = 'File shredded permanently.';
        document.getElementById('shredFilePath').innerText = 'Sector zero-fill verification completed.';
    } else {
        btn.innerText = 'Error wiping file';
    }
});

// 8. Export CSV & JSON
document.getElementById('btnExportCsv')?.addEventListener('click', async () => {
    if (!currentScanData) {
        alert('Please run a Deep Scan before exporting storage audit report.');
        return;
    }
    const res = await window.electronAPI?.exportReport('csv', currentScanData);
    if (res?.success) {
        alert(`Audit CSV saved successfully to: ${res.path}`);
    }
});

// 9. Update Checker
document.getElementById('btnCheckUpdate')?.addEventListener('click', async () => {
    const btn = document.getElementById('btnCheckUpdate');
    const msg = document.getElementById('updateStatusMsg');
    btn.innerText = 'Verifying...';
    btn.disabled = true;

    try {
        const update = await window.electronAPI?.checkUpdates();
        msg.innerText = `✓ Up to date! Version ${update.latestVersion} (Titanium Build).`;
        btn.innerText = 'Up to date';
    } finally {
        btn.disabled = false;
    }
});

// 10. Customization Studio
function applyFont(fontName) {
    document.documentElement.style.setProperty('--app-font', fontName);
    localStorage.setItem('disk_analyzer_font', fontName);
    document.querySelectorAll('.font-btn').forEach(btn => {
        if (btn.getAttribute('data-font') === fontName) btn.classList.add('accent-border');
        else btn.classList.remove('accent-border');
    });
}

function applyAccent(colorHex, glowRgba) {
    document.documentElement.style.setProperty('--accent-color', colorHex);
    document.documentElement.style.setProperty('--accent-glow', glowRgba);
    document.documentElement.style.setProperty('--accent-border', colorHex + '40');
    localStorage.setItem('disk_analyzer_accent_color', colorHex);
    localStorage.setItem('disk_analyzer_accent_glow', glowRgba);

    document.querySelectorAll('.color-btn').forEach(btn => {
        if (btn.getAttribute('data-color') === colorHex) btn.classList.add('accent-border');
        else btn.classList.remove('accent-border');
    });
}

document.querySelectorAll('.font-btn').forEach(b => {
    b.addEventListener('click', () => applyFont(b.getAttribute('data-font')));
});

document.querySelectorAll('.color-btn').forEach(b => {
    b.addEventListener('click', () => applyAccent(b.getAttribute('data-color'), b.getAttribute('data-glow')));
});

document.getElementById('btnResetStyles')?.addEventListener('click', () => {
    applyFont('Inter');
    applyAccent('#ffffff', 'rgba(255,255,255,0.18)');
});

document.getElementById('btnRefreshGlobal')?.addEventListener('click', () => {
    loadDrivesAndSmart();
    loadCleanerSizes();
});

// Initialization
window.addEventListener('DOMContentLoaded', async () => {
    const savedLang = localStorage.getItem('disk_analyzer_lang') || 'en';
    const savedFont = localStorage.getItem('disk_analyzer_font') || 'Inter';
    const savedAccent = localStorage.getItem('disk_analyzer_accent_color') || '#ffffff';
    const savedGlow = localStorage.getItem('disk_analyzer_accent_glow') || 'rgba(255,255,255,0.18)';

    document.getElementById('langSelect').value = savedLang;
    setLanguage(savedLang);
    applyFont(savedFont);
    applyAccent(savedAccent, savedGlow);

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

    loadDrivesAndSmart();
    loadCleanerSizes();
    loadSnapshots();
});
