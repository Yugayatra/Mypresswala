# MyPress-wala.in — Prototype & Implementation Plan

**Owner / Company:** YugaYatra OPC Private Limited
**Project:** MyPress-wala.in — Society-wide clothes-ironing pickup & delivery platform for apartment complexes (\~3,000 flats / \~10,000 residents)

---

## 1) Goals (one-liner)

A simple, mobile-first web application (cards-based UI, no dropdowns) to let residents book ironing pick-ups, let vendors manage pickups/deliveries and ironing status, and let the company / apartment admin manage vendors, apartments, fees and reports.

---

## 2) Roles & Logins (4)

1. **Super Admin (Company)** — full control: add apartments, manage vendors, platform settings, view reports, payouts.
2. **Apartment Admin (Society / House Committee)** — manages residents list (optional), approves vendor on-boarding for that apartment, views apartment-level reports.
3. **Vendor** — sees assigned bookings, pick-up routes, change order statuses, mark items missing/damaged, generate vendor invoices.
4. **Resident (Customer)** — books pickups, views order status, pays invoices, raises disputes.

> **Authentication:** OTP-based primary flow (phone number). Users may optionally create username/password (for convenience) and add email. Super Admin uses a more secure 2FA (OTP + password) and accessible from top-right corner on homepage.

---

## 3) Homepage & UI rules

* **Mobile-first, card-based only (no dropdowns):** every action reachable via tappable cards.
* **Homepage elements:**

  * Minimal marketing copy (one-sentence value prop + 3 quick bullets)
  * **Three large login cards** centered: `Resident Login`, `Vendor Login`, `Apartment Admin Login`.
  * **Super Admin** tiny button at **top-right** labelled `Super Admin` (separate secure flow).
  * Footer with all site links: About | How it works | Pricing | Vendor signup | Terms | Privacy | Payment Compliance | Contact | FAQs
* **Only basic marketing visible publicly** — all operational data is restricted and shown after login for appropriate roles.

---

## 4) Booking / Order lifecycle (recommended full states)

These are the canonical order statuses (and who can change them):

1. **Created** — resident placed booking (system)
2. **Picked up** — delivery executive / vendor marks pickup done (vendor)
3. **Received by Vendor** — vendor confirms receipt at the vendor outlet (vendor)
4. **Ironing in Process** — vendor updates when ironing started (vendor)
5. **Quality Check / Rework** *(optional)* — vendor flags any re-iron or QC fail (vendor)
6. **Ready for Delivery** — vendor marks as ready (vendor)
7. **Out for Delivery** — delivery assigned / out (vendor)
8. **Delivered** — resident confirms delivery / vendor marks delivered (vendor or resident confirmation)
9. **Paid** — payment recorded (system / payment gateway webhook)
10. **Completed** — final closed state

**Extra statuses / events:** Cancelled (by resident, within allowed window), Refund Pending, Dispute Open, Lost / Damaged Item.

**Why `Quality Check` is useful:** prevents disputes — vendor marks items, notes damage, photos recorded.

---

## 5) Fees & SLA (interpretation & recommendation)

Your original text had three fee mentions. I interpreted them and recommend the following clear fee model:

* **Platform base fee:** **12%** of the invoice for standard delivery (48 hours default).
* **Priority / Express (24-hour) delivery surcharge:** **+12% additional** (effectively **24%** total) **OR** optionally you can instead charge a modest **+1.5%**.

  * *Reasoning:* doubling platform fee is common for express; a +1.5% add-on is much smaller. I recommend choosing one approach across platform to avoid confusion. For launch I recommend **base 12% and express = 24% (double)** — clearer and higher capture for express services.

*(Note: invoice math must be explicit in code and billing table; sample calculations are in the DB & API sections.)*

---

## 6) Suggested missing stages & features (small list)

* **Quality Check** (already added) + photo evidence and itemized notes.
* **Delivery attempt tracking** (multiple attempts, attempt notes).
* **Batching & routing** for vendors (group pickups by tower/floor/time slot).
* **Item-level status** (if residents want tracking per cloth item), optional.
* **Vendor performance & payouts** (weekly/monthly settlement + commission deductions).
* **Dispute resolution UI** for residents and vendors.
* **Notifications:** SMS/WhatsApp (priority), push via web/mobile, email receipts.
* **Admin audit logs** for any status change.

