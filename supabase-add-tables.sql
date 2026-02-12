-- ============================================================
-- Vivaha — Add Users, Vendors & Transport tables
-- Run this AFTER the main schema (events, guests, weddings already exist)
-- ============================================================

-- ============================================================
-- USERS TABLE (for auth & role management)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'vendor', 'guest')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ============================================================
-- VENDORS TABLE (detailed, linked to events)
-- ============================================================
CREATE TABLE IF NOT EXISTS vendors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wedding_id UUID REFERENCES weddings(id) ON DELETE CASCADE,
    event_id UUID REFERENCES events(id) ON DELETE SET NULL,

    -- Vendor Info
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    contact_person TEXT,
    contact_phone TEXT,
    contact_email TEXT,

    -- Assignment
    event_name TEXT,                -- denormalized for easy display
    setup_time TEXT,                -- e.g. "2 hours before event"
    delivery_deadline TEXT,         -- e.g. "by 4:00 PM"

    -- Status
    status TEXT DEFAULT 'confirmed' CHECK (status IN (
        'confirmed', 'pending', 'delayed', 'setup_in_progress', 'completed', 'cancelled'
    )),
    eta_delay_minutes INTEGER DEFAULT 0,

    -- Payment
    amount_quoted DECIMAL(10,2),
    amount_paid DECIMAL(10,2) DEFAULT 0,
    payment_status TEXT DEFAULT 'advance_paid' CHECK (payment_status IN (
        'not_paid', 'advance_paid', 'partially_paid', 'fully_paid'
    )),

    -- Notes
    special_instructions TEXT,
    notes TEXT,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE vendors DISABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_vendors_wedding_id ON vendors(wedding_id);
CREATE INDEX IF NOT EXISTS idx_vendors_event_id ON vendors(event_id);
CREATE INDEX IF NOT EXISTS idx_vendors_status ON vendors(status);

