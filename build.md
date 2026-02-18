# 🌸 PCOS Tracker — Web App Specification

A personal health tracker designed specifically for people managing Polycystic Ovary Syndrome (PCOS), helping users spot patterns between lifestyle choices and symptoms over time.

---

## 🎯 Goals

- Give users a daily logging habit that's quick and low-friction
- Surface patterns between food, weight, sleep, stress, and symptoms
- Provide a supportive, non-judgmental UI (no "bad food" shaming language)
- Export data for sharing with doctors/endocrinologists

---

## 🧩 Core Features

### 1. Weight Tracking
- Daily weight log with date/time stamp
- Unit toggle: lbs / kg
- Line chart showing weight trend over time (7-day, 30-day, 3-month views)
- Notes field per entry (e.g. "started new medication", "period week")
- BMI display (optional, toggle-able — many users prefer to hide this)

---

### 2. Food Journal
Rather than "good/bad" labels (which can reinforce disordered eating), use **PCOS-aware food categories**:

| Category | Examples |
|---|---|
| 🟢 Blood Sugar Friendly | Leafy greens, eggs, salmon, nuts, berries |
| 🟡 Moderate | Whole grains, legumes, sweet potato |
| 🔴 Inflammatory / High GI | Sugary drinks, white bread, fried foods, alcohol |

- Log meals with category tag, meal name, optional notes
- Timestamp per entry
- Weekly summary: breakdown of category ratios (pie chart or bar chart)
- Favorite meals list for quick re-logging

---

### 3. Symptom Tracker
Log daily symptoms on a 1–5 severity scale:

- Bloating
- Fatigue
- Acne / skin changes
- Hair loss / excess hair growth (hirsutism)
- Mood swings / anxiety / depression
- Cramps / pelvic pain
- Brain fog
- Custom symptoms (user-defined)

---

### 4. Cycle & Hormone Tracker
PCOS often causes irregular cycles — tracking this is critical:

- Period start/end date logging
- Cycle length calculator + irregularity flag
- Ovulation tracking (optional)
- Spotting log
- Visual calendar view with period days highlighted

---

### 5. Lifestyle Logs
- **Sleep:** Hours slept, quality rating (1–5)
- **Exercise:** Type, duration, intensity (Low / Medium / High)
- **Stress level:** Daily rating (1–5) + optional note
- **Water intake:** Daily glasses / ml tracker

---

### 6. Insights Dashboard
- Correlation cards: e.g. "On days you logged 7+ hours sleep, fatigue scores were 40% lower"
- Streak tracker: days logged in a row
- Monthly summary report
- "How am I doing?" overview card

---

## 🖥️ Pages / Routes

| Route | Page |
|---|---|
| `/` | Dashboard / Today's overview |
| `/weight` | Weight log + chart |
| `/food` | Food journal |
| `/symptoms` | Symptom log |
| `/cycle` | Cycle calendar |
| `/lifestyle` | Sleep / exercise / stress |
| `/insights` | Trends and patterns |
| `/settings` | Profile, units, notifications, data export |

---

## 🛠️ Tech Stack (Suggested)

| Layer | Choice |
|---|---|
| Frontend | React + Tailwind CSS |
| Charts | Recharts or Chart.js |
| Backend | Node.js + Express **or** Supabase (BaaS) |
| Database | PostgreSQL (via Supabase) |
| Auth | Supabase Auth (email + Google) |
| Notifications | Browser Push API / Web Push |
| Hosting | Vercel (frontend) + Supabase (backend/db) |

---

## 🔐 Privacy & Data

- All data is private to the user's account
- Option to export all data as CSV or JSON
- Option to delete account + all data (GDPR-style)
- No selling or sharing of health data

---

## 🎨 Design Notes

- Soft, calming color palette (lavender, sage green, warm white)
- Mobile-first responsive design
- Avoid stigmatizing language around weight or food
- Accessibility: WCAG 2.1 AA compliant
- Dark mode support

---

## 🗓️ Suggested Build Phases

### Phase 1 — MVP
- Auth (sign up / login)
- Weight tracker
- Food journal
- Basic symptom log
- Simple dashboard

### Phase 2 — Core Features
- Cycle tracker
- Lifestyle logs
- Charts, trends and insights
- Push notifications

---

## 💡 Nice-to-Haves (Future)
- Doctor appointment prep: auto-generate a summary of recent logs to share at appointments
- Recipe suggestions based on PCOS-friendly foods
- Community forum / support space
- Integration with Apple Health / Google Fit
- AI-powered pattern detection

---

*Built with love for someone managing PCOS. Every log is a step toward understanding your body better. 💜*

Tech Stack: React, Tailwind CSS, Supabase, Vercel