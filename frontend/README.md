# StartoCare frontend

React + TypeScript client for the REST APIs implemented by the StartoCare Spring Boot services. This frontend intentionally uses only backend-supported operations; it does not simulate data or business rules.

## Requirements and local setup

- Node.js 20.17+ and npm 10+
- StartoCare user, booking and payment services running and reachable from the browser
- For the complete booking flow: PostgreSQL and Kafka for the services, SMTP for email OTP, configured travel pricing and Geoapify routing, and Razorpay test credentials. The repository's `scripts/start-local.ps1` documents/starts the backend services.

From PowerShell:

```powershell
Set-Location .\frontend
Copy-Item .env.example .env
npm install
npm run dev
```

The Vite server prints its local URL (normally `http://localhost:5173`). Configure the three service base URLs in `.env` if your services run elsewhere. The sample values match the existing local service ports. These are public service URLs, not credentials.

```dotenv
VITE_USER_API_URL=http://localhost:8082
VITE_BOOKING_API_URL=http://localhost:8083
VITE_PAYMENT_API_URL=http://localhost:8084
```

`npm run build`, `npm run lint`, and `npm test` build, lint and run the focused booking-validation tests. `npm run preview` serves the production bundle locally.

## Service and feature mapping

There is **no API Gateway** in the repository. The frontend has a separate Axios module and configurable base URL for each browser-facing service. `notification-service` listens to Kafka/SNS events and is not included in the browser API layer because it does not provide an authenticated user inbox.

### User service — default `http://localhost:8082`

| Method and endpoint | Access / request | Frontend use |
|---|---|---|
| `POST /api/auth/send-otp` | Public; `{ email }` | Registration email-code action |
| `POST /api/auth/register` | Public; full name, email, `+91` phone, password, OTP and `FAMILY` or `COMPANION` role | Family or companion registration; backend issues the session |
| `POST /api/auth/login` | Public; email and password | Sign in |
| `GET /api/users/me` | Bearer JWT | Session/profile refresh and profile page |
| `PATCH /api/users/me` | Bearer JWT; full name and optional `+91` phone | Profile edits |
| `POST /api/auth/change-password` | Bearer JWT; current and new password | Profile security form; backend invalidates the old token |
| `PUT /api/users/me/companion-profile` | Companion JWT; service address and lat/long | First companion location application |
| `PUT /api/users/me/companion-location` | Companion JWT; same fields | Edit companion base (resets verification to pending if verified) |
| `GET /api/companions/search?latitude=…&longitude=…` | Family JWT; coordinates | Nearby companion search (backend radius: 8 km) |
| `GET /api/admin/companions/pending` | Admin JWT | Companion review queue |
| `PATCH /api/admin/companions/{companionId}/verification` | Admin JWT; `{ status: "VERIFIED" \| "REJECTED" }` | Approve/reject applications |
| `GET /api/auth/testing` | Public diagnostic string | Not needed by product UI |

Registration OTPs expire after five minutes. Passwords must be 12–72 characters with upper/lowercase, digit and symbol. The backend does not support public admin registration.

### Booking service — default `http://localhost:8083`

| Method and endpoint | Access / request | Frontend use |
|---|---|---|
| `GET /api/bookings/pricing/durations` | Public | Available service durations and server-defined prices |
| `POST /api/bookings/estimate` | Family JWT; companion, duration, travel plan, patient/hospital and appointment fields | Booking form estimate and leg-by-leg breakdown |
| `POST /api/bookings` | Family JWT; same fields plus optional patient contact/age | Create booking (backend recomputes its estimate; starts `AWAITING_PAYMENT`) |
| `GET /api/bookings/my-bookings?page=0&size=20` | Family or admin JWT | Family booking history or admin booking operations list |
| `GET /api/bookings/{bookingId}` | Family owner, selected companion, or admin JWT | Booking detail and refresh |
| `PATCH /api/bookings/{bookingId}/cancel` | Family owner or admin; no body | Cancel in backend-allowed states |
| `GET /api/bookings/companion-requests?page=0&size=20` | Companion JWT | Selected companion’s pending requests |
| `PATCH /api/bookings/{bookingId}/companion-response` | Selected companion JWT; `{ decision: "ACCEPTED" \| "DECLINED" }` | Accept/decline a pending request |
| `PATCH /api/bookings/{bookingId}/status` | Admin JWT; `{ status }` | Advance/cancel supported operational states |
| `PATCH /api/bookings/{bookingId}/travel-quotation` | Admin JWT; amount, quote status, optional note | Admin travel quote edit |
| `GET /api/admin/travel-pricing` | Admin JWT | Read current travel rates |
| `PUT /api/admin/travel-pricing` | Admin JWT; base fare and rate per km | Update future estimate rates |

