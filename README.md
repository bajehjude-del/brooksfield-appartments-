# BROOKSFIELD Residences & Stays 🏛️✨
> **A curated, world-class luxury accommodation booking platform engineered to 2026 design and full-stack hospitality standards.**

Brooksfield is an original, premium accommodation brand inspired by the ease of modern travel platforms but reimagined with architectural discernment, deep slate neutrals, warm sand alabaster tones, brushed gold accents, micro-interactions, multi-provider payments (card, PayPal, bank transfer, crypto), a delayed public markets overview, and multi-role dashboards for Guests, Hosts, and Administrators.

---

## 🌟 Key Capabilities & Highlights

### 1. Brand Identity & Design System
- **Original Identity**: BROOKSFIELD Residences & Stays ("Find your place. Make yourself at home.")
- **Modern 2026 Aesthetics**: Minimalist, warm architectural neutrals, glass blur effects, silky micro-animations, and responsive layout across desktop, tablet, and mobile.
- **Curated Photography**: High-resolution architectural photography across Kyoto, Amalfi Coast, Aspen, Paris, Cape Town, Santorini, Bali, Lake Como, New York, and Tulum.

### 2. Full-Stack Architecture
- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript.
- **Styling**: Tailwind CSS v4 with custom tokens, glass effects, and micro-interaction keyframes.
- **Database Layer**:
  - `schema.sql`: Production PostgreSQL / Supabase schema with Row Level Security (RLS), tables for `profiles`, `properties`, `property_images`, `bookings`, `reviews`, `favorites`, and `payments`. Bookings include `payment_method`, `payment_proof`, and `payment_metadata`.
  - `src/lib/db.ts`: Reactive, hybrid repository supporting direct Supabase connectivity when configured and a resilient in-memory / local storage persistent engine seeded with realistic properties, bookings, and users.
- **Runtime Settings**: `src/lib/settings.ts` persists platform configuration to `.data/aura-settings.json` (ignored by git), with env-derived defaults for credentials and public-safe config exposed through `/api/settings/public`.
- **Interactive Map Experience**: Leaflet with custom price pins (`$850`), popups with direct property navigation, and smooth pan/zoom.

### 3. Complete Booking & Availability Flow
- **Double-Booking Prevention**: Date-range overlap algorithm checks existing active bookings and blocked dates before authorization.
- **Dynamic Pricing Engine**: Computes nights, base rate, cleaning fee, and platform service fee (12%) in real-time.
- **Payment Architecture**:
  - **Card** via Paystack: `/api/payments/card/create` redirects to hosted checkout; `/api/payments/card/verify` verifies server-side on return.
  - **PayPal**: `/api/payments/paypal/create` creates an order; `/api/payments/paypal/capture` captures and verifies the amount before confirming.
  - **Bank transfer**: `/api/payments/bank/submit` records guest evidence with a unique reference; admins confirm or reject from the verification queue.
  - **Crypto** via NOWPayments: `/api/payments/crypto/create` generates an address/amount; `/api/payments/crypto/status` polls and confirms paid status; webhook endpoint verifies HMAC signatures.
  - Only methods with configured credentials are shown to guests. No simulated or demo-success payments are issued.
- **Post-Booking Experience**: Confetti celebration for verified payments, pending-payment verification state for bank transfers, unique reservation code (`AUR-XXXXXX`), and `.ics` Apple/Google Calendar export.
- **WhatsApp Integration**: Admin-configurable support number and greeting; floating support button plus property-specific “Chat about this property on WhatsApp” CTA with pre-filled property, location, URL, dates, and guest count.

### 4. Public Markets Overview
- **`/markets`** is public and login-free, with a professional business context rather than trading features.
- Displays major global indices (S&P 500, Nasdaq, Dow, FTSE, Nifty, Nikkei, DAX, Hang Seng) using Yahoo Finance delayed quotes, Yahoo market news, and the Forex Factory economic calendar.
- Clearly labels data as delayed and not financial advice; failed providers show unavailable states instead of invented numbers.
- Homepage teaser and navigation links surface the section without interrupting booking flows.
- Admin controls enable/disable the page, choose preferred provider (with Yahoo fallback), toggle news/calendar, set refresh interval, and select indices.

### 5. Interactive Role Switcher & Authentication
- **1-Click Demo Persona Switcher**: In the navigation bar, switch instantly between:
  - **Guest**: Elena Rostova (`guest@brooksfieldapartments.com`)
  - **Host**: Alexander Wright (`host@brooksfieldapartments.com`)
  - **Admin**: Marcella Vance (`admin@brooksfieldapartments.com`)
- **User Dashboard (`/dashboard`)**: Upcoming, past, and cancelled trips, wishlist management, and profile editing.
- **Host Dashboard (`/host`)**: Metrics, listing management, booking request approval/rejection, availability calendar, and "Add Residence" multi-step publisher.
- **Admin Console (`/admin`)**: Gross volume metrics, net revenue tracking, property curation & moderation queue, master booking ledger, bank-transfer verification queue, and a Settings tab for markets, payments, bank details, and WhatsApp.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ (tested on Node v24)
- npm or pnpm

### Running Locally
```bash
# from the project root
# Development Server
npm run dev

# Production Build & Start
npm run build
npm run start
```
The application will be live at `http://localhost:3000`.

### Environment Configuration (Optional for Live Production)
To connect to live Supabase and live Paystack gateways, create a `.env.local` file:
```env
# Supabase (PostgreSQL Database & Auth)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Canonical site URL (used for payment return callbacks)
NEXT_PUBLIC_SITE_URL=https://your-domain.com

# Card payments (Paystack)
PAYSTACK_SECRET_KEY=sk_live_...

# PayPal
PAYPAL_CLIENT_ID=your-paypal-client-id
PAYPAL_CLIENT_SECRET=your-paypal-client-secret
PAYPAL_ENV=live

# Cryptocurrency payments (NOWPayments)
NOWPAYMENTS_API_KEY=your-nowpayments-api-key
NOWPAYMENTS_IPN_SECRET=your-nowpayments-ipn-secret

# Optional market data providers (Yahoo Finance is used by default)
FMP_API_KEY=
TWELVEDATA_API_KEY=

# WhatsApp support defaults (digits only, include country code)
NEXT_PUBLIC_WHATSAPP_SUPPORT_NUMBER=15551234567
NEXT_PUBLIC_WHATSAPP_SUPPORT_DISPLAY=+1 (555) 123-4567
```
*Note: The platform runs with seeded demo accommodation data without these variables. Payment methods are hidden until their credentials are configured, except bank transfer, which can be enabled by saving bank details in Admin → Settings. There is no simulated payment success. WhatsApp support stays hidden until a valid number is configured.*

---

## 🗄️ Database Schema
The complete PostgreSQL migration script is provided in [`schema.sql`](./schema.sql).
Run this script inside your Supabase SQL Editor to provision all tables, foreign keys, RLS security policies, and performance indexes.
