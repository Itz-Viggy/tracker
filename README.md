# 🌸 PCOS Tracker

A personal health tracker designed specifically for people managing Polycystic Ovary Syndrome (PCOS), helping users spot patterns between lifestyle choices and symptoms over time.

## Features

- **Weight Tracking**: Daily weight logs with unit conversion (lbs/kg), BMI calculation, and trend charts
- **Food Journal**: PCOS-aware food categories (Blood Sugar Friendly, Moderate, Inflammatory) with weekly summaries
- **Symptom Tracker**: Log daily symptoms with severity ratings (1-5) and custom symptom support
- **Cycle Tracker**: Menstrual cycle tracking with calendar visualization and irregularity detection
- **Lifestyle Logs**: Track sleep, exercise, stress, and water intake
- **Insights Dashboard**: Correlation analysis and pattern detection
- **Data Export**: Export all data as CSV or JSON for sharing with healthcare providers
- **Dark Mode**: Full dark mode support
- **Privacy First**: All data is private with Row Level Security (RLS) policies

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Backend**: Supabase (PostgreSQL + Auth)
- **Hosting**: Vercel (frontend) + Supabase (backend)

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Supabase account (free tier works)

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to SQL Editor and run the schema from `supabase/schema.sql`
   - Get your project URL and anon key from Settings > API

4. **Configure environment variables**
   ```bash
   cp .env.local.example .env.local
   ```
   Edit `.env.local` and add your Supabase credentials:
   ```
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:5173`

## Database Setup

Run the SQL schema in `supabase/schema.sql` in your Supabase SQL Editor. This will create:
- All necessary tables
- Row Level Security (RLS) policies
- Indexes for performance
- Triggers for automatic user profile creation

## Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory, ready to deploy to Vercel or any static hosting service.

## Deployment

### Vercel

1. Push your code to GitHub
2. Import your repository in Vercel
3. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy!

### Supabase

The database is already hosted on Supabase. Make sure your RLS policies are enabled in production.

## Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── auth/        # Authentication components
│   ├── weight/      # Weight tracker components
│   ├── food/        # Food journal components
│   ├── symptoms/    # Symptom tracker components
│   ├── cycle/       # Cycle tracker components
│   └── ...
├── pages/           # Route pages
├── hooks/           # Custom React hooks
├── lib/             # Utilities and Supabase client
├── types/           # TypeScript type definitions
└── contexts/        # React contexts (Auth, etc.)
```

## Privacy & Data

- All data is stored securely in Supabase with Row Level Security
- Users can only access their own data
- Data export available in CSV/JSON format
- Account deletion removes all associated data
- No data is sold or shared with third parties

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for your own purposes.

## Support

Built with love for someone managing PCOS. Every log is a step toward understanding your body better. 💜
