# Nexora Frontend

Frontend-only Next.js foundation for Nexora, aligned with the supplied production-management backend.

- `app/`: minimal root layout and starter page.
- `shared/`: reusable UI, Axios client, API clients and utilities.
- `features/`: backend-aligned domain types and React Query hooks.

Poppins is the application font. Set `NEXT_PUBLIC_API_BASE_URL` in `.env.local` to your backend origin (for example `http://localhost:8080`). API calls use the real backend endpoints; no mock records or dummy API responses are included.

Run `npm install` then `npm run dev`.
