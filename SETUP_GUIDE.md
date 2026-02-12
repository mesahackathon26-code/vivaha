# Vivaha - Quick Setup Guide

## 🚀 10-Minute Setup for Demo

### Step 1: Install Dependencies (Already Done)
Your project already has all dependencies installed.

### Step 2: Setup Supabase Database

1. **Login to Supabase**: https://supabase.com
2. **Go to your project**: `mesahackathon26-code`
3. **Open SQL Editor** (left sidebar)
4. **Run this setup script**:

Copy and paste the entire `supabase-schema.sql` file from your project root.

**IMPORTANT**: Before running, replace this line:
```sql
INSERT INTO users (email, role) VALUES ('admin@vivaha.ai', 'admin')
```

With your actual Gmail address:
```sql
INSERT INTO users (email, role) VALUES ('your-email@gmail.com', 'admin')
```

5. **Click "Run"** to execute the script

### Step 3: Enable Firebase Google Auth

Your Firebase project is already configured in the code!

To enable Google Sign-In:
1. Go to: https://console.firebase.google.com/project/vivaha-7fcdd
2. Click "Authentication" → "Sign-in method"
3. Enable "Google" provider
4. Add your domain (localhost for development)
5. Save

### Step 4: Run the App

```bash
cd vivaha
npm run dev
```

Open: http://localhost:5173

## 📱 Testing User Flows

### Test as Admin

1. Login with the email you set in Step 2
2. You'll see the full admin dashboard
3. Try "Simulate Crisis" button

### Test as Guest

1. Logout (top right)
2. Login with: `amit.k@email.com` (from demo data)
3. See personalized guest experience

### Test as Vendor

1. Logout
2. Login with: `contact@elegantdecor.com`
3. Update status to "Delayed"
4. Enter delay minutes
5. Check admin dashboard for updates

## 🎨 Customizing for Your Demo

### Change Wedding Details

Edit in `supabase-schema.sql` before running:

```sql
INSERT INTO weddings (id, bride_name, groom_name, culture, theme_type)
VALUES (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'Your Bride Name',
    'Your Groom Name',
    'Your Culture',
    'Your Theme'
);
```

### Add More Demo Users

In `supabase-schema.sql`, add:

```sql
-- Guest
INSERT INTO guests (wedding_id, name, email, hotel_assigned, pickup_required)
VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Guest Name', 'email@example.com', 'Hotel Name', true);

-- Add to users table for login
INSERT INTO users (email, role) VALUES ('email@example.com', 'guest');

-- Vendor
INSERT INTO vendors (wedding_id, name, category, status, contact_email)
VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Vendor Name', 'Category', 'on_time', 'vendor@example.com');

-- Add to users table for login
INSERT INTO users (email, role) VALUES ('vendor@example.com', 'vendor');
```

### Change Theme Colors

Edit `tailwind.config.js`:

```javascript
extend: {
  colors: {
    'accent-main': '#YOUR_COLOR',
    'accent-glow': '#YOUR_COLOR',
    'accent-light': '#YOUR_COLOR',
  }
}
```

## 🐛 Troubleshooting

### Issue: "Access Not Granted" after login

**Fix**:
1. Check your email is in Supabase `users` table
2. Run:
```sql
SELECT * FROM users WHERE email = 'your-email@gmail.com';
```
3. If not found, add it:
```sql
INSERT INTO users (email, role) VALUES ('your-email@gmail.com', 'admin');
```

### Issue: Events not showing

**Fix**:
1. Check wedding data exists:
```sql
SELECT * FROM weddings LIMIT 1;
```
2. Check events are linked:
```sql
SELECT * FROM events WHERE wedding_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
```

### Issue: Google Sign-In not working

**Fix**:
1. Enable Google provider in Firebase Console
2. Add authorized domain: `localhost`
3. Clear browser cache
4. Try in incognito mode

### Issue: Database connection error

**Fix**:
1. Check Supabase project is active
2. Verify anon key in `src/services/supabaseClient.js`
3. Check project URL matches

## 📊 Demo Script

Perfect 5-minute demo flow:

1. **[0:30]** Show login page - "This is Vivaha, AI Wedding OS"
2. **[1:00]** Login as admin - "Role-based authentication with Firebase"
3. **[1:30]** Overview dashboard - "Wedding health score, real-time metrics"
4. **[2:00]** Event cards - "AI-powered risk assessment for each event"
5. **[2:30]** Transport alert - "Intelligent capacity planning"
6. **[3:00]** Vendor status - "Live coordination with all vendors"
7. **[3:30]** Crisis simulation - "Click to simulate vendor delay"
8. **[4:00]** Show updated risk scores - "AI recalculates in real-time"
9. **[4:30]** Logout, login as guest - "Personalized guest experience"
10. **[5:00]** Close - "This replaces WhatsApp chaos with AI orchestration"

## 🎯 Key Demo Points

Emphasize these during presentation:

✅ **AI is the differentiator** - Not just tracking, but intelligent orchestration
✅ **Solves real pain** - Indian weddings are complex, vendors delay, guests get lost
✅ **Multi-stakeholder** - Admin, vendors, guests all have customized views
✅ **Real-time coordination** - Status updates trigger AI recalculation
✅ **Crisis-ready** - Simulation shows system handles edge cases
✅ **Beautiful UX** - Premium design, not generic admin panel

## 📝 Notes

- App is fully functional with demo data
- All credentials are already configured
- Database schema is production-ready
- Mobile responsive out of the box
- Crisis simulation is repeatable
- AI engine can be upgraded to real LLM later

## 🆘 Need Help?

Check:
1. Browser console for errors (F12)
2. Supabase dashboard for data
3. Firebase console for auth status
4. README.md for detailed documentation

---

**You're ready to demo!** 🎉