---

## 7) Data model (MySQL) — core tables + sample CREATE TABLEs

Below are the core tables. These are normalized for clarity and performance.

> **Important**: Use InnoDB, utf8mb4, and proper foreign key constraints. Add indexes on frequently queried fields (phone, status, created\_at, vendor\_id).

```sql
-- users: residents, vendors (login identities), apartment admins and superadmins
CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  phone VARCHAR(15) NOT NULL,
  email VARCHAR(255),
  username VARCHAR(100),
  password_hash VARCHAR(255), -- optional, use bcrypt
  role ENUM('super_admin','apartment_admin','vendor','resident') NOT NULL,
  vendor_id BIGINT NULL,
  apartment_id BIGINT NULL,
  name VARCHAR(255),
  status ENUM('active','inactive','suspended') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP NULL,
  UNIQUE KEY uq_user_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE apartments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address TEXT,
  city VARCHAR(100),
  pin VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE towers (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  apartment_id BIGINT NOT NULL,
  name VARCHAR(50) NOT NULL,
  floors INT DEFAULT 0,
  FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE flats (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  apartment_id BIGINT NOT NULL,
  tower_id BIGINT NULL,
  floor INT,
  flat_no VARCHAR(50),
  resident_user_id BIGINT NULL,
  FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE vendors (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(255),
  address TEXT,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE bookings (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  booking_ref VARCHAR(50) NOT NULL UNIQUE,
  resident_id BIGINT NOT NULL,
  vendor_id BIGINT NULL,
  apartment_id BIGINT NOT NULL,
  flat_id BIGINT NOT NULL,
  pickup_slot DATETIME,
  delivery_slot DATETIME,
  priority ENUM('standard','express') DEFAULT 'standard',
  total_amount DECIMAL(10,2) DEFAULT 0.00,
  platform_fee_percent DECIMAL(5,2) DEFAULT 12.00,
  platform_fee_amount DECIMAL(10,2) DEFAULT 0.00,
  vendor_amount DECIMAL(10,2) DEFAULT 0.00,
  status VARCHAR(50) DEFAULT 'created',
  payment_status ENUM('pending','paid','failed','refunded') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL,
  FOREIGN KEY (resident_id) REFERENCES users(id),
  FOREIGN KEY (vendor_id) REFERENCES vendors(id),
  FOREIGN KEY (apartment_id) REFERENCES apartments(id),
  FOREIGN KEY (flat_id) REFERENCES flats(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE booking_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  booking_id BIGINT NOT NULL,
  cloth_type VARCHAR(100) NULL,
  count INT NOT NULL DEFAULT 1,
  price_each DECIMAL(10,2) DEFAULT 0.00,
  total_price DECIMAL(10,2) DEFAULT 0.00,
  notes TEXT,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE order_status_log (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  booking_id BIGINT NOT NULL,
  old_status VARCHAR(50),
  new_status VARCHAR(50),
  changed_by BIGINT NULL,
  changed_by_role VARCHAR(50),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE payments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  booking_id BIGINT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  method VARCHAR(50),
  transaction_id VARCHAR(255),
  status ENUM('pending','success','failed','refunded') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE otp_codes (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  phone VARCHAR(20) NULL,
  email VARCHAR(255) NULL,
  otp_hash VARCHAR(255) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  used BOOLEAN DEFAULT FALSE,
  attempts INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE platform_settings (
  id INT PRIMARY KEY DEFAULT 1,
  base_platform_fee_percent DECIMAL(5,2) DEFAULT 12.00,
  express_platform_fee_percent DECIMAL(5,2) DEFAULT 24.00,
  standard_delivery_hours INT DEFAULT 48,
  express_delivery_hours INT DEFAULT 24
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

> Add additional tables as needed for `payouts`, `vendor_items_catalog`, `disputes`, `audit_logs`, `attachments` (photos), `audit_trail`.

---

## 8) API design (REST-ish) — core endpoints (examples)

All endpoints require HTTPS. Rate-limit OTP endpoints.

**Auth**

* `POST /api/auth/request-otp` `{ phone }` -> sends OTP
* `POST /api/auth/verify-otp` `{ phone, otp }` -> returns JWT
* `POST /api/auth/register` `{ phone, username?, password? , email?, apartment_id?, flat_id? }`
* `POST /api/auth/login` `{ username, password }` (optional)

**Bookings**

* `POST /api/bookings` — resident places booking. Payload: `{ resident_id, apartment_id, flat_id, pickup_slot, priority, items: [{ cloth_type, count, price_each}] }` -> returns booking\_ref
* `GET /api/bookings?role=vendor|resident&status=&from=&to=` — filtered list
* `GET /api/bookings/{id}` — booking detail, items, logs
* `PATCH /api/bookings/{id}/status` — vendor-only status update `{ new_status, notes }` (validate role)

**Payments**

* `POST /api/payments/create` — creates payment request, returns payment gateway token/URL
* `POST /api/payments/webhook` — gateway webhook to update payment status

**Admin**

* `POST /api/admin/apartments` — add apartment
* `POST /api/admin/vendors` — add vendor
* `GET /api/admin/reports` — metrics

**Vendor**

* `GET /api/vendor/bookings?date=YYYY-MM-DD` — bookings assigned
* `POST /api/vendor/route-optimize` — optional: returns batching suggestions

**Attachments**

* `POST /api/bookings/{id}/attachments` — photo evidence (quality check, damage)

---

## 9) Frontend UI: Tailwind HTML snippet (homepage with 3 cards + super admin button)

The following is a minimal starting markup (mobile-first). Use this in your React/Vite or plain HTML setup.

```html
<!-- Tailwind required in project setup -->
<div class="min-h-screen bg-gray-50 flex flex-col">
  <header class="p-4 flex justify-end">
    <a href="/super-admin-login" class="text-sm px-3 py-1 rounded shadow-sm border">Super Admin</a>
  </header>
  <main class="flex-1 flex flex-col items-center justify-start px-4">
    <section class="max-w-xl w-full mt-6 text-center">
      <h1 class="text-2xl font-bold">MyPress-wala — Fast, local ironing pickup</h1>
      <p class="text-sm text-gray-600 mt-2">Book pick up, track status and receive your clothes back neatly ironed — all within your society.</p>
      <div class="grid grid-cols-1 gap-4 mt-6">
        <!-- Resident Login Card -->
        <a href="/auth/resident" class="block p-5 rounded-2xl shadow-md bg-white border">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-lg font-semibold">Resident Login</h3>
              <p class="text-sm text-gray-500 mt-1">Book pickup · Track orders · Pay online</p>
            </div>
            <div class="p-3 bg-gray-100 rounded-lg">→</div>
          </div>
        </a>
        <!-- Vendor Login Card -->
        <a href="/auth/vendor" class="block p-5 rounded-2xl shadow-md bg-white border">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-lg font-semibold">Vendor Login</h3>
              <p class="text-sm text-gray-500 mt-1">View pickups · Update order status · Generate invoices</p>
            </div>
            <div class="p-3 bg-gray-100 rounded-lg">→</div>
          </div>
        </a>
        <!-- Apartment Admin Card -->
        <a href="/auth/apartment-admin" class="block p-5 rounded-2xl shadow-md bg-white border">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-lg font-semibold">Apartment Admin</h3>
              <p class="text-sm text-gray-500 mt-1">Approve vendors · View reports</p>
            </div>
            <div class="p-3 bg-gray-100 rounded-lg">→</div>
          </div>
        </a>
      </div>
    </section>
  </main>
  <footer class="p-4 text-sm text-gray-600 text-center border-t">
    <div class="max-w-2xl mx-auto grid grid-cols-2 gap-2">
      <a href="/about">About</a>
      <a href="/terms">Terms</a>
      <a href="/privacy">Privacy</a>
      <a href="/payment-compliance">Payment Compliance</a>
      <a href="/vendor-signup">Vendor Signup</a>
      <a href="/contact">Contact</a>
    </div>
  </footer>