-- ============================================================
-- TRANSPORT TABLE (for guest pickup/drop logistics)
-- ============================================================
CREATE TABLE IF NOT EXISTS transport (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wedding_id UUID REFERENCES weddings(id) ON DELETE CASCADE,

    vehicle_type TEXT NOT NULL,
    vehicle_number TEXT,
    capacity INTEGER NOT NULL,
    driver_name TEXT,
    driver_contact TEXT,

    -- Assignment
    purpose TEXT CHECK (purpose IN ('airport_pickup', 'station_pickup', 'hotel_shuttle', 'baraat', 'vip_transfer', 'general')),
    assigned_date DATE,
    assigned_time TIME,
    pickup_point TEXT,
    drop_point TEXT,
    assigned_guests TEXT[],         -- guest names for this trip

    -- Status
    status TEXT DEFAULT 'available' CHECK (status IN ('available', 'assigned', 'en_route', 'completed')),
    notes TEXT,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE transport DISABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_transport_wedding_id ON transport(wedding_id);

-- ============================================================
-- SEED: Users
-- ============================================================
INSERT INTO users (email, role) VALUES
('mesahackathon26@ssb.scaler.com', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Add vendor users
INSERT INTO users (email, role) VALUES
('contact@elegantdecor.com', 'vendor'),
('info@royalcaterers.com', 'vendor'),
('bookings@soundlightspro.com', 'vendor'),
('hello@memoriesphotography.com', 'vendor'),
('bookings@mehndiartists.com', 'vendor'),
('studio@bridalmakeup.com', 'vendor'),
('dj@beatsentertainment.com', 'vendor'),
('contact@priestservices.com', 'vendor'),
('orders@floralparadise.com', 'vendor'),
('info@videochronicles.com', 'vendor')
ON CONFLICT (email) DO NOTHING;

-- Add some guest users (for guest dashboard testing)
INSERT INTO users (email, role) VALUES
('suresh.sharma@email.com', 'guest'),
('vivek.sharma@email.com', 'guest'),
('megha.kapoor@email.com', 'guest'),
('vikram.r@email.com', 'guest'),
('sneha.r@email.com', 'guest')
ON CONFLICT (email) DO NOTHING;

-- ============================================================
-- SEED: Vendors (mapped to events)
-- We'll use the wedding_id directly, event_id set to NULL
-- since event IDs are auto-generated
-- ============================================================

-- ─── MEHNDI CEREMONY VENDORS ───
INSERT INTO vendors (wedding_id, name, category, contact_person, contact_phone, contact_email, event_name, setup_time, delivery_deadline, status, amount_quoted, amount_paid, payment_status, special_instructions, notes) VALUES
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Mehndi Artists Collective', 'Mehndi/Henna', 'Shabana Begum', '+91-98765-11001', 'bookings@mehndiartists.com', 'Mehndi Ceremony', '3 hours before', 'By 2:00 PM', 'confirmed', 85000, 40000, 'advance_paid', 'Need 6 artists. Bridal mehndi starts first. Provide seating for 30 guests getting mehndi.', 'Bridal mehndi takes 3-4 hours. Start early.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Elegant Decor Solutions', 'Decor - Mehndi', 'Ravi Malhotra', '+91-98765-11002', 'contact@elegantdecor.com', 'Mehndi Ceremony', '5 hours before', 'By 12:00 PM', 'confirmed', 150000, 75000, 'advance_paid', 'Rajasthani theme. Cushion seating, low tables, marigold strings, mirrors, colorful drapes. Photo corner with swing.', 'Lawn setup. Check weather backup plan.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Royal Caterers - Snacks', 'Catering - Mehndi', 'Chef Harinder Singh', '+91-98765-11003', 'info@royalcaterers.com', 'Mehndi Ceremony', '2 hours before', 'By 3:00 PM', 'confirmed', 120000, 60000, 'advance_paid', 'Chaat counter, golgappa station, paan counter, cold drinks, lassi. Jain options needed for 5 guests.', 'Light snacks + drinks. No full meal.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Dhol Beats Band', 'Music - Mehndi', 'Gurpreet Singh', '+91-98765-11004', NULL, 'Mehndi Ceremony', '30 min before', 'By 3:30 PM', 'confirmed', 25000, 25000, 'fully_paid', 'Dhol + nagada for 3 hours. Punjabi folk songs.', 'Full payment done.'),

-- ─── SANGEET NIGHT VENDORS ───
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'DJ Beats Entertainment', 'DJ & Music', 'DJ Aman', '+91-98765-12001', 'dj@beatsentertainment.com', 'Sangeet Night', '4 hours before', 'By 3:00 PM', 'confirmed', 75000, 35000, 'advance_paid', 'Full sound system for ballroom. LED dance floor. Wireless mics x4 for performances. Fog machine.', 'Test sound by 5 PM. Coordinate with choreographer.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Stage Craft Productions', 'Stage & Lighting', 'Manoj Kumar', '+91-98765-12002', NULL, 'Sangeet Night', '6 hours before', 'By 1:00 PM', 'confirmed', 200000, 100000, 'advance_paid', 'Main stage 20x15 ft. LED backdrop. Moving head lights x8. Follow spot x2. Wings for performers.', 'Need power supply check beforehand.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Elegant Decor Solutions', 'Decor - Sangeet', 'Ravi Malhotra', '+91-98765-11002', 'contact@elegantdecor.com', 'Sangeet Night', '6 hours before', 'By 1:00 PM', 'confirmed', 180000, 90000, 'advance_paid', 'Bollywood theme. Neon signs, photo booth props, sequin curtains, balloon arch entrance.', 'Coordinate with Stage Craft for backdrop.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Royal Caterers - Dinner', 'Catering - Sangeet', 'Chef Harinder Singh', '+91-98765-11003', 'info@royalcaterers.com', 'Sangeet Night', '3 hours before', 'By 4:00 PM', 'confirmed', 350000, 175000, 'advance_paid', 'Full dinner buffet. 100 pax. Live pasta counter, tandoor, dessert station. Vegan options for 3 guests. Jain for 5.', 'Dinner service 8:30-10:30 PM.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Memories Photography', 'Photography - Sangeet', 'Arun Kashyap', '+91-98765-12003', 'hello@memoriesphotography.com', 'Sangeet Night', '1 hour before', 'By 5:30 PM', 'confirmed', 60000, 30000, 'advance_paid', '2 photographers. Cover all performances. Candid + group shots. Drone not needed indoor.', 'Share performance schedule in advance.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Video Chronicles', 'Videography - Sangeet', 'Nitin Sharma', '+91-98765-12004', 'info@videochronicles.com', 'Sangeet Night', '1 hour before', 'By 5:30 PM', 'confirmed', 50000, 25000, 'advance_paid', '2 cameras. Cinematic coverage. Record all performances. Mini highlight reel same night.', 'Coordinate with photographer for angles.'),

-- ─── HALDI CEREMONY VENDORS ───
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Elegant Decor Solutions', 'Decor - Haldi', 'Ravi Malhotra', '+91-98765-11002', 'contact@elegantdecor.com', 'Haldi Ceremony', '3 hours before', 'By 9:00 AM', 'confirmed', 80000, 40000, 'advance_paid', 'Yellow & white theme. Marigold flowers, turmeric bowls, banana leaves, traditional brass items.', 'Poolside setup. Waterproof covers for equipment.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Royal Caterers - Breakfast', 'Catering - Haldi', 'Chef Harinder Singh', '+91-98765-11003', 'info@royalcaterers.com', 'Haldi Ceremony', '2 hours before', 'By 10:00 AM', 'confirmed', 60000, 30000, 'advance_paid', 'Breakfast + brunch items. Poha, paratha, fruits, juice, chai. 50 pax.', 'Light & fresh. Keep it simple.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Memories Photography', 'Photography - Haldi', 'Arun Kashyap', '+91-98765-12003', 'hello@memoriesphotography.com', 'Haldi Ceremony', '30 min before', 'By 11:30 AM', 'confirmed', 30000, 15000, 'advance_paid', '1 photographer. Candid shots of haldi application. Family moments.', 'Messy event - protect gear from turmeric!'),

-- ─── WEDDING CEREMONY VENDORS ───
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Traditional Priest Services', 'Pandit/Priest', 'Pandit Rameshwar', '+91-98765-13001', 'contact@priestservices.com', 'Wedding Ceremony', '2 hours before', 'By 8:00 AM', 'confirmed', 51000, 51000, 'fully_paid', 'Full Punjabi wedding rituals. Pheras, Kanyadaan, Sindoor. Samagri provided. Duration: 3-4 hours.', 'Confirm mandap direction (East-facing). Sacred fire setup.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Floral Paradise', 'Mandap & Flowers', 'Reena Gupta', '+91-98765-13002', 'orders@floralparadise.com', 'Wedding Ceremony', '8 hours before', 'By 2:00 AM (night before)', 'delayed', 250000, 125000, 'advance_paid', 'Grand mandap with fresh flowers. Rose petals for pheras. Jaimala garlands x2. Sehra. Car decoration. Gate entrance flowers.', 'DELAYED: Flower shipment from Bangalore delayed by 3 hours.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Elegant Decor Solutions', 'Decor - Wedding', 'Ravi Malhotra', '+91-98765-11002', 'contact@elegantdecor.com', 'Wedding Ceremony', '10 hours before', 'By 12:00 AM (night before)', 'confirmed', 400000, 200000, 'advance_paid', 'Heritage garden full setup. Royal theme with maroon & gold. Entry gate, pathway lights, seating for 200, stage backdrop.', 'Biggest setup. Night-before installation required.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Royal Caterers - Wedding Lunch', 'Catering - Wedding', 'Chef Harinder Singh', '+91-98765-11003', 'info@royalcaterers.com', 'Wedding Ceremony', '4 hours before', 'By 6:00 AM', 'confirmed', 500000, 250000, 'advance_paid', 'Grand lunch buffet 150 pax. 12 dishes + 4 desserts. Live counters: chaat, dosa, tandoor. Jain counter separate. Vegan options. Kids menu.', 'Lunch service: 12:30-2:30 PM after pheras.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Bridal Makeup Studio', 'Makeup & Hair', 'Pooja Verma', '+91-98765-13003', 'studio@bridalmakeup.com', 'Wedding Ceremony', '5 hours before (at hotel)', 'By 5:00 AM start', 'confirmed', 75000, 75000, 'fully_paid', 'Bridal makeup + hair. Traditional look with modern touch. Include touch-up kit. Also bride mother & sister touch-up.', 'Start at 5 AM in bridal suite. Full payment done.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Memories Photography', 'Photography - Wedding', 'Arun Kashyap', '+91-98765-12003', 'hello@memoriesphotography.com', 'Wedding Ceremony', '1 hour before', 'By 9:00 AM', 'confirmed', 100000, 50000, 'advance_paid', '3 photographers + 1 drone operator. Cover getting ready, baraat, pheras, bidaai. Traditional + candid.', 'Most important event. Cover everything.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Video Chronicles', 'Videography - Wedding', 'Nitin Sharma', '+91-98765-12004', 'info@videochronicles.com', 'Wedding Ceremony', '1 hour before', 'By 9:00 AM', 'confirmed', 80000, 40000, 'advance_paid', '3 cameras + 1 drone. Cinematic wedding film. Cover full ceremony. Same-day edit teaser.', 'Coordinate with photographer.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Baraat Band & Horse', 'Baraat', 'Raju Band Master', '+91-98765-13004', NULL, 'Wedding Ceremony', '2 hours before', 'By 8:00 AM', 'confirmed', 45000, 45000, 'fully_paid', 'Band baja 20 members. White decorated horse (ghodi). LED lights cart. Fireworks (check venue permission).', 'Full payment done. Baraat route: Hotel gate to mandap.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Sound & Lights Pro', 'Audio/Visual - Wedding', 'Amit Saxena', '+91-98765-13005', 'bookings@soundlightspro.com', 'Wedding Ceremony', '6 hours before', 'By 4:00 AM', 'confirmed', 90000, 45000, 'advance_paid', 'PA system for garden. Wireless mics x4. Ambient music during ceremony. Giant LED screen for live relay.', 'Test all equipment by 8 AM.'),

-- ─── RECEPTION VENDORS ───
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'DJ Beats Entertainment', 'DJ & Music - Reception', 'DJ Aman', '+91-98765-12001', 'dj@beatsentertainment.com', 'Reception', '3 hours before', 'By 3:00 PM', 'confirmed', 60000, 30000, 'advance_paid', 'Full sound for ballroom. Couple entry music. First dance track. Background music during dinner.', 'Different vibe from Sangeet. Elegant.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Elegant Decor Solutions', 'Decor - Reception', 'Ravi Malhotra', '+91-98765-11002', 'contact@elegantdecor.com', 'Reception', '6 hours before', 'By 12:00 PM', 'confirmed', 300000, 150000, 'advance_paid', 'Grand ballroom. Couple stage with floral backdrop. Table centerpieces x20. Entry tunnel with lights. Ceiling drapes.', 'Most premium look. Red carpet entry.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Royal Caterers - Dinner', 'Catering - Reception', 'Chef Harinder Singh', '+91-98765-11003', 'info@royalcaterers.com', 'Reception', '4 hours before', 'By 2:00 PM', 'confirmed', 600000, 300000, 'advance_paid', 'Grand dinner 200 pax. 15 dishes + 6 desserts. Live counters x5. Welcome drinks + mocktails. Ice cream bar. Paan counter. Jain & Vegan stations.', 'Biggest catering setup. Dinner 8-11 PM.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Memories Photography', 'Photography - Reception', 'Arun Kashyap', '+91-98765-12003', 'hello@memoriesphotography.com', 'Reception', '30 min before', 'By 5:30 PM', 'confirmed', 60000, 30000, 'advance_paid', '2 photographers. Couple entry, stage shots, table rounds, candid.', 'Photo booth also running separately.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Video Chronicles', 'Videography - Reception', 'Nitin Sharma', '+91-98765-12004', 'info@videochronicles.com', 'Reception', '30 min before', 'By 5:30 PM', 'confirmed', 50000, 25000, 'advance_paid', '2 cameras. Cover entry, speeches, cake cutting.', 'Final event. Get closing shots.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Sweet Delights Bakery', 'Wedding Cake', 'Nisha Bakshi', '+91-98765-14001', NULL, 'Reception', '2 hours before', 'By 4:00 PM', 'confirmed', 35000, 35000, 'fully_paid', '5-tier wedding cake. Maroon & gold theme. Eggless. Cake topper with couple initials P&R.', 'Deliver with care. Temperature controlled.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Valet Kings', 'Valet Parking', 'Sunil Yadav', '+91-98765-14002', NULL, 'Reception', '1 hour before', 'By 5:00 PM', 'pending', 30000, 0, 'not_paid', '10 valet staff. Handle 80+ cars. VIP cars in front row. Numbered tokens.', 'CONTRACT NOT SIGNED YET. Follow up!')

