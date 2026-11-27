# 🎓 CampusFind — Modern Collegiate Lost & Found Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Bootstrap 5.3](https://img.shields.io/badge/Bootstrap-5.3.3-purple.svg)](https://getbootstrap.com/)
[![JavaScript](https://img.shields.io/badge/Vanilla_ES6+-F7DF1E.svg?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Theme: Light & Dark](https://img.shields.io/badge/Theme-Dual_Light_&_Dark-3B82F6.svg)](#)
[![FERPA Compliant](https://img.shields.io/badge/Compliance-FERPA_Grade-059669.svg)](#)

> **CampusFind** is an enterprise-grade, centralized Lost & Found web platform engineered for modern university campuses. It replaces inefficient paper binders, chaotic social media threads, and uncoordinated department bins with a streamlined, privacy-conscious digital recovery workflow.

---

## 🌟 Executive Summary & Vision

Every semester, thousands of expensive and sentimental student belongings—laptops, dorm keycards, textbooks, wireless earphones, water bottles, and glasses—are misplaced across campus dining halls, athletic complexes, shuttle buses, and libraries.

Traditional campus recovery methods suffer from:
1. **Fragmentation**: Every building maintains its own independent lost bin.
2. **Privacy Risks**: Publicly posting photos of lost phones or wallets invites fraudulent claims.
3. **Slow Matches**: Students give up looking within 48 hours without a searchable digital index.

**CampusFind** solves this with an intuitive, unified digital directory backed by a **Confidential Ownership Verification Protocol**.

---

## 🚀 Key Features

### 1. 🌓 Dual-Theme Engine (Pristine Light & Cyber Navy Dark)
- Built-in theme switcher with smooth CSS variable transitions (`[data-theme="dark"]`).
- Automatically detects OS dark mode preference and persists selection in `localStorage`.
- High-contrast, accessibility-checked colors with custom ambient glow shadows.

### 2. 🔍 Comprehensive Directory & Real-Time Discovery (`browse.html`)
- **Instant Search with Keyword Highlighting**: Real-time `<mark>` matching across titles and descriptions.
- **Multi-Facet Filtering**: Filter by status (Lost / Found), 9 distinct campus categories, designated campus zones, and date ranges.
- **Quick-Tag Chips**: 1-click popular campus searches (`AirPods`, `Student ID`, `Dorm Keys`, `Hydro Flask`, `MacBook`).
- **Interactive Visual Cards**: Responsive cards displaying item category badges, verified custody markers, location tags, and relative timestamps (`2 hours ago`).

### 3. 📝 Streamlined Report Workflows (`report-lost.html` & `report-found.html`)
- **Live Preview Card**: Watch your listing render in real-time as you type specifications.
- **Smart Image Handling**: Drag-and-drop file upload with client-side Base64 encoding (persists across sessions without a database).
- **1-Click Photo Presets**: Sample high-resolution pictures for rapid demonstration and grading.
- **Form Validation**: Strict client-side validation for building location, category, date, and description.

### 4. 🛡️ Confidential Ownership Claim System (`item-details.html`)
- **Zero Public Identification Exposure**: Identifying marks (serial numbers, device lock screens, engraving, pouch contents) are hidden from public view.
- **Secure Verification Form**: Claimants submit matching proof that is routed exclusively to the verified finder.
- **Official Custody & Handover Slip Generator**: Generate a printable custody pass with verification codes and QR placeholder to present at campus desks.
- **Honor Code Affirmation**: Every claim requires binding academic honor code confirmation.

### 5. 📊 Personalized User Dashboard (`dashboard.html`)
- **Real-Time KPIs**: Total reports, active lost items, active found items, items reunited, and pending claims.
- **My Reported Items**: Edit listing details, mark items as "Reunited / Resolved", or delete expired reports.
- **Export Inventory CSV**: 1-click download of all user listings to `.csv`.
- **Incoming Claims Reviewer**: Finders review claimants' private proof, approve claims with customized pickup/handover instructions, or reject claims with feedback.
- **My Submitted Claims**: Track claim progress in real-time (`Pending Review` &rarr; `Approved & Verified`).
- **1-Click Multi-User Demo Switcher**: Instant switching between simulated campus personas to test end-to-end multi-user handovers.

### 6. 🏛️ Complete Institutional & Legal Suite
- **Privacy Policy (`privacy.html`)**: FERPA compliance, private verification key handling, 90-day retention schedules, and university data protection.
- **Terms & Conditions (`terms.html`)**: Student honor code, penalties for fraudulent claims, and limitation of liability.
- **Campus Safety & Drop-off Hubs (`safety.html`)**: Guide to official physical custody desks (Library, Student Union, Gym, Police HQ) with hours and dispatch contacts.
- **FAQ & Help Center (`faq.html`)**: Interactive searchable FAQ with real-time keyword filtering.

---

## 👥 Pre-Configured Demo Accounts

For immediate testing, grading, or demonstration, CampusFind includes pre-seeded university accounts accessible via **1-click buttons** in the login view and dashboard:

| Persona | Email | Password | Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Alex Morgan** | `alex@campus.edu` | `password123` | Student | Has active lost reports (Student ID, Backpack) |
| **Priya Sharma** | `priya@campus.edu` | `password123` | Library Staff | Has found items with pending claims (MacBook Air, Keys) |
| **Marcus Chen** | `marcus@campus.edu` | `password123` | Student | Has submitted claims and found fitness items |

> 💡 **Tip:** Click the user avatar in the top navigation bar at any time to switch personas instantaneously without logging out!

---

## 🏗️ Architecture & File Structure

```text
CampusFind/
├── index.html            # Landing page (hero, live stats, recent items, how it works)
├── browse.html           # Item discovery directory with advanced search & filters
├── report-lost.html      # Report lost belonging with live card preview & dropzone
├── report-found.html     # Report found item with confidential verification keys
├── item-details.html     # Detailed item view & ownership claim modal
├── dashboard.html        # User control center (item management & claims reviewer)
├── login.html            # Student & staff authentication portal with 1-click demos
├── register.html         # University account registration
├── privacy.html          # Official Privacy Policy & FERPA compliance
├── terms.html            # Terms of Service & Campus Honor Code regulations
├── safety.html           # Campus Safety & Official Custody Desks Guide
├── faq.html              # Searchable FAQ knowledge base
├── css/
│   └── style.css         # Custom SaaS design system, light/dark variables & typography
├── js/
│   ├── storage.js        # LocalStorage data access layer & realistic campus seed data
│   ├── auth.js           # Session manager, route guards, and demo switcher
│   ├── main.js           # Theme engine, toast notification system & handover slip generator
│   ├── items.js          # Directory search, keyword highlighter & card renderer
│   ├── reports.js        # Report forms controller, image encoder & live preview
│   └── details.js        # Single item view & claim submission workflow
├── tests/
│   └── verify.js         # Automated link and asset validation test script
├── LICENSE               # MIT Open Source License
└── .gitignore            # Git exclusion rules
```

---

## 💻 Running the Application

### Local Web Server (Live)
The local server is already running in your environment:
👉 **`http://localhost:3000`**

To restart or run manually anytime:
```powershell
python -m http.server 3000 --directory C:\Users\krish\.gemini\antigravity\scratch\CampusFind
```

---

## 🧪 Automated QA Test Verification

Run the verification test suite to validate all 12 pages and asset references:
```powershell
node C:\Users\krish\.gemini\antigravity\scratch\CampusFind\tests\verify.js
# Output: HTML files found: 12. SUCCESS: All internal links, script tags, and stylesheets exist and are verified!
```

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.
