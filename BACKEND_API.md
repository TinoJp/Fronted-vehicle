# Vehicle Care backend API contract

The frontend uses the REST API when `VITE_API_BASE_URL` is set. Copy `.env.example`
to `.env` and set that variable to the Spring Boot API base URL (including `/api`).
Without it, the app continues to use its local mock API.

All payloads and responses use JSON and the domain field names/types in
[`src/services/types.ts`](./src/services/types.ts). Authenticated requests send
`Authorization: Bearer <token>`. Login and registration return
`{ "token": "<JWT>", "user": { ... } }`; the frontend stores the JWT and uses it
for subsequent requests. Return `204 No Content` for successful DELETE requests.
For errors, return a JSON body such as `{ "message": "Description" }`.

## Endpoints

| Method | Path | Request | Response |
| --- | --- | --- | --- |
| `POST` | `/auth/login` | `{ "email", "password" }` | Auth response |
| `POST` | `/auth/register` | `{ "fullName", "email", "phone", "password" }` | Auth response |
| `GET` | `/admin/users` | — | `User[]` (admin only) |
| `PUT` | `/users/{id}` | Partial `fullName`, `phone`, `address` | `User` |
| `PUT` | `/users/{id}/password` | `{ "currentPassword", "newPassword" }` | `User` |
| `GET` | `/vehicles?customerId={id}` | Query optional | `Vehicle[]` |
| `POST` | `/vehicles` | `Vehicle` without `id`, `createdAt` | `Vehicle` |
| `PUT` | `/vehicles/{id}` | Partial `Vehicle` | `Vehicle` |
| `DELETE` | `/vehicles/{id}` | — | `204` |
| `GET` | `/services` | — | `Service[]` |
| `POST` | `/services` | `Service` without `id` | `Service` |
| `PUT` | `/services/{id}` | Partial `Service` | `Service` |
| `DELETE` | `/services/{id}` | — | `204` |
| `GET` | `/appointments?customerId={id}` | Query optional | `Appointment[]` |
| `POST` | `/appointments` | `Appointment` without `id`, `reference`, `status`, `createdAt` | `Appointment` |
| `PATCH` | `/appointments/{id}/status` | `{ "status", "note" }` | `Appointment` |
| `GET` | `/repairs?appointmentIds={id1,id2}` | Query optional | `Repair[]` |
| `POST` | `/repairs` | `{ "appointmentId" }` | `Repair` |
| `PUT` | `/repairs/{id}` | Partial `Repair` without `id` | `Repair` |
| `GET` | `/maintenance-records?customerId={id}` | Query optional | `MaintenanceRecord[]` |
| `POST` | `/maintenance-records` | `MaintenanceRecord` without `id` | `MaintenanceRecord` |
| `PUT` | `/maintenance-records/{id}` | Partial `MaintenanceRecord` | `MaintenanceRecord` |
| `DELETE` | `/maintenance-records/{id}` | — | `204` |
| `GET` | `/activities` | — | `ActivityEntry[]` |
| `POST` | `/activities` | `{ "message", "type" }` | `ActivityEntry` |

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