ON CONFLICT DO NOTHING;

-- ============================================================
-- SEED: Transport
-- ============================================================
INSERT INTO transport (wedding_id, vehicle_type, vehicle_number, capacity, driver_name, driver_contact, purpose, assigned_date, assigned_time, pickup_point, drop_point, assigned_guests, status, notes) VALUES

-- Airport pickups - Day 1
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Luxury Sedan', 'DL-01-AB-1234', 3, 'Rajendra Singh', '+91-98765-43210', 'airport_pickup', CURRENT_DATE::DATE, '10:30', 'IGI Airport Terminal 1', 'Hotel Taj Palace', ARRAY['Mahesh Verma', 'Sunita Verma'], 'assigned', 'Groom parents. VIP treatment. Hold name placard.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'SUV', 'DL-01-CD-5678', 6, 'Suresh Kumar', '+91-98765-43211', 'airport_pickup', (CURRENT_DATE + 1)::DATE, '09:30', 'IGI Airport Terminal 1', 'Hotel Taj Palace', ARRAY['Sneha Reddy'], 'assigned', 'Bride best friend. VIP.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Luxury Sedan', 'DL-01-EF-9012', 3, 'Anil Sharma', '+91-98765-43212', 'airport_pickup', (CURRENT_DATE + 1)::DATE, '21:00', 'IGI Airport Terminal 3', 'Hotel Taj Palace', ARRAY['Arun Verma', 'Prerna Verma'], 'assigned', 'USA family. International terminal. Late night.'),