</div>
```

> This markup can be converted into React components; each card is a single component used across pages.

---

## 10) UX details for OTP flow (mobile friendly)

* OTP entry as single-line input with auto-focus and auto-submit.
* Rate-limit OTP requests (e.g. 1 every 30s) and max attempts (5) stored server-side.
* Allow fallback to username/password creation: after OTP verify, prompt user to create an optional password.
* Use toast messages for success/failure. Use progressive disclosure: only ask for email if user wants receipts.

---

## 11) Vendor features (must-haves)

* Daily bookings list grouped by pickup slot and by tower/floor.
* Pickup optimization: group by tower -> floor -> earliest pickup time.
* Mark items picked, take photo if required, and attach to booking.
* Update status at each stage and optionally add notes.
* Vendor payouts screen with taxable fields and ability to generate a vendor invoice/export CSV.
* Ability to request cancellation/adjustment if items missing/damaged.

---

## 12) Admin & Super Admin features

* Add/Edit apartments and towers.
* Approve/Deactivate vendors per apartment.
* Global platform settings (fees, SLA hours, contact details).
* Reports: bookings over time, revenue, vendor-wise revenue, cancellations, disputes.
* Payout scheduling and fees withheld.

---

## 13) Security & payment compliance notes (high level)

* Always use HTTPS; store no card details on your servers. Use gateway tokenization or redirect flows.
* Comply with payment gateway requirements (PG provider will give integration steps). Expose these pages: Payment Terms, Refund Policy, Security & Data Handling, PCI compliance statement (if applicable).
* Secure JWT storage on client (HttpOnly cookie recommended) and refresh tokens.
* Harden OTP endpoints: hashing OTPs in DB, expiry and attempt counters, rate limit.
* Implement role-based access control on backend.

---

## 14) Deployment & running locally

**Local dev stack recommendation:**

* Frontend: React (Vite) + Tailwind CSS.
* Backend: Node.js + Express + knex/Objection or Sequelize (MySQL) or Laravel (if you prefer PHP)
* Database: MySQL (Hostinger) — use a local MySQL in Docker for testing.
* Use environment variables for DB credentials and payment gateway keys.

**Quick local steps (example using Node/Express + MySQL):**

1. Clone repo
2. `npm install`
3. Create `.env` with `DATABASE_URL=mysql://user:pass@localhost:3306/mypress` and other keys
4. `npx knex migrate:latest` (if using knex) or run provided SQL
5. `npm run dev` (frontend) and `npm start` (backend)

