# IDEON — AIET Mijar

> **“One Idea Can Change Everything.”**

A production-ready student innovation and collaboration platform built for **Alva’s Institute of Engineering & Technology (AIET), Mijar, Karnataka, India**.

IDEON connects student innovators across engineering disciplines and management to publish breakthrough ideas, recruit cross-department collaborators, manage private project workspaces, communicate via private messaging, and maintain a safe campus community—all within a clean, high-contrast, strictly monochrome interface.

---

## 🏛️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                       IDEON FRONTEND                        │
│   React 19 + Tailwind CSS + Lucide Icons + Vite             │
│   Strict Monochrome Grayscale + Global Light & Dark Theme   │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTP / JSON API & JWT Auth
┌──────────────────────────────▼──────────────────────────────┐
│                    IDEON BACKEND SERVER                     │
│   Node.js + Express (Port 5001)                             │
│   - JWT Bearer Authentication Middleware                   │
│   - Dual OTP Verification Engine (Email + Mobile SMS)       │
│   - Role-Based Access Control (Student vs Admin)            │
│   - Multer Profile Photo Storage with Type & Size Checks    │
│   - Content Safety, Reporting & User Blocking Controls      │
└──────────────┬───────────────────────────────┬──────────────┘
               │                               │
┌──────────────▼──────────────┐ ┌──────────────▼──────────────┐
│   DATABASE PERSISTENCE      │ │   COMMUNICATIONS PROVIDERS   │
│   - InsForge / PostgreSQL   │ │   - Email OTP: Resend / SMTP │
│     (schema.sql with RLS)   │ │   - SMS OTP: Twilio / MSG91  │
│   - Atomic Local Store      │ │   - Development Console Log  │
└─────────────────────────────┘ └─────────────────────────────┘
```

---

## 🌟 Implemented Features

### 1. Dual-Channel OTP Student Authentication & Verification
- **Student Registration:** Full Name, Email (standard Gmail addresses accepted), Mobile Number with Country Code selector (`+91`), custom unique username, password (min 6 characters), AIET course (11 programs), and academic year.
- **Email OTP Verification:** Cryptographically secure 6-digit one-time code sent to email with 10-minute expiry, server-side attempt tracking, and 60-second resend cooldown.
- **Mobile SMS OTP Verification:** Cryptographically secure 6-digit one-time code sent via SMS to mobile number with 10-minute expiry and 60-second resend cooldown.
- **Strict Account Activation Gate:** Student accounts become activated only after **BOTH** email and mobile verification succeed on the server.
- **Session Security:** Persistent JWT tokens, bcrypt password hashing, and role verification.
- **Password Recovery:** Forgot password verification code flow with instant password reset.

### 2. Student Privacy & Profile Photo Management
- **Strict Privacy:** Student email addresses and mobile numbers are completely private—never exposed in public API responses or feeds.
- **Profile Photo Uploads:** Upload profile pictures via file input or camera; validates file type (`image/jpeg`, `image/png`, `image/webp`) and 3MB size limit; stored persistently.
- **Fallback Avatars:** High-contrast monochrome initials avatar when no picture is uploaded.
- **Student Portfolios:** Bio, technical skills tags, interests, karma points, posted ideas count, and active project count.

### 3. Ideas Feed & Publishing
- **11 AIET Academic Programs Directory:** Filter and discover ideas by course:
  1. Agricultural Engineering
  2. Artificial Intelligence & Machine Learning Engineering
  3. Civil Engineering
  4. Computer Science & Engineering
  5. Computer Science & Engineering (IoT & Cyber Security including Blockchain Technology)
  6. Computer Science & Engineering (Data Science)
  7. Computer Science & Engineering (Design)
  8. Electronics & Communication Engineering
  9. Information Science & Engineering
  10. Mechanical Engineering
  11. MBA
- **Idea Structure:** Title, Problem Statement card, Proposed Solution card, category, tags, skills required, project stage badge, seeking collaborators status, and author details.
- **Interactions:** Persistent Likes, Bookmarks, and nested comments thread with timestamps.
- **Search & Discovery:** Instant full-text search across titles, problems, solutions, tags, skills, and branches.

### 4. Collaboration Requests & Project Workspace
- **Join Requests:** Students send collaboration requests with proposed role and personal pitch.
- **Owner Review:** Idea creators receive incoming requests and can **Accept** or **Decline**.
- **Private Project Workspaces:** Automatically created for every project with:
  - **Kanban Task Board:** To Do, In Progress, Done columns with task assignment and priority levels (Low, Medium, High).
  - **Progress Milestones:** Timestamped technical progress logs.
  - **Team Discussion:** Real-time team message stream.
  - **Permission Gate:** Only project members and creators can access private workspaces.

### 5. Persistent Private Messaging
- 1-on-1 direct conversations between students.
- Unread message counters, timestamps, and conversation search.
- Blocked user integration: blocked students cannot send messages or view profiles.

### 6. Safety, Reporting & User Blocking
- Students can report inappropriate users, ideas, comments, or messages.
- Categorized reports: Harassment, Spam, Fake accounts, Inappropriate content, Intellectual property concerns, Misuse of the platform, Other.
- Block/Unblock functionality: blocks prevent all direct interactions.

### 7. Protected Admin Moderation Dashboard
- Dedicated view for AIET Innovation Cell faculty coordinators.
- **Metrics Overview:** Total Registered Students, Dual-Verified Accounts, Published Ideas, Active Project Workspaces, Pending Moderation Reports, Suspended Accounts.
- **Report Investigation & Resolution:** Resolve reports by removing offending content, suspending accounts, or dismissing.
- **Student Account Controls:** Suspend violating students, restore accounts, and inspect moderation audit logs.
- **Server-Enforced RBAC:** Protected endpoints check `req.user.role === 'admin'`.

### 8. Strict Monochrome Grayscale Design & Global Theme Engine
- Zero colored accent buttons (strictly pure black, white, charcoal, light gray, medium gray).
- Instant global Light and Dark mode toggle: persists in browser storage and applies synchronously to all elements.

---

## 🛠️ Local Setup & Running

### Requirements
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### Option 1: One-Click Startup (Windows)
Double-click `run_ideon.bat` in the project root.

### Option 2: Command Line
```powershell
# 1. Install dependencies
npm install