-- Station pickups
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Mini Van', 'DL-01-GH-3456', 10, 'Prakash Verma', '+91-98765-43213', 'station_pickup', (CURRENT_DATE + 2)::DATE, '06:15', 'New Delhi Railway Station', 'Hotel Taj Palace', ARRAY['Ramesh Kapoor', 'Kamla Kapoor'], 'assigned', 'Elderly couple. Wheelchair for Ramesh. Handle with care.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Mini Van', 'DL-01-IJ-7890', 10, 'Ravi Kumar', '+91-98765-43214', 'station_pickup', (CURRENT_DATE + 2)::DATE, '07:00', 'New Delhi Railway Station', 'Hotel Taj Palace', ARRAY['Geeta Verma'], 'assigned', 'Elderly. Needs walker support.'),

-- Hotel shuttles
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Luxury Bus', 'DL-01-KL-1111', 45, 'Mukesh Yadav', '+91-98765-43215', 'hotel_shuttle', (CURRENT_DATE + 3)::DATE, '09:00', 'Hotel Taj Palace', 'Heritage Garden, Hotel Taj Palace', NULL, 'available', 'Wedding day shuttle. Hotel to garden venue. Multiple trips.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Luxury Bus', 'DL-01-MN-2222', 45, 'Ramesh Pal', '+91-98765-43216', 'hotel_shuttle', (CURRENT_DATE + 3)::DATE, '09:00', 'Hotel Imperial', 'Heritage Garden, Hotel Taj Palace', NULL, 'available', 'Shuttle from Imperial hotel. For guests staying there.'),