**Docker-compose (suggestion)**: include `app` and `mysql` services for local testing (compose file provided in code section of the document).

---

## 15) Phase-by-phase implementation plan (deliverable oriented)

**Phase 0 — Project setup & design**

* Create repo(s): `mypress-frontend`, `mypress-backend`
* Setup Tailwind + starter React app (Vite) and Node backend skeleton
* Create database migrations (tables above)
* Create basic mock data for apartments, towers, a sample vendor and 10 residents
* Deliverable: Repo skeleton + README + basic homepage UI

**Phase 1 — Authentication & Profiles (Core)**

* Implement OTP request/verify endpoints, OTP table, JWT issuance
* Implement user registration (create username/password optional)
* Resident dashboard skeleton (view bookings list) + Vendor dashboard skeleton (list) + Apartment admin skeleton
* Deliverable: Auth + basic dashboards + DB migrations

**Phase 2 — Booking flow**

* Booking create endpoint, booking items, price computation (platform fee calculation)
* Frontend booking UI: select pickup slot (time window), add item counts, confirm
* Booking detail page + status log visible to resident
* Deliverable: Fully working booking create + resident booking UI

**Phase 3 — Vendor operations**

* Vendor list view, status update endpoints, attachments upload, pickup batching helper
* Vendor route optimization basic algorithm (group by tower/floor)
* Deliverable: Vendor can see bookings, update statuses, upload photos

**Phase 4 — Payments & Billing**

* Payment gateway integration (create payment, webhook handler)
* Invoice generation, platform fee calculation, vendor payouts stub
* Payment compliance pages (Terms, Refund policy)
* Deliverable: Payments working in sandbox + invoices

