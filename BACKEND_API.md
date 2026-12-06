# Vehicle Care backend API contract

The frontend uses the Spring Boot REST API at `${VITE_API_BASE_URL}/api`. Copy
`.env.example` to `.env` and set `VITE_API_BASE_URL` to the Spring Boot server
origin (without `/api`); it defaults to `http://localhost:8080` for local
development.

All payloads and responses use JSON and the domain field names/types in
[`src/services/types.ts`](./src/services/types.ts). Authenticated requests send
`Authorization: Bearer <token>`. Login and registration return
`{ "token": "<JWT>", "user": { ... } }`; the frontend stores the JWT and uses it
for subsequent requests. Return `204 No Content` for successful DELETE requests.
For errors, return a JSON body such as `{ "message": "Description" }`.

## Endpoints

| Method | Path | Request | Response |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | `{ "email", "password" }` | Auth response |
| `POST` | `/api/auth/register` | `{ "fullName", "email", "phone", "password" }` | Auth response |
| `GET` | `/api/admin/users` | — | `User[]` (admin only) |
| `PUT` | `/api/users/{id}` | Partial `fullName`, `phone`, `address` | `User` |
| `PUT` | `/api/users/{id}/password` | `{ "currentPassword", "newPassword" }` | `User` |
| `GET` | `/api/vehicles?customerId={id}` | Query optional | `Vehicle[]` |
| `POST` | `/api/vehicles` | `Vehicle` without `id`, `createdAt` | `Vehicle` |
| `PUT` | `/api/vehicles/{id}` | Partial `Vehicle` | `Vehicle` |
| `DELETE` | `/api/vehicles/{id}` | — | `204` |
| `GET` | `/api/services` | — | `Service[]` |
| `POST` | `/api/services` | `Service` without `id` | `Service` |
| `PUT` | `/api/services/{id}` | Partial `Service` | `Service` |
| `DELETE` | `/api/services/{id}` | — | `204` |
| `GET` | `/api/appointments?customerId={id}` | Query optional | `Appointment[]` |
| `POST` | `/api/appointments` | `Appointment` without `id`, `reference`, `status`, `createdAt` | `Appointment` |
| `PATCH` | `/api/appointments/{id}/status` | `{ "status", "note" }` | `Appointment` |
| `GET` | `/api/repairs?appointmentIds={id1,id2}` | Query optional | `Repair[]` |
| `POST` | `/api/repairs` | `{ "appointmentId" }` | `Repair` |
| `PUT` | `/api/repairs/{id}` | Partial `Repair` without `id` | `Repair` |
| `GET` | `/api/maintenance-records?customerId={id}` | Query optional | `MaintenanceRecord[]` |
| `POST` | `/api/maintenance-records` | `MaintenanceRecord` without `id` | `MaintenanceRecord` |
| `PUT` | `/api/maintenance-records/{id}` | Partial `MaintenanceRecord` | `MaintenanceRecord` |
| `DELETE` | `/api/maintenance-records/{id}` | — | `204` |
| `GET` | `/api/activities` | — | `ActivityEntry[]` |
| `POST` | `/api/activities` | `{ "message", "type" }` | `ActivityEntry` |
| `POST` | `/api/upload` | `multipart/form-data` with a `file` field | `{ "url": "https://..." }` |

Vehicle image forms send `multipart/form-data` with a `file` field to the
Spring Boot `/api/upload` endpoint before creating or updating a vehicle. The
backend uploads the image to R2 and returns its public URL, which is saved as
`imageUrl`. The shared API client includes the current Bearer token and leaves
multipart content-type boundaries to the browser.

Only `registrationNumber`, `make`, and `model` are required on a vehicle.
`year`, `color`, `fuelType`, `mileage`, `imageUrl`, and `retrievalLocation` are
optional and nullable. Send `null` for values the user leaves blank; create stores
`null` as-is (no guessed defaults); on update, omitted optional fields keep their
stored value and an explicit `null` clears them. Vehicle responses include every
field, returning `null` where unset.

- `retrievalLocation` — free text, up to 500 characters.
- `imageUrl` — `null`, a plain URL (up to 2048 characters), or a base64 data URL
  (`data:image/png|jpeg|webp|gif;base64,...`) up to 3 MB decoded. The backend
  verifies the declared type against the file signature.

Implement authorization on the server, not just in the UI: customers may access
their own profile and related vehicles, appointments, repairs, and records;
administrative endpoints and cross-customer data require the `ADMIN` role.
For customer requests, treat omitted customer filters as the authenticated
customer rather than returning other customers' data. The appointment create
and status endpoints should also create the corresponding repair/activity
records as needed.