# 2. Start full-stack development environment (Backend + Frontend)
npm run dev
```

The application will be accessible at:
- Frontend: **[http://localhost:5173](http://localhost:5173)**
- Backend API: **[http://localhost:5001/api](http://localhost:5001/api)**

---

## 🔑 Environment Configuration (`.env`)

Copy `.env.example` to `.env` and configure:

```env
PORT=5001
JWT_SECRET=your_secure_random_jwt_secret_key_2026

# --- InsForge / PostgreSQL Database Configuration ---
INSFORGE_URL=https://your-project.insforge.app
INSFORGE_ANON_KEY=your_public_anon_key
INSFORGE_SERVICE_KEY=your_service_role_secret

# --- Email OTP Provider (Resend recommended: https://resend.com) ---
RESEND_API_KEY=re_your_api_key_here
RESEND_FROM="IDEON AIET <onboarding@resend.dev>"

# Optional SMTP fallback:
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=

# --- SMS OTP Provider (Twilio or MSG91) ---
TWILIO_ACCOUNT_SID=AC_your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Or MSG91:
MSG91_AUTH_KEY=
MSG91_OTP_TEMPLATE_ID=

# --- Client ---
VITE_API_URL=/api
```

*(Note: In local development, if external SMS/Email API keys are not yet populated, the server automatically generates real cryptographic OTPs and displays them in the server terminal with clear instructions, allowing full end-to-end testing immediately).*

---

## 🗄️ Database Schema & Migrations

The complete PostgreSQL / InsForge DDL migration script is located at:
`database/schema.sql`

It creates:
- 24+ normalized tables with foreign keys, constraints, and indexes.
- Row-Level Security (RLS) policies for profiles, ideas, messages, comments, and reports.

To apply to an InsForge or PostgreSQL database:
```bash
psql -h <host> -U <user> -d <dbname> -f database/schema.sql
```

---

## 🧪 Testing

Run the automated integration test suite:
```powershell
node scripts/test_integration.js
```
Validates all 20 core workflows including registration, dual OTP verification, idea CRUD, collaboration, messaging, safety reporting, and admin dashboard access.

---

## 🚀 Production Deployment

### 1. Build Production Assets
```powershell
npm run build
```

### 2. Deploy to Single-Container / Node Host (Render, Railway, VPS, Heroku)
Run:
```bash
npm start
```
The Express server on port 5001 serves both the API endpoints (`/api/...`) and the production SPA frontend from `dist/index.html`.

### 3. Deploy Frontend Separately (Vercel / Netlify)
- Set build command: `npm run build`
- Set publish directory: `dist`
- Set environment variable `VITE_API_URL` to point to your hosted backend URL.
