<div align="center">

# ⚡ Disk Analyzer Pro Titanium (v4.0)

<p align="center">
  <strong>Next-Gen NVMe/SSD Storage Analyzer, Visual Treemap, Hash Duplicate Finder & Forensic Optimization Suite for Windows</strong>
</p>

[![Version](https://img.shields.io/badge/version-4.0.0--titanium-white.svg?style=for-the-badge&logo=electron)](https://github.com)
[![Platform](https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-black.svg?style=for-the-badge&logo=windows)](https://github.com)
[![UI](https://img.shields.io/badge/UI-Tailwind%20CSS%20OLED%20Black-000000.svg?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/license-MIT-lightgrey.svg?style=for-the-badge)](LICENSE)

<br/>

</div>

---

## 📖 Overview

**Disk Analyzer Pro Titanium v4.0** is an enterprise-grade desktop storage inspection and maintenance suite built for modern Windows machines. Designed with a pure pitch-black **OLED aesthetic**, zero-bloat **Tailwind CSS**, and direct **Windows CIM & WMI low-level telemetry**, it helps you reclaim tens of gigabytes of disk space and monitor NVMe/SSD drive health.

---

## ✨ Killer Features

### 🗺️ 1. Interactive SpaceSniffer / WizTree Visual Treemap
- Proportionally sized rectangular interactive blocks corresponding to file/folder gigabytes.
- Click to drill down / zoom into any directory hierarchy in real time.
- Direct integration to reveal items in Windows Explorer.

### 🔍 2. Rapid MD5 Hash Duplicate Finder
- Rapid partial-chunk hashing (64KB headers) to swiftly pinpoint identical large files, duplicate movies, downloads, and redundant ISO backups.
- One-click duplicate elimination while preserving your primary master file.

### 🕒 3. "What's Eating My Space?" Snapshot Comparison
- Take instantaneous snapshots of your entire disk state.
- Run diff checks across different dates to discover which hidden cache or app consumed storage (`+14.2 GB in AppData\Local\...`).

### 🌡️ 4. S.M.A.R.T. SSD & NVMe Health Telemetry
- Reads real-time hardware metrics via `Get-PhysicalDisk` and CIM controllers:
  - **Drive Life & Wear Level** (`98% Health`)
  - **Live Operating Temperature** (`34°C`)
  - **Estimated TBW (Terabytes Written)**

### ⏱️ 5. Ghost / Stale Files Identifier
- Surfaces large files (>50MB) that haven't been accessed for **over 180 days**, exposing forgotten game installers, old virtual machines, and screen recordings.

### ⚡ 6. Developer & System Cache Purge Suite
- **Developer Caches:** One-click purge for `node_modules`, `npm-cache`, Python `pip` cache, Rust `cargo` registry, and Gradle caches.
- **System Caches:** Cleans BSOD crash minidumps (`C:\Windows\Minidump`), Delivery Optimization cache, and Windows `%TEMP%`.

### 🔒 7. Military Zero-Fill Secure File Shredder
- Overwrites physical sectors with binary zeros (`0x00`) before unlinking, preventing forensic file recovery.

### 🎛️ 8. Live Customization Studio
- **6 Modern Typefaces:** *Inter, Plus Jakarta Sans, Outfit, Montserrat, JetBrains Mono, Fira Code*.
- **6 Accent Glow Themes:** *Pure White, Cyber Sky, Neon Violet, Emerald, Crimson, Amber Gold*.

### 🌍 9. 10 Global Languages
- 🇺🇸 English, 🇪🇸 Español, 🇩🇪 Deutsch, 🇫🇷 Français, 🇷🇺 Русский, 🇨🇳 简体中文, 🇯🇵 日本語, 🇧🇷 Português, 🇮🇹 Italiano, 🇰🇷 한국어.

### 📑 10. Audit Report Exporter
- One-click export to CSV & JSON for IT inventory storage audits.

---

## 📸 Architecture & Tech Stack

```
Disk Analyzer Pro Titanium
├── Frontend: Electron + HTML5 Canvas + Tailwind CSS (OLED Theme)
├── Visualizations: Chart.js + Custom Dynamic Treemap Squarifier Engine
├── Backend: Node.js IPC + Crypto Hashing (MD5 Chunk Streamer)
└── Low-Level OS: PowerShell CIM (Win32_LogicalDisk & MSStorageDriver Telemetry)
```

---

## 🚀 Quick Start & Installation

### Prerequisites
- Windows 10 or Windows 11 (64-bit)
- [Node.js](https://nodejs.org) (v18.0.0 or higher recommended)

### Setup Steps

1. **Clone or Download the Repository:**
   ```bash
   git clone https://github.com/your-username/disk-analyzer-pro.git
   cd disk-analyzer-pro
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Launch with Administrator Privileges:**
   - **Option A (PowerShell script):** Right-click `start-admin.ps1` $\rightarrow$ **Run with PowerShell**
   - **Option B (Terminal):** Open Command Prompt / PowerShell as Administrator and run:
     ```bash
     npm start
     ```

---

## 🛠️ Building Standalone Executables (.exe / Portable)

To generate a standalone Windows installer or portable `.exe`:

```bash
npm run build
```

The output binary will be saved in the `dist/` directory:
- `dist/Disk Analyzer Pro Ultimate Setup 4.0.0.exe` (NSIS Installer)
- `dist/win-unpacked/` (Standalone Portable Folder)

---

## 📁 Repository Structure

```
.
├── index.html        # OLED layout, sidebar matrix, navigation tabs & views
├── app.js            # Frontend logic, Treemap engine, SMART widgets & Chart.js
├── main.js           # Electron backend, disk scanner, CIM telemetry & cleaners
├── preload.js        # Secure context-isolated IPC bridge
├── translations.js   # 10 language dictionary maps
├── package.json      # Node & Electron build manifest
├── start-admin.ps1   # Auto-elevated administrative launcher script
└── README.md         # Documentation & GitHub showcase
```

---

## 🔒 Security & Safety

- **Safe-by-Design:** Protected Windows system directories (`System Volume Information`, `$WinREAgent`) are shielded from accidental deletion.
- **Explicit Confirmation:** File shredder and duplicate eliminator require explicit user confirmation before modifying disks.

---

## 📄 License

This project is licensed under the **MIT License** — feel free to use, modify, and distribute for personal or commercial projects.
