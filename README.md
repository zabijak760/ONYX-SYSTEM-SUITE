# ONYX SYSTEM SUITE

**Next-Gen Pitch-Black OLED Storage Engine, S.M.A.R.T. Controller Telemetry & Windows Performance Optimizer**

---

## Overview

Onyx System Suite is a high-performance desktop storage and performance engineering suite for Windows 10 & 11. Built with a pure OLED pitch-black aesthetic (#000000), Tailwind CSS, and direct Windows CIM/WMI kernel telemetry, Onyx gives power users, gamers, and developers full visibility and control over storage health, memory working sets, and system latency.

---

## Key Capabilities

### 1. Performance & Kernel Engine
- **RAM & Standby Cache Purge:** Flushes working sets and standby memory cache without rebooting (frees 2–6 GB instantly).
- **SSD Hardware TRIM:** Dispatches wear-leveling and block unmap commands to NVMe/SSDs to preserve peak read/write speeds.
- **NTFS Latency Optimization:** Disables last-access timestamp writes and 8.3 short filename creation to accelerate directory indexing.
- **Ultimate Performance Scheme:** Unlocks and activates Windows' hidden zero-latency power scheme.
- **Startup Delay Analyzer:** Detects heavy registry autostart applications and estimates boot delay impact.
- **Windows Telemetry & Privacy Debloat:** Disables Bing Web search in Start menu, diagnostic telemetry, and GameDVR background recording.
- **DNS & Network Stack Flush:** Flushes resolver caches and NetBIOS routing tables to eliminate latency spikes.

### 2. Proportional Visual Treemap
- Real-time proportional block visualizer where box area matches folder size in gigabytes.
- Click to drill down into subdirectories or open directly in Windows Explorer.

### 3. Rapid MD5 Hash Duplicate Finder
- Fast 64KB byte-header hashing to identify duplicate videos, ISOs, and downloads across disks.
- One-click duplicate elimination while preserving primary copies.

### 4. Hardware S.M.A.R.T. Telemetry
- Real-time telemetry directly from physical disk controllers:
  - Drive Life & Wear Level (e.g. 98% Health)
  - Operating Temperature (e.g. 34°C)
  - Total Terabytes Written (TBW)

### 5. Storage Snapshot Diff
- Point-in-time snapshot comparison engine to identify silent growth deltas over time.

### 6. System & Developer Artifact Cleaner
- Purges `npm-cache`, `pip`, `cargo` registry caches, Windows BSOD minidumps, Delivery Optimization cache, and `%TEMP%`.

### 7. Zero-Fill File Shredder
- Overwrites physical file sectors with binary zeros (0x00) before unlinking, preventing forensic data recovery.

### 8. Customization Studio
- Typography selection (Inter, Plus Jakarta Sans, Outfit, JetBrains Mono) and monochrome accent palette.

### 9. Multi-Language Support
- English, Spanish, German, French, Russian, Chinese, Japanese, Portuguese, Italian, Korean.

---

## Quick Start

### Requirements
- Windows 10 or Windows 11 (64-bit)
- Node.js (v18.0.0 or higher)

### Setup & Run
1. Download all files into a directory (e.g. `C:\OnyxSystemSuite`).
2. Run with elevated privileges:
   - Right-click `start-admin.ps1` -> Run with PowerShell
   - Or run `npm install && npm start` in an elevated terminal.

---

## License

This project is licensed under the MIT License.
