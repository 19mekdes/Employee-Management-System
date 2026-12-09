# PeopleHub — Employee Management System

A responsive, modern front-end **Employee Management System** built strictly with **HTML5**, **CSS3**, and **Vanilla JavaScript**, using browser **Local Storage** for persistent data management without a backend or database.

---

## Project Overview

PeopleHub provides HR administrators and team leads with an intuitive dashboard to register, search, filter, sort, view, edit, and delete employee records directly in the browser. It was designed as a clean, beginner-friendly front-end engineering project focused on DOM manipulation, modular Vanilla JavaScript, responsive CSS Grid/Flexbox layouts, accessible UI dialogs, and GitHub team collaboration.

---

## Features

- **Executive Dashboard & Live Analytics**
  - Real-time KPI cards for **Total Employees**, **Active Employees**, **Inactive Employees**, **Departments**, and **Average Salary**.
  - Pure CSS3 & Vanilla JavaScript **Department Distribution Chart** showing headcount and percentage share per department.
  - **Departments Overview** view with clickable department cards that filter the employee directory.
- **Complete Employee CRUD**
  - **Create**: Add employees via an accessible modal form with automatic unique `EMP-XXXX` ID generation, live avatar preview, optional URL or local image upload, and inline validation.
  - **Read / View**: Interactive table displaying employee ID, avatar, full name, phone, department, position, email, salary, status badge, hire date, and quick actions, plus a full **Employee Profile Modal**.
  - **Update**: Edit any existing employee record in place with instant dashboard and storage updates.
  - **Delete**: Custom confirmation dialog before removing records (no `alert()` or `confirm()` popups).
- **Search, Filter, Sort & Pagination**
  - Real-time search across employee name, ID, email, and department.
  - Filter by **Department** and **Employment Status** (`Active` / `Inactive`).
  - Sort by **Name**, **Salary**, or **Hire Date** (via dropdown or clickable table column headers).
  - Configurable pagination (`6`, `10`, or `20` rows per page) and a **Clear Filters** action.
- **Local Storage Persistence**
  - Automatically saves every change in JSON format under `peoplehub_employees_v1`.
  - Pre-loads 12 realistic demo employees on first launch.
  - Safely recovers to demo data if Local Storage contains corrupted or invalid JSON.
  - Includes a **Reset Demo Data** button with confirmation.
- **UX, Accessibility & Responsiveness**
  - Desktop sidebar navigation and mobile slide-over drawer.
  - Loading skeleton shimmer, context-aware empty states, and toast notifications.
  - Semantic HTML5 landmarks, keyboard Escape handling, and accessible form labels/error messages.

---

## Technologies Used

- **HTML5** — Semantic structure (`aside`, `header`, `main`, `section`, `nav`, `table`, `footer`) and ARIA attributes.
- **CSS3** — Custom properties (CSS variables), Flexbox, CSS Grid, responsive media queries, transitions, and animations.
- **Vanilla JavaScript (ES5/ES6+)** — Modular IIFE namespaces (`EMSStorage`, `EMSEmployees`, `EMSUI`, `app.js`), DOM APIs, `FileReader`, and `localStorage`.
- **No external frameworks or libraries** (zero React, TypeScript, Tailwind, Bootstrap, Node.js, or chart libraries).

---

## Installation and Running Instructions

### Option 1: VS Code with Live Server (Recommended)
1. Clone or download this repository and open the folder in **Visual Studio Code**.
2. Install the **Live Server** extension (`ritwickdey.LiveServer`) if not already installed.
3. Right-click `index.html` in the Explorer and select **Open with Live Server** (or click **Go Live** in the bottom-right status bar).
4. Your browser will open `http://127.0.0.1:5500/index.html`.

### Option 2: Direct Browser Launch
Because the scripts use classic ordered `<script defer>` tags without ES module CORS restrictions, you can also double-click `index.html` to open it directly in Chrome, Edge, or Firefox.

---

## Project Folder Structure

```text
employee-management-system/
├── index.html                    # Semantic HTML5 app shell, dashboard, table, and modals
├── css/
│   └── style.css                 # Responsive CSS3 layout, components, chart, and themes
├── js/
│   ├── storage.js                # Local Storage persistence, validation, and demo dataset
│   ├── employees.js              # Pure CRUD logic, validation, search/filter/sort/pagination, stats
│   ├── ui.js                     # DOM rendering, modals, toast notifications, and view switching
│   └── app.js                    # Application state, initialization, and event wiring
├── assets/
│   └── images/
│       └── default-avatar.svg    # Default SVG fallback avatar for employee profiles
├── README.md                     # Project documentation and GitHub collaboration guide
└── .gitignore                    # Files and folders ignored by Git
```

---

## GitHub Collaboration Workflow

To collaborate smoothly without overwriting each other's work:

1. **Clone the repository**
   ```bash
   git clone <your-repository-url>
   cd "Employee Management System"
   ```
2. **Always pull the latest `main` before starting new work**
   ```bash
   git checkout main
   git pull origin main
   ```
3. **Create a descriptive feature branch**
   ```bash
   git checkout -b feature/employee-search-filters
   ```
   Suggested branch prefixes: `feature/`, `fix/`, `style/`, `docs/`.
4. **Commit small, focused changes**
   ```bash
   git add .
   git commit -m "feat: add department and status filters to employee table"
   ```
5. **Push your branch and open a Pull Request (PR)**
   ```bash
   git push -u origin feature/employee-search-filters
   ```
   Open a Pull Request on GitHub targeting `main`, describe what you changed and how you tested it, and request a review from at least one teammate before merging.

---

## Team Member Responsibilities

| Role / Member | Area of Ownership | Key Files |
| :--- | :--- | :--- |
| **Member 1 — Layout & Semantic HTML** | Page structure, accessibility landmarks, modals, and form markup | `index.html`, `README.md` |
| **Member 2 — UI Styling & Responsiveness** | Color system, CSS Grid/Flexbox layouts, mobile sidebar, and chart styling | `css/style.css`, `assets/images/` |
| **Member 3 — Data & Business Logic** | Local Storage persistence, demo seed data, validation, CRUD, and query/stats engine | `js/storage.js`, `js/employees.js` |
| **Member 4 — DOM Rendering & Events** | Table/chart/KPI rendering, modal flows, toast notifications, and QA testing | `js/ui.js`, `js/app.js` |
