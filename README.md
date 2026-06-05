# CineApp

## Description

Single Page Application for managing cinema screenings and seat reservations. Built with Vanilla JavaScript and Vite. Supports two roles: admin (full control) and user (browse screenings and manage own reservations). Session is persisted via localStorage.

## Technologies

- Vanilla JavaScript (ES Modules)
- Vite 8
- Tailwind CSS v4
- json-server (simulated REST API)
- localStorage (session persistence)

## Installation

```bash
npm install
```

## Running the Project

Starts both Vite and json-server concurrently:

```bash
npm run dev
```

- App: http://localhost:5173
- API: http://localhost:3001

## Running JSON Server

```bash
npx json-server db.json --port 3001
```

## Test Users

| Role  | Email            | Password |
|-------|------------------|----------|
| Admin | admin@cine.com   | 123456   |
| User  | juan@cine.com    | 123456   |
| User  | maria@cine.com   | 123456   |

## Project Structure

```
src/
├── api/http.js                        # Fetch wrapper (GET, POST, PATCH, DELETE)
├── components/Sidebar.js              # Nav sidebar with logout and dark mode toggle
├── controllers/
│   ├── login.controller.js            # Login form + validation
│   ├── dashboard.controller.js        # Stats per role
│   ├── functions.controller.js        # Screening CRUD + reservation modal
│   └── reservations.controller.js     # Reservation list + business rules
├── router/router.js                   # Client-side router with route guards
├── services/
│   ├── auth.service.js                # Login query
│   ├── functions.service.js           # Screenings CRUD
│   └── reservations.service.js        # Reservations CRUD + users fetch
├── views/
│   ├── loginView.js
│   ├── dashboardView.js
│   ├── functionsView.js
│   ├── reservationsView.js
│   └── notFoundView.js
├── main.js
├── style.css
└── utils.js                           # Session, toast, loader, formatting helpers
```

## Role Permissions

| Action                            | Admin | User (own only)     |
|-----------------------------------|-------|---------------------|
| View all screenings               | yes   | yes                 |
| Create / edit / delete screenings | yes   | no                  |
| View all reservations             | yes   | no                  |
| View own reservations             | yes   | yes                 |
| Create reservations               | yes   | yes                 |
| Approve / cancel any reservation  | yes   | no                  |
| Modify own reservations           | yes   | yes (tickets only)  |
| Cancel own reservations           | yes   | yes                 |
| Delete reservations               | yes   | no                  |

## Technical Decisions

- **json-server v1 multi-filter bug**: filtering by multiple query params returns `[]`. Fixed by fetching all users and filtering in the client.
- **ID normalization**: json-server v1 returns IDs as strings. All IDs are converted to `parseInt` in the service layer to avoid type mismatches.
- **Available seats**: updated atomically alongside reservation create/cancel/modify using PATCH on the function.
- **Business rules enforced on the frontend**: cancelled functions reject new reservations; cancelled reservations cannot be reactivated; users cannot modify others' reservations.
- **Dark mode**: toggled via CSS class on `<html>`, persisted in `localStorage`, applied before first render in `main.js` to prevent flash.
- **Modular architecture**: views (HTML templates), controllers (event binding + async logic), services (API), components (reusable fragments).
