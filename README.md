# Vivaha - AI Wedding Operating System

> AI-powered Wedding Operating System for real-time logistics orchestration in Indian weddings.

## 🎯 Overview

Vivaha solves the chaos of Indian wedding coordination by providing:

- **Real-time Risk Assessment**: AI-powered analysis of wedding operational health
- **Smart Guest Management**: Track arrivals, hotel assignments, and transport needs
- **Vendor Coordination**: Live status updates and delay management
- **Transport Optimization**: Automated capacity planning and shortage alerts
- **Crisis Simulation**: Test your wedding preparedness

## 🎨 Design

Premium dark theme inspired by Sarvam AI, featuring:
- Royal Maroon accent colors (#7A1E2C, #B03A48, #D77A86)
- Glass morphism UI components
- Traditional Indian mandala patterns
- Smooth animations and transitions

## 🏗️ Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS (custom theme)
- **Authentication**: Firebase Auth (Google Sign-In)
- **Database**: Supabase (PostgreSQL)
- **Routing**: React Router v6
- **AI Engine**: Rule-based + LLM integration ready

## 📦 Installation

### Prerequisites

- Node.js 18+ and npm
- Firebase project with Google Auth enabled
- Supabase project

### Step 1: Clone and Install

\`\`\`bash
cd vivaha
npm install
\`\`\`

### Step 2: Setup Supabase Database

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy the contents of `supabase-schema.sql`
4. Run the SQL script to create tables and seed demo data

**Important**: Update the admin email in the SQL script:
\`\`\`sql
INSERT INTO users (email, role) VALUES ('YOUR_EMAIL@gmail.com', 'admin');
\`\`\`

### Step 3: Configure Environment (Already Done)

Firebase and Supabase credentials are already configured in:
- `src/auth/firebase.js`
- `src/services/supabaseClient.js`

## 🚀 Running the App

### Development Mode

\`\`\`bash
npm run dev
\`\`\`

Visit: http://localhost:5173

### Production Build

\`\`\`bash
npm run build
npm run preview
\`\`\`

## 👥 User Roles

### Admin
- **Email**: Set in Supabase users table
- **Access**: Full dashboard with health meter, crisis simulation, AI orchestration
- **Features**:
  - Wedding stability score
  - Event risk cards
  - Transport alerts
  - Vendor management
  - Guest tracking

### Guest
- **Email**: Must match email in `guests` table
- **Access**: Personalized itinerary and information
- **Features**:
  - Event countdown
  - Hotel details
  - Pickup status
  - Event schedule

### Vendor
- **Email**: Must match `contact_email` in `vendors` table
- **Access**: Status management and event schedule
- **Features**:
  - Real-time status updates
  - Delay reporting
  - Event timeline
  - Payment status

## 🎭 Demo Flow

### Quick Demo Setup

1. **Login as Admin**
   - Use the email you set in the Supabase SQL script
   - You'll see the full admin dashboard

2. **Explore the Dashboard**
   - View Wedding Stability Score
   - Check Event Risk Cards
   - Review Vendor Status
   - Inspect Transport Alerts

3. **Simulate a Crisis**
   - Click "Simulate Crisis" button
   - Watch AI recalculate risk scores
   - See real-time updates across the system

4. **Test Vendor Portal**
   - Logout and login with a vendor email
   - Update status to "Delayed"
   - Enter delay minutes
   - Submit and see admin dashboard update

### Demo Data Included

- **Wedding**: Priya & Rahul (Punjabi, Royal Maroon theme)
- **Events**: Mehndi, Sangeet, Wedding Ceremony, Reception
- **Guests**: 5 sample guests with varied requirements
- **Vendors**: 4 vendors (Decor, Catering, A/V, Photography)
- **Transport**: 3 vehicles (Bus, Van, Sedan)

## 🧠 AI Orchestration Engine

### Current Implementation

Rule-based analysis considering:
- Vendor delay cascade effects
- Transport capacity optimization
- VIP/elderly guest requirements
- Time-critical milestones

### Risk Score Calculation

\`\`\`
Base Score: 100

Deductions:
- High-risk events: -10 per event
- Delayed vendors: -8 per vendor
- Transport shortage: Variable based on deficit
- Time proximity: -10 if event < 24 hours
- VIP/elderly considerations: -5
\`\`\`

### LLM Integration (Ready)

The engine is structured to accept LLM API keys:

\`\`\`javascript
import { analyzeWeddingOperations } from './services/aiEngine';

// With LLM API
await analyzeWeddingOperations(weddingId, 'your-api-key');

// Fallback to rule-based
await analyzeWeddingOperations(weddingId);
\`\`\`

## 🎨 Customization

### Theme Colors

Edit `tailwind.config.js`:

\`\`\`javascript
colors: {
  'accent-main': '#7A1E2C',    // Primary accent
  'accent-glow': '#B03A48',    // Hover state
  'accent-light': '#D77A86',   // Highlights
}
\`\`\`

### Wedding Details

Update in Supabase `weddings` table or modify `supabase-schema.sql` before running.

## 📊 Database Schema

### Core Tables

- **users**: Authentication and role management
- **weddings**: Wedding metadata (bride, groom, theme)
- **events**: Event schedule with AI risk scores
- **guests**: Guest details, hotel, transport needs
- **vendors**: Vendor info and real-time status
- **transport**: Vehicle fleet and capacity

### Key Relationships

\`\`\`
weddings (1) ──→ (∞) events
weddings (1) ──→ (∞) guests
weddings (1) ──→ (∞) vendors
weddings (1) ──→ (∞) transport
\`\`\`

## 🔐 Security Notes

- Firebase Auth handles all authentication
- Supabase Row Level Security (RLS) should be configured for production
- API keys are in source code for demo purposes only
- In production, use environment variables

## 🚨 Crisis Simulation

Tests wedding resilience by:
1. Randomly selecting a vendor → Mark as delayed (60 min)
2. Selecting an event → Update risk score to 85
3. Injecting realistic crisis notes
4. Triggering AI recalculation

Perfect for demos and stress-testing your coordination plans.

## 📱 Mobile Responsive

Fully responsive design with:
- Mobile-first approach
- Touch-friendly controls
- Adaptive layouts
- Readable font sizes

## 🎯 Next Steps / Roadmap

- [ ] Real LLM integration (OpenAI/Anthropic)
- [ ] WhatsApp notifications via Twilio
- [ ] Real-time updates with Supabase Realtime
- [ ] Guest RSVP management
- [ ] Vendor document uploads
- [ ] Budget tracking module
- [ ] Weather API integration
- [ ] Multi-wedding support for event planners

## 🤝 Contributing

Built for MESA Hackathon 2026.

## 📄 License

MIT License - Feel free to use for your own weddings!

## 💝 Acknowledgments

- Design inspiration: Sarvam AI
- Built with love for Indian weddings
- Powered by Claude Code

---

**Vivaha Wedding OS** • Powered by AI • Built for Indian Weddings
