# TechTickets — Support Ticket Management System

## Description

A Single Page Application (SPA) built with vanilla JavaScript for managing technical support tickets. The system implements role-based access control (Admin, Technician, Client), session persistence, and simulated REST APIs using json-server.

## Technologies Used

- **HTML5 / CSS3** — Semantic markup and custom properties
- **Vanilla JavaScript (ES6+)** — Modules, async/await, closures
- **Axios** — HTTP client for API consumption
- **json-server** — Two independent REST API instances
- **localStorage** — Session persistence
- **Google Fonts** — DM Sans + Space Mono

## Installation

```bash
# 1. Install json-server globally
npm install -g json-server

# 2. No other dependencies needed — open index.html in a browser
#    (use Live Server in VS Code for best experience)
```

## Running Both json-server Services

Open **two separate terminals**:

```bash
# Terminal 1 — Authentication service (port 3001)
json-server --watch auth-db.json --port 3001

# Terminal 2 — Application data service (port 3002)
json-server --watch data-db.json --port 3002
```

Then open `index.html` in your browser (or via Live Server).

## Project Structure

```
ticket-system/
├── index.html              # Main entry point
├── auth-db.json            # Auth server data (users, roles)
├── data-db.json            # App server data (tickets, technicians)
├── README.md
├── css/
│   └── styles.css          # All styles (dark theme, components)
└── js/
    ├── services/
    │   ├── api.js           # AuthAPI + DataAPI (axios wrappers)
    │   └── session.js       # Session management + inactivity timer
    ├── middleware/
    │   └── router.js        # SPA router with auth/role guards
    ├── utils/
    │   └── helpers.js       # Shared utility functions
    └── modules/
        ├── appShell.js      # Navbar + sidebar rendering
        ├── auth.js          # Login + Register views
        ├── dashboard.js     # Stats + recent tickets view
        ├── tickets.js       # Full CRUD tickets view
        ├── usuarios.js      # Admin: user list view
        └── tecnicos.js      # Admin: technician management
```

## Role Behavior

### Admin
- Full access to all tickets (create, edit, delete)
- Can assign any technician to any ticket
- Can set ticket status (only "Assigned" status requires a technician to be assigned first)
- Can view all users and manage the technician list
- Access to `/admin/usuarios` and `/admin/tecnicos` routes

### Technician (`tecnico`)
- Automatically assigned as responsible when creating a ticket
- Can view and edit only their own tickets
- Can change ticket status (En proceso, Asignado, Solucionado)
- Cannot assign other technicians
- Access denied to admin routes

### Client (`cliente`)
- Can register via the registration form (auto-assigned `cliente` role)
- Can create tickets (no technician selection)
- Can view and edit their own tickets **only if** no technician is assigned yet and status ≠ closed
- Cannot assign technicians
- Access denied to admin and technician-specific routes

## Technical Decisions

- **No framework** — Pure vanilla JS for compliance with the exercise requirements; modular file structure mimics component-based architecture
- **Two json-server instances** — Separation of concerns between authentication (port 3001) and business data (port 3002)
- **Router middleware** — `router.js` acts as a guard layer, checking authentication and role before rendering any view
- **Session inactivity** — `session.js` uses `setTimeout` with DOM event listeners (mousemove, keydown, click) to reset the 5-minute timer; shows a warning at 4 minutes
- **localStorage** — Session is stored as JSON; survives page refresh; cleared on logout or timeout
- **Axios** — Centralized in `api.js` for clean separation between UI and data layers
- **Business rules enforced client-side** — Role checks in `_canEdit()`, technician auto-assignment on creation, conditional status dropdown based on technician assignment

## Default Test Accounts

| Email | Password | Role |
|-------|----------|------|
| admin@soporte.com | admin123 | Admin |
| carlos@soporte.com | tecnico123 | Técnico |
| laura@soporte.com | tecnico123 | Técnico |

New client accounts can be created via the registration form.

## Team Members

*(Add team member names here)*

**Lead Developer (Expositor):** *(Indicate here)*