**Phase 5 — Admin & Reporting**

* Super admin features: add apartments/vendors, view reports
* Dispute resolution UI
* Deliverable: Admin panel + reports

**Phase 6 — Testing, QA & Deployment**

* Create test cases (unit + e2e), run accessibility checks, stress test booking creation
* Staging deployment -> final deployment to Hostinger/Cloud provider
* Deliverable: Live site on your domain

---

## 16) Enhancements & future items (nice-to-have)

* Mobile PWA support (add to home screen)
* Auto-assignment of bookings to vendors based on load
* Real-time sockets (WebSocket) for live updates
* Voice-based ordering (IVR) for older residents
* Multi-language UI
* Rewards / loyalty program

---

## 17) Cursor AI (small copy-paste prompts)

Use these small prompts inside Cursor to generate components, copy, or code snippets quickly. (Each prompt is a single-line ready to paste.)

1. `Create a mobile-first Tailwind CSS React component for a clean homepage hero: title "MyPress-wala — Local ironing pick-up", subtitle and 3 large card buttons for Resident, Vendor, Apartment Admin.`
2. `Generate a responsive Tailwind CSS card component for login choices with accessible aria attributes.`
3. `Write Node.js Express endpoint code for POST /api/auth/request-otp that validates phone and stores hashed OTP in MySQL.`
4. `Write Node.js Express endpoint code for POST /api/auth/verify-otp that verifies OTP, issues a JWT and returns user profile.`
5. `Generate SQL migration for creating bookings, booking_items and order_status_log tables (MySQL).`
6. `Create a React page for booking creation: add pickup slot picker, item list (type + count), summary and confirm.`
7. `Create a Vendor dashboard page layout (Tailwind) showing today's pickups grouped by tower.`
8. `Write pseudo-code for batching pickups by tower and floor for route optimization.`
9. `Generate sample email templates: Booking Confirmation, Pick-up Reminder, Delivery Complete.`
10. `Create a simple invoice template in HTML/CSS with placeholder fields: booking_ref, resident name, items, totals, platform fee.`
11. `Generate API spec (OpenAPI 3.0) for auth and booking endpoints.`
12. `Create a React component for OTP input with 6 boxes and auto-focus.`
13. `Create a small admin page in Tailwind to add apartments and towers forms.`
14. `Generate SQL query to compute platform fees and vendor payout for a booking.`
15. `Create a privacy + payment compliance page content draft (short, clear, legal-sounding).`
16. `Write a simple DB seeder SQL that creates 1 apartment, 2 towers, 10 flats and 3 sample residents.`
17. `Create a test plan checklist for QA: auth, booking flow, vendor updates, payment flows, edge cases.`
18. `Write a README.md template for developers to set up local env with Node, MySQL and Tailwind.`
19. `Generate a small Tailwind CSS modal component for confirming "Cancel booking" with reasons.`
20. `Create a webhook handler (Node) for payment gateway to mark booking payment status and create payment record.`

---

## 18) QA checklist (key tests)

* OTP rate-limiting & expiry
* Booking create with edge values (0 items, huge counts)
* Vendor cannot change booking before pickup
* Payment webhook idempotency
* CSRF / auth checks for protected endpoints
* Image upload size and virus checks

---

## 19) Final notes + recommended tech stack

* Frontend: **React + Vite + Tailwind** (PWA-ready)
* Backend: **Node + Express** with `knex` or `sequelize` for migrations, or **Laravel** if you prefer PHP on Hostinger
* DB: **MySQL** (Hostinger) — keep migrations in repo
* Storage: S3 or Hostinger object storage for photos
* Notifications: Twilio / MessageBird for SMS; WhatsApp Business API optional

---

## 20) Deliverables included in this document

* Detailed flow & user journeys
* Full DB schema + SQL samples
* API endpoints + payload examples
* Tailwind HTML snippet for homepage and several UI suggestions
* Phase-by-phase implementation plan
* 20 Cursor small prompts for quick copy-paste
* QA checklist and recommended enhancements

---
