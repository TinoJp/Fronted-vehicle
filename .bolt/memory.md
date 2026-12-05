# Project memory

## Product intent & audience

- Web-Based Vehicle Maintenance Scheduling and Repair Tracking System, branded "VEHICLE CARE".
- Customers book services, manage vehicles, track repairs in real time, and view maintenance history; admins manage customers, appointments, repairs, services, and reports.
- Two roles: CUSTOMER and ADMIN, fully separate interfaces/layouts. Demo accounts: customer@demo.com / demo123 and admin@demo.com / admin123.
- Frontend-only: React (Vite), mock data + localStorage, service layer abstracting all API calls so a Java Spring Boot + JWT backend can replace mocks later. Never suggest Firebase/Supabase/Node backends.
- Fully functional, not a static prototype: CRUD, search/filter, status updates, toasts, confirmation dialogs, loading/empty states.

## Brand personality & voice

- Premium, futuristic, professional — not playful or cluttered.
- Headings may be bold uppercase (e.g., "SMARTER VEHICLE CARE, SIMPLIFIED."); copy elsewhere is clear and service-oriented.

## Visual design & UX direction

- Premium dark glassmorphism + liquid glass: deep navy/black backgrounds, transparent glass panels with strong backdrop blur, translucent white borders, glossy reflections, animated gradient backgrounds, rounded corners, elegant shadows.
- Palette: Electric/Royal Blue primary; Purple/Cyan secondary; white and soft gray text.
- Reusable CSS classes for glass cards, buttons, nav, inputs, modals — avoid one-off styles and generic dashboard templates.
- Landing page: navbar, hero with luxury automotive image, six service glass cards, 4-step How It Works, benefits, footer.
- Customer portal: glass sidebar (Dashboard, My Vehicles, Book Service, My Appointments, Repair Tracking, Maintenance History, Settings, Logout); summary stat cards, recent activity.
- Admin console: separate sidebar (Dashboard, Customers, Vehicles, Services, Appointments, Repair Management, Maintenance Records, Reports, Settings, Logout) + 5 stat cards; reports include revenue and status charts.
- Booking: 6-step flow (vehicle → service → date → time → problem description → submit) with reference number; time slots genuinely fill up based on existing appointments.
- Repair tracking: six-stage visual tracker (Confirmed → Vehicle Received → Inspection → Repair In Progress → Quality Check → Completed).
- Maintenance History has search and filters.
- Subtle animations, smooth transitions, hover effects. Responsive with collapsible mobile nav. Maintain readable contrast/accessibility.
- Tailwind + lucide-react icons, `@/` path alias; no extra UI/icon packages.

## Decisions, constraints & rationale

- Folder structure: components, pages, layouts, services, hooks, context, assets, styles; separate customer and admin layouts.
- Auth logic isolated (mock now, JWT/Spring Security later); service layer isolates all data access.
- Appointment statuses: Pending / Approved / Rejected / Completed.
- localStorage persistence so refreshes preserve demo changes.
- Admins approve/reject appointments, assign mechanics, advance repair stages, record maintenance; customers see updates live.
- Implementation status: feature-complete and production build passing. Done: design system, landing page, auth pages, full customer portal (dashboard, vehicles, booking, appointments, repair tracking, history, settings), full admin console (stats, customer/vehicle/service management, appointment approve/reject, repair stages, maintenance records, reports, settings), route wiring/role guards. Late fixes applied: three import fixes, type-check clean, real time-slot availability wired into booking.

## Open questions & assumptions

- Optional scope trims (e.g., Reports deferral) never confirmed; Reports was implemented anyway.
- Demo accounts suffice until real JWT auth is wired in a later phase.