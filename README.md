# 🌾 AgriAdvisor AI — AI-Powered Agriculture Crop Advisory Assistant

AgriAdvisor AI is a complete, production-ready web platform delivering structured agricultural guidance, photo-based plant pest & disease diagnosis, 5-day weather forecast recommendations, and market price lookups for Indian smallholder farmers and extension officers.

---

## 🌟 Key Features

1. **Authentication & Multi-Plot Farm Profiles**: Register and maintain farm details (location, land size, soil type, irrigation source, primary crops).
2. **Structured AI Crop Advisories**: Input crop, growth stage, concern category, and problem description to receive structured recommendations, safety warnings, and action plans.
3. **Photo-based Pest & Disease Diagnosis**: Upload plant photos for instant Gemini multimodal analysis with diagnosis names and confidence levels.
4. **Weather-Linked Crop Guidance**: 5-day localized forecast (via Open-Meteo) with daily cached AI sowing, spraying, and irrigation recommendations.
5. **Mandi Market Prices & AI Trend Commentary**: Mandi rate reference lookup with AI market direction analysis (`rising`, `falling`, `stable`).
6. **Bilingual UI & AI Output**: Seamless switch between **English** and **Hindi** at any time.
7. **Admin Role**: Controlled `/admin/prices` route for extension officers to insert and update market prices.

---

## 🛠️ Technology Stack

- **Frontend**: React.js, Vite, React Router DOM, Tailwind CSS, TanStack React Query, Lucide Icons
- **Backend**: Node.js, Express.js, TypeScript, Zod, Multer, Rate-Limiting
- **Database & Auth**: Supabase PostgreSQL + Auth (RLS policies enforced)
- **AI Provider**: `@google/genai` SDK (`gemini-2.5-flash`)
- **Weather API**: Open-Meteo API (Free, no key required)

---

## 🚀 Quick Start Instructions

### 1. Install Dependencies

In the root directory, run:

```bash
npm run install:all
```

Or install separately:

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Configure Environment Variables

Create `.env` files in `server` and `client` based on `.env.example`:

**`server/.env`**:
```env
PORT=4000
NODE_ENV=development
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
GEMINI_API_KEY=your-gemini-api-key
```

**`client/.env`**:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_BASE_URL=http://localhost:4000/api
```

*(Note: The server includes automatic fallback responses so you can run and test the application even before configuring live Supabase/Gemini credentials!)*

### 3. Database Setup (Supabase)

Execute the PostgreSQL DDL migration script located at:

```
supabase/migrations/0001_init.sql
```

in your Supabase SQL Editor.

### 4. Run Locally

In separate terminal windows:

**Start Server**:
```bash
npm run dev:server
```
*(Runs backend Express API on `http://localhost:4000`)*

**Start Client**:
```bash
npm run dev:client
```
*(Runs Vite React frontend on `http://localhost:3000`)*

---

## 🔒 Security & Validation

- All AI prompts and Express routes are validated using strict Zod schemas (`advisory.schema.ts`).
- `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are kept strictly server-side.
- Row Level Security (RLS) policies isolate farm data by user ID.
