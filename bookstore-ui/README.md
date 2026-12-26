# Bookstore UI (Angular 19)

Angular 19 front end for the Bookstore API. It uses standalone components, signals and the new control flow.

## Features

| Area | Operations |
|------|-----------|
| Books (public read) | List with search, category filter, sort and paging; view detail |
| Books (ADMIN) | Create, edit, delete |
| Auth | Register, sign in, sign out (JWT bearer token) |
| Cart (signed-in) | View, add, change quantity, remove |

The UI hides admin actions from non-admins, but the backend is the real enforcement point. It returns 403 for non-admin write calls.

## Run

Prerequisite: Node.js 18.19.1+, 20.11.1+ or 22+ (Angular 19 requirement).

```bash
# 1. Start the API (from the repo root) on http://127.0.0.1:8080
#    To get an admin user, set ADMIN_EMAIL and ADMIN_PASSWORD (min 10 chars) first.
mvn spring-boot:run

# 2. Start the UI
cd bookstore-ui
npm install
npm start          # http://127.0.0.1:4200
```

`ng serve` proxies `/api/*` to `http://127.0.0.1:8080` using [`proxy.conf.json`](proxy.conf.json). This avoids CORS, so the backend needs no changes.

## Notes

- The JWT is kept in `sessionStorage`, so it is cleared when the tab closes. It expires after 1 hour, and a 401 response signs the user out.
- For a production deployment, serve the built UI (`npm run build`) behind the same origin as the API (e.g. a reverse proxy over TLS). Alternatively, add an explicit CORS allow-list to the backend.
- Run `npm audit` and commit the generated `package-lock.json`.