Supported travel plan values are `PLAN_1`, `PLAN_2`, and `PLAN_3`; the backend requires a patient-home address for plans 1 and 3. Active duration options, route legs, fare calculations, booking states and totals come from backend responses. Geoapify routing and fare configuration are server-side requirements.

### Payment service — default `http://localhost:8084`

| Method and endpoint | Access / request | Frontend use |
|---|---|---|
| `GET /api/payments/bookings/{bookingId}` | Owning family JWT | Fetch the existing backend-created Razorpay order (retried briefly while the event is processed) |
| `POST /api/payments/verify` | Family JWT; Razorpay order/payment/signature fields | Server-side signature and captured-payment verification after checkout |
| `POST /api/payments/razorpay/webhook` | Razorpay webhook signature | Provider-to-backend webhook; never called by the browser |

The frontend opens Razorpay Checkout with the `keyId`, order ID, amount and currency returned by this service. A checkout callback is **not** treated as payment success: the UI only reports payment verification after `/verify` responds. The payment service then emits the success event consumed by the booking service.

### Notification service — default `http://localhost:8085`

The service consumes booking/payment events and dispatches notifications via AWS SNS/SQS. Its only controller operation is `POST /api/notifications/test-payment-success`, which deliberately creates a test event and is not a user inbox API. No notification read/list endpoint exists, so the frontend does not display fabricated notifications.

## Pages and role access

- **Public:** Landing, About, Services, How it works, Pricing, Contact, FAQ.
- **Family:** OTP registration/login, dashboard, profile/password update, nearby companion search, appointment/duration/travel-plan form, backend estimate, booking creation, booking list/details/status/cancellation, Razorpay checkout and backend verification.
- **Companion:** registration, verification status, service base application/update, pending assigned request list, accept/decline.
- **Admin:** dashboard, all bookings and supported status/travel-quote controls, pending companion verification, travel pricing settings.

## Security and integration notes

- The backend issues stateless bearer JWTs; there is no refresh or logout/revocation endpoint. The browser keeps the token in `sessionStorage` (tab-scoped), attaches it via Axios interceptors, clears local session state on `401`, and applies the backend-provided expiration. Logout is local.
- Route-role checks improve navigation UX only. Every service request still relies on server-side JWT and role authorization.
- The Razorpay key ID is returned by the payment API for checkout; no payment secret, webhook secret, JWT secret, database password or Geoapify key is bundled in the client.
- The Java services in this repository do not configure browser CORS (`@CrossOrigin` / CORS filter). For local development, configure each service to allow the Vite origin `http://localhost:5173`; for production, allow only the deployed frontend origin and the required `Authorization`, `Content-Type`, and HTTP methods. If a deployment platform provides same-origin rewrites/proxies, configure those for all three APIs instead. CORS must be addressed by the backend/deployment owner; this frontend does not weaken backend security.
- Error responses are surfaced to the user. Mutating requests are not automatically retried; only the idempotent payment-order read is retried while the asynchronous order event is being consumed.

## Deployment

Build with `npm run build` and deploy the `dist/` directory to Vercel, Netlify, Render static sites, or another static host. Set the three `VITE_*_API_URL` variables to reachable HTTPS service origins at build time. Add a single-page-app rewrite to `/index.html` for paths such as `/app/bookings/{id}`. Configure service CORS as above and ensure the service endpoints are reachable from the public browser; do not put backend-only secrets into `VITE_*` variables.

Example Vercel settings: root directory `frontend`, build command `npm run build`, output directory `dist`. For Netlify, use the same build/output values and add a `/* /index.html 200` rewrite.

## Backend capabilities not currently available

- Password reset/forgot-password endpoints.
- A user directory or general user-management endpoints for admins (only pending companion verification is available).
- Companion assigned-booking history or a complete service-history list (only pending companion requests can be listed).
- Payment-history/list or standalone payment-status endpoint (only per-booking checkout details are available).
- Notification inbox, unread state, or notification list endpoint.
- Public support contact details/contact-submission API.
- Address geocoding in the browser; companion search requires coordinates. Users can use browser geolocation or enter coordinates.
- Token refresh and server-side logout/revocation.
- API Gateway and repository-managed production service URLs.

No backend source or business logic was changed for this frontend. Browser integration in a deployed environment is blocked until the service origins and CORS/same-origin routing are configured.
