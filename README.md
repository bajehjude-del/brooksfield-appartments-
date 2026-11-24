# AURA Residences & Stays 🏛️✨
> **A curated, world-class luxury accommodation booking platform engineered to 2026 design and full-stack hospitality standards.**

Aura is an original, premium accommodation brand inspired by the ease of modern travel platforms but reimagined with architectural discernment, deep slate neutrals, warm sand alabaster tones, brushed gold accents, micro-interactions, Paystack payment integration, and multi-role dashboards for Guests, Hosts, and Administrators.

---

## 🌟 Key Capabilities & Highlights

### 1. Brand Identity & Design System
- **Original Identity**: AURA Residences & Stays ("Find your place. Make yourself at home.")
- **Modern 2026 Aesthetics**: Minimalist, warm architectural neutrals, glass blur effects, silky micro-animations, and responsive layout across desktop, tablet, and mobile.
- **Curated Photography**: High-resolution architectural photography across Kyoto, Amalfi Coast, Aspen, Paris, Cape Town, Santorini, Bali, Lake Como, New York, and Tulum.

### 2. Full-Stack Architecture
- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript.
- **Styling**: Tailwind CSS v4 with custom tokens, glass effects, and micro-interaction keyframes.
- **Database Layer**:
  - `schema.sql`: Production PostgreSQL / Supabase schema with Row Level Security (RLS), tables for `profiles`, `properties`, `property_images`, `bookings`, `reviews`, `favorites`, and `payments`.
  - `src/lib/db.ts`: Reactive, hybrid repository supporting direct Supabase connectivity when configured and a resilient in-memory / local storage persistent engine seeded with realistic properties, bookings, and users.
- **Interactive Map Experience**: Leaflet with custom price pins (`$850`), popups with direct property navigation, and smooth pan/zoom.

### 3. Complete Booking & Availability Flow
- **Double-Booking Prevention**: Date-range overlap algorithm checks existing active bookings and blocked dates before authorization.
- **Dynamic Pricing Engine**: Computes nights, base rate, cleaning fee, and platform service fee (12%) in real-time.
- **Paystack Payment Architecture**:
  - `/api/paystack/initialize`: Secure backend transaction initialization with reference generation.
  - `/api/paystack/verify`: Server-side transaction verification confirming gateway payment status before confirming reservations.
  - Supports Card, Bank Transfer, and USSD payments.
- **Post-Booking Experience**: Confetti celebration, unique reservation code (`AUR-XXXXXX`), and `.ics` Apple/Google Calendar export.

### 4. Interactive Role Switcher & Authentication
- **1-Click Demo Persona Switcher**: In the navigation bar, switch instantly between:
  - **Guest**: Elena Rostova (`guest@aurastays.com`)
  - **Host**: Alexander Wright (`host@aurastays.com`)
  - **Admin**: Marcella Vance (`admin@aurastays.com`)
- **User Dashboard (`/dashboard`)**: Upcoming, past, and cancelled trips, wishlist management, and profile editing.
- **Host Dashboard (`/host`)**: Metrics, listing management, booking request approval/rejection, availability calendar, and "Add Residence" multi-step publisher.
- **Admin Console (`/admin`)**: Gross volume metrics, net revenue tracking, property curation & moderation queue, and master booking ledger.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ (tested on Node v24)
- npm or pnpm

### Running Locally
```bash
cd /Users/maza/.gemini/antigravity/scratch/aura-stays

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

# Paystack Payment Gateway
PAYSTACK_SECRET_KEY=sk_live_...
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_live_...

# WhatsApp Support (digits only, include country code)
NEXT_PUBLIC_WHATSAPP_SUPPORT_NUMBER=REPLACE_WITH_REAL_NUMBER_DIGITS_ONLY
NEXT_PUBLIC_WHATSAPP_SUPPORT_DISPLAY=REPLACE_WITH_REAL_DISPLAY_NUMBER
```
*Note: Without these variables, the platform seamlessly runs in its high-fidelity resilient offline/sandbox mode with seeded demo data and working backend APIs. WhatsApp support stays unconfigured until a real number is supplied; property-specific host chat continues to use each host's saved WhatsApp number.*

---

## 🗄️ Database Schema
The complete PostgreSQL migration script is provided in [`schema.sql`](./schema.sql).
Run this script inside your Supabase SQL Editor to provision all tables, foreign keys, RLS security policies, and performance indexes.
