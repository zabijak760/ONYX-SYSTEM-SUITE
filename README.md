# ONYX SYSTEM SUITE (OFFICIAL RELEASE v6.0)

**The Pitch-Black OLED Storage Matrix, S.M.A.R.T. Telemetry, Deep Uninstaller, BSOD Crash Analyzer & Windows Performance Suite**

---

## ◈ Overview

**Onyx System Suite v6.0** is an all-in-one low-level Windows tuning, hardware diagnostic, and storage intelligence workstation. Designed with a pure pitch-black OLED aesthetic (#000000), Tailwind CSS, and direct CIM/WMI kernel integration, Onyx operates with elevated privileges to deliver immediate latency reduction, hardware verification, and deep residual cleanup without emojis, bloat, or background telemetry.

---

## ◈ Architecture & Feature Matrix

### 1. Performance & Kernel Engine
- **RAM & Standby Cache Purge:** Flushes process working-sets and standby memory pages to reclaim 2–6 GB immediately.
- **Low-Latency Game Boost Profile:** Configures 0.5ms Windows Timer Resolution, suspends background search indexing, and elevates GPU task priorities.
- **Windows Service Profiles:** One-click presets for Standard, Minimalist (disables Print Spooler, Remote Registry, DiagTrack), and Creator/Audio.
- **SSD Hardware TRIM:** Dispatches block unmap and wear-leveling instructions directly to NVMe/SSD controllers.
- **NTFS Latency Speedup:** Disables last-access timestamp writes and legacy 8.3 filename generation.
- **Ultimate Performance Scheme:** Unlocks Windows' hidden zero-latency power scheme.
- **Startup Impact Registry Table:** Reads autostart registry entries and estimates boot delay per application.
- **Privacy & Telemetry Debloat:** Disables Bing Start Menu searches, Cortana telemetry, and GameDVR background hooks.
- **DNS & Network Stack Flush:** Clears resolver cache and NetBIOS routing tables.

### 2. Diagnostics & Crash Forensics
- **BSOD Crash Minidump Analyzer:** Parses `C:\Windows\Minidump` and `MEMORY.DMP` to extract bugcheck codes, faulty kernel drivers (`nvlddmkm.sys`, etc.), root causes, and remediation guidance.
- **Hardware S.M.A.R.T. Telemetry:** Physical controller queries: Health percentage, Operating temperature (°C), Media type (NVMe/SSD), and Total Terabytes Written (TBW).
- **Power & Battery Wear Diagnostics:** Design Capacity vs. Current Full Charge Capacity (% Wear Level) and real-time power draw metrics.

### 3. Application & Component Store Cleaner
- **Deep Application Uninstaller:** Executes native uninstallation and performs automated residual file & registry cleanup across `AppData\Roaming`, `AppData\Local`, `ProgramData`, and registry keys.
- **WinSxS Component Store Purge:** Executes `DISM /Online /Cleanup-Image /StartComponentCleanup /ResetBase` to permanently purge superseded Windows update backups.
- **System File Checker (SFC):** Automated execution of `sfc /scannow` to verify protected OS files.
- **System & Developer Artifact Cleaner:** Purges `npm-cache`, `pip`, `cargo` build caches, Windows BSOD crash minidumps, Delivery Optimization cache, and `%TEMP%`.

### 4. Storage Intelligence & Zero-Fill
- **Proportional Visual Treemap:** SpaceSniffer/WizTree-style proportional block geometry with drill-down exploration.
- **Rapid MD5 Hash Duplicate Finder:** Fast 64KB byte-header hashing across volumes with one-click duplicate copy deletion.
- **Stale & Ghost Files Filter:** Flags inactive files (>30MB untouched for >180 days).
- **Storage Delta Tracking (Snapshots):** Point-in-time snapshot baseline recording to track folder size growth over time.
- **Military Zero-Fill File Shredder:** Overwrites physical file sectors with binary zeros (0x00) before unlinking.

### 5. GPU & Display Pipeline
- **Dedicated VRAM Telemetry:** Queries video controller memory allocation and driver build version.
- **Display Driver Recovery Hook:** Refreshes the display pipeline and clears Desktop Window Manager (DWM) texture working sets without rebooting.

### 6. Process CPU Priority & Thread Allocator
- **Thread Priority Elevation:** Assign High or RealTime execution priority to CPU-intensive workflows.
- **Live Memory Working-Set Monitor:** Identifies live process memory footprint and CPU utilization.

### 7. Storage Controller Benchmark & 4K IOPS
- **Sequential Read / Write:** Measures real-world sustained throughput in MB/s.
- **Random 4K Q1T1 IOPS:** Validates drive seek performance and controller roundtrip latency (ms).

### 8. Customization Studio & Hardware Certificate
- **8 Monochrome & Accent Tones:** Pure White (100%), Titanium Silver, Cool Slate, Charcoal Neutral, Cyber Sky, Terminal Emerald, Amber Gold, Crimson Red.
- **4 Shadow Styles:** Flat OLED (0px), Soft Diffusion (4px), Elevated Contrast (14px), Ambient Glow Aura.
- **4 Corner Geometries:** Industrial Square (0px), Subtle Curve (4px), Standard Modern (8px), Rounded Aero (16px).
- **4 Typefaces:** Inter Sans, Plus Jakarta Sans, Space Grotesk, JetBrains Mono.
- **Hardware Health Certificate Generator:** Generates a formal HTML/PDF specification and health audit report.
- **Windows Explorer Shell Integration & Auto-Pilot:** Native context menu integration and autonomous background RAM threshold monitoring (>85%).

---

## ◈ Quick Start

### Requirements
- Windows 10 or Windows 11 (64-bit)
- Node.js (v18.0.0 or higher)

### Setup & Run
1. Place all project files in a folder (e.g. `C:\OnyxSystemSuite`).
2. Run with elevated privileges:
   - Right-click `start-admin.ps1` -> Run with PowerShell
   - Or execute `npm install && npm start` in an elevated terminal.

### Building Standalone Executable (.exe / Portable)
```bash
# Build NSIS Installer and Portable .exe
npm run build

# Or portable only
npm run build:portable
```
The compiled binaries will be output to the `dist/` directory.

---

## ◈ License

This project is licensed under the MIT License.