-- Baraat
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Decorated Open Jeep', 'DL-01-OP-3333', 4, 'Special', '+91-98765-43217', 'baraat', (CURRENT_DATE + 3)::DATE, '09:30', 'Hotel Taj Palace Gate', 'Heritage Garden Mandap', ARRAY['Rahul Verma (Groom)', 'Rohit Verma', 'Vikram Rathore'], 'assigned', 'Groom vehicle. Decorated. Leads baraat procession.'),

-- VIP transfers
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Mercedes S-Class', 'DL-01-QR-4444', 3, 'Premium Driver', '+91-98765-43218', 'vip_transfer', (CURRENT_DATE + 2)::DATE, '04:00', 'IGI Airport Terminal 3', 'Hotel Taj Palace', ARRAY['Anu Saxena', 'Manoj Saxena'], 'assigned', 'Singapore family. 4 AM arrival. Premium car.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Mercedes S-Class', 'DL-01-ST-5555', 3, 'Premium Driver 2', '+91-98765-43219', 'vip_transfer', (CURRENT_DATE + 1)::DATE, '06:00', 'IGI Airport Terminal 3', 'Hotel Taj Palace', ARRAY['Raj Malhotra', 'Tina Malhotra'], 'assigned', 'Australia family. Early morning. Premium.')

ON CONFLICT DO NOTHING;

-- ============================================================
-- VERIFICATION
-- ============================================================
SELECT 'Users' as table_name, COUNT(*) as count FROM users
UNION ALL SELECT 'Vendors', COUNT(*) FROM vendors
UNION ALL SELECT 'Transport', COUNT(*) FROM transport
UNION ALL SELECT 'Guests', COUNT(*) FROM guests
UNION ALL SELECT 'Events', COUNT(*) FROM events
UNION ALL SELECT 'Weddings', COUNT(*) FROM weddings;
