-- Vivaha AI Wedding OS - Fresh Schema
-- Run this in Supabase SQL Editor (replaces everything)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- DROP OLD TABLES (clean slate except weddings & events)
-- ============================================================
DROP TABLE IF EXISTS transport CASCADE;
DROP TABLE IF EXISTS vendors CASCADE;
DROP TABLE IF EXISTS guests CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS events CASCADE;
DROP TABLE IF EXISTS weddings CASCADE;

-- ============================================================
-- WEDDINGS TABLE
-- ============================================================
CREATE TABLE weddings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bride_name TEXT NOT NULL,
    groom_name TEXT NOT NULL,
    culture TEXT,
    theme_type TEXT,
    wedding_date DATE,
    venue_city TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE weddings DISABLE ROW LEVEL SECURITY;

-- ============================================================
-- EVENTS TABLE
-- ============================================================
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wedding_id UUID REFERENCES weddings(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    datetime TIMESTAMP WITH TIME ZONE NOT NULL,
    venue TEXT,
    risk_score INTEGER CHECK (risk_score >= 0 AND risk_score <= 100),
    ai_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE events DISABLE ROW LEVEL SECURITY;
CREATE INDEX idx_events_wedding_id ON events(wedding_id);

-- ============================================================
-- GUESTS TABLE (comprehensive guest management)
-- ============================================================
CREATE TABLE guests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wedding_id UUID REFERENCES weddings(id) ON DELETE CASCADE,

    -- Basic Info
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    age_group TEXT DEFAULT 'adult' CHECK (age_group IN ('child', 'adult', 'senior')),

    -- Tags
    relationship TEXT CHECK (relationship IN ('close_friend', 'family', 'relative', 'colleague', 'neighbor')),
    location_tag TEXT CHECK (location_tag IN ('city', 'country', 'international')),
    side TEXT CHECK (side IN ('bride', 'groom', 'mutual')),

    -- RSVP
    rsvp_status TEXT DEFAULT 'pending' CHECK (rsvp_status IN ('pending', 'accepted', 'declined', 'maybe')),
    plus_ones INTEGER DEFAULT 0,
    events_attending TEXT[],

    -- Accommodation
    accommodation_status TEXT DEFAULT 'unknown' CHECK (accommodation_status IN (
        'unknown', 'self_arranged', 'need_hotel', 'hotel_booked', 'staying_with_family'
    )),
    hotel_name TEXT,
    room_number TEXT,
    checkin_date DATE,
    checkout_date DATE,

    -- Travel
    needs_travel BOOLEAN DEFAULT false,
    travel_mode TEXT CHECK (travel_mode IN ('flight', 'train', 'car', 'bus', 'not_needed')),
    travel_booked BOOLEAN DEFAULT false,
    travel_details TEXT,
    origin_city TEXT,

    -- Arrival
    arrival_date DATE,
    arrival_time TIME,
    arrival_location TEXT,
    departure_date DATE,

    -- Pickup & Drop
    needs_pickup BOOLEAN DEFAULT false,
    pickup_arranged BOOLEAN DEFAULT false,
    pickup_location TEXT,
    needs_drop BOOLEAN DEFAULT false,
    drop_arranged BOOLEAN DEFAULT false,

    -- Preferences
    dietary_preference TEXT DEFAULT 'veg' CHECK (dietary_preference IN (
        'veg', 'non_veg', 'vegan', 'jain', 'no_preference'
    )),
    special_needs TEXT,

    -- Tracking
    gift_received BOOLEAN DEFAULT false,
    notes TEXT,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE guests DISABLE ROW LEVEL SECURITY;
CREATE INDEX idx_guests_wedding_id ON guests(wedding_id);
CREATE INDEX idx_guests_rsvp ON guests(rsvp_status);
CREATE INDEX idx_guests_location ON guests(location_tag);
CREATE INDEX idx_guests_relationship ON guests(relationship);

-- ============================================================
-- SEED: Wedding
-- ============================================================
INSERT INTO weddings (id, bride_name, groom_name, culture, theme_type, wedding_date, venue_city)
VALUES (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'Priya Sharma', 'Rahul Verma', 'Punjabi', 'Royal Maroon',
    (CURRENT_DATE + INTERVAL '3 days')::DATE, 'Delhi'
) ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- SEED: Events
-- ============================================================
INSERT INTO events (wedding_id, name, datetime, venue, risk_score, ai_notes) VALUES
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Mehndi Ceremony', NOW() + INTERVAL '1 day', 'Grand Lawn, Hotel Taj Palace', 25, 'Low risk. All vendors confirmed. 85% guest confirmations received.'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Sangeet Night', NOW() + INTERVAL '2 days', 'Ballroom, Hotel Taj Palace', 42, 'Moderate risk: DJ setup pending. 12 international guests yet to arrive.'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Haldi Ceremony', NOW() + INTERVAL '2 days 4 hours', 'Poolside, Hotel Taj Palace', 15, 'Low risk. Intimate family event. All arrangements confirmed.'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Wedding Ceremony', NOW() + INTERVAL '3 days', 'Heritage Garden, Hotel Taj Palace', 45, 'Moderate risk: Weather 30% rain. Backup indoor venue confirmed.'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Reception', NOW() + INTERVAL '3 days 6 hours', 'Grand Ballroom, Hotel Taj Palace', 35, 'Low-moderate risk: Catering confirmed. Sound system setup in progress.')
ON CONFLICT DO NOTHING;

-- ============================================================
-- SEED: 100 GUESTS
-- Family(30) | Close Friends(25) | Relatives(25) | Colleagues(15) | Neighbors(5)
-- City(40) | Country(35) | International(25)
-- Accepted(58) | Pending(18) | Declined(9) | Maybe(15)
-- ============================================================

INSERT INTO guests (
    wedding_id, name, phone, email, age_group,
    relationship, location_tag, side,
    rsvp_status, plus_ones, events_attending,
    accommodation_status, hotel_name, room_number, checkin_date, checkout_date,
    needs_travel, travel_mode, travel_booked, travel_details, origin_city,
    arrival_date, arrival_time, arrival_location, departure_date,
    needs_pickup, pickup_arranged, pickup_location, needs_drop, drop_arranged,
    dietary_preference, special_needs, gift_received, notes
) VALUES

-- ═══════════════════════════════════════
-- FAMILY — BRIDE SIDE (15)
-- ═══════════════════════════════════════

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Suresh Sharma', '+91-98100-10001', 'suresh.sharma@email.com', 'senior',
 'family', 'city', 'bride', 'accepted', 1,
 ARRAY['Mehndi Ceremony','Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'staying_with_family', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', 'Father of the bride. Ground-floor seating.', false, 'Key decision maker'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Meena Sharma', '+91-98100-10002', 'meena.sharma@email.com', 'senior',
 'family', 'city', 'bride', 'accepted', 0,
 ARRAY['Mehndi Ceremony','Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'staying_with_family', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', 'Mother of bride. Diabetic - sugar-free options.', false, 'Coordinating caterers'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Ankit Sharma', '+91-98100-10003', 'ankit.sharma@email.com', 'adult',
 'family', 'city', 'bride', 'accepted', 1,
 ARRAY['Mehndi Ceremony','Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'staying_with_family', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'Brother of bride. MC for Sangeet.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Deepa Sharma', '+91-98100-10004', 'deepa.sharma@email.com', 'adult',
 'family', 'country', 'bride', 'accepted', 2,
 ARRAY['Sangeet Night','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '301', (CURRENT_DATE + 1)::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'flight', true, 'AI-302 Jaipur-Delhi', 'Jaipur',
 (CURRENT_DATE + 1)::DATE, '14:30', 'IGI Airport T1', (CURRENT_DATE + 5)::DATE,
 true, true, 'IGI Airport Terminal 1', true, false,
 'veg', NULL, false, 'Bua. Bringing 2 kids.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Ramesh Kapoor', '+91-98100-10005', 'ramesh.kapoor@email.com', 'senior',
 'family', 'country', 'bride', 'accepted', 1,
 ARRAY['Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '302', (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'train', true, 'Shatabdi 12002 Lucknow-Delhi', 'Lucknow',
 (CURRENT_DATE + 2)::DATE, '06:15', 'New Delhi Railway Station', (CURRENT_DATE + 5)::DATE,
 true, true, 'New Delhi Railway Station', true, false,
 'veg', 'Wheelchair required. Heart patient.', false, 'Nana. VIP care.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Kamla Kapoor', '+91-98100-10006', 'kamla.kapoor@email.com', 'senior',
 'family', 'country', 'bride', 'accepted', 0,
 ARRAY['Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '302', (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'train', true, 'Shatabdi 12002 Lucknow-Delhi', 'Lucknow',
 (CURRENT_DATE + 2)::DATE, '06:15', 'New Delhi Railway Station', (CURRENT_DATE + 5)::DATE,
 true, true, 'New Delhi Railway Station', true, false,
 'jain', 'Elderly - needs walking assistance.', false, 'Nani. Travels with Ramesh.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Vivek Sharma', '+91-98100-10007', 'vivek.sharma@email.com', 'adult',
 'family', 'international', 'bride', 'accepted', 1,
 ARRAY['Mehndi Ceremony','Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '501', CURRENT_DATE::DATE, (CURRENT_DATE + 6)::DATE,
 true, 'flight', true, 'EK-510 Dubai-Delhi', 'Dubai',
 CURRENT_DATE::DATE, '22:45', 'IGI Airport T3', (CURRENT_DATE + 6)::DATE,
 true, true, 'IGI Airport Terminal 3', true, false,
 'non_veg', NULL, true, 'Elder brother in Dubai. Bringing wife.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Nisha Sharma', '+91-98100-10008', 'nisha.s.dubai@email.com', 'adult',
 'family', 'international', 'bride', 'accepted', 0,
 ARRAY['Mehndi Ceremony','Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '501', CURRENT_DATE::DATE, (CURRENT_DATE + 6)::DATE,
 true, 'flight', true, 'EK-510 Dubai-Delhi', 'Dubai',
 CURRENT_DATE::DATE, '22:45', 'IGI Airport T3', (CURRENT_DATE + 6)::DATE,
 true, true, 'IGI Airport Terminal 3', true, false,
 'veg', NULL, true, 'Vivek wife (Bhabhi). Mehndi dance lead.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Kavita Malhotra', '+91-98100-10009', 'kavita.m@email.com', 'adult',
 'family', 'city', 'bride', 'accepted', 1,
 ARRAY['Mehndi Ceremony','Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'staying_with_family', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Maasi. Lives South Delhi.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Rajat Sharma', '+91-98100-10010', 'rajat.sharma@email.com', 'adult',
 'family', 'country', 'bride', 'accepted', 1,
 ARRAY['Sangeet Night','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Imperial', '205', (CURRENT_DATE + 1)::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'flight', true, '6E-185 Mumbai-Delhi', 'Mumbai',
 (CURRENT_DATE + 1)::DATE, '11:00', 'IGI Airport T2', (CURRENT_DATE + 5)::DATE,
 true, false, 'IGI Airport Terminal 2', true, false,
 'non_veg', NULL, false, 'Cousin. Photographer hobby.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Sonal Sharma', '+91-98100-10011', 'sonal.s@email.com', 'adult',
 'family', 'international', 'bride', 'accepted', 0,
 ARRAY['Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '503', (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'flight', true, 'BA-143 London-Delhi', 'London',
 (CURRENT_DATE + 2)::DATE, '05:30', 'IGI Airport T3', (CURRENT_DATE + 5)::DATE,
 true, true, 'IGI Airport Terminal 3', true, true,
 'veg', 'Jet lag - late checkout needed.', true, 'Cousin in UK.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Poonam Devi', '+91-98100-10012', NULL, 'senior',
 'family', 'country', 'bride', 'accepted', 0,
 ARRAY['Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '205', (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 4)::DATE,
 true, 'train', false, NULL, 'Amritsar',
 (CURRENT_DATE + 2)::DATE, '08:00', 'New Delhi Railway Station', (CURRENT_DATE + 4)::DATE,
 true, false, 'New Delhi Railway Station', true, false,
 'veg', 'No phone. Contact via Kavita.', false, 'Dadi. TRAIN NOT BOOKED YET!'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Arjun Sharma', '+91-98100-10013', NULL, 'child',
 'family', 'city', 'bride', 'accepted', 0,
 ARRAY['Mehndi Ceremony','Sangeet Night','Wedding Ceremony','Reception'],
 'staying_with_family', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', 'Child (10). Needs kids menu.', false, 'Nephew - Ankit son.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Ritu Sharma', '+91-98100-10014', 'ritu.sharma@email.com', 'adult',
 'family', 'country', 'bride', 'maybe', 1,
 ARRAY['Wedding Ceremony','Reception'],
 'unknown', NULL, NULL, NULL, NULL,
 true, 'flight', false, NULL, 'Bangalore',
 NULL, NULL, NULL, NULL,
 true, false, NULL, true, false,
 'veg', NULL, false, 'Cousin. Pregnant - may not travel.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Harpreet Kaur', '+91-98100-10015', 'harpreet.k@email.com', 'adult',
 'family', 'city', 'bride', 'accepted', 2,
 ARRAY['Mehndi Ceremony','Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Gurgaon',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'Chachi. Driving from Gurgaon.'),

-- ═══════════════════════════════════════
-- FAMILY — GROOM SIDE (15)
-- ═══════════════════════════════════════

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Mahesh Verma', '+91-98100-20001', 'mahesh.verma@email.com', 'senior',
 'family', 'country', 'groom', 'accepted', 1,
 ARRAY['Mehndi Ceremony','Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '601', CURRENT_DATE::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'flight', true, 'AI-809 Chandigarh-Delhi', 'Chandigarh',
 CURRENT_DATE::DATE, '10:30', 'IGI Airport T1', (CURRENT_DATE + 5)::DATE,
 true, true, 'IGI Airport Terminal 1', true, false,
 'veg', 'Father of groom. High BP.', false, 'Head of Baraat.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Sunita Verma', '+91-98100-20002', 'sunita.verma@email.com', 'senior',
 'family', 'country', 'groom', 'accepted', 0,
 ARRAY['Mehndi Ceremony','Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '601', CURRENT_DATE::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'flight', true, 'AI-809 Chandigarh-Delhi', 'Chandigarh',
 CURRENT_DATE::DATE, '10:30', 'IGI Airport T1', (CURRENT_DATE + 5)::DATE,
 true, true, 'IGI Airport Terminal 1', true, false,
 'veg', 'Mother of groom. Lactose intolerant.', false, 'Coordinating rituals.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Rohit Verma', '+91-98100-20003', 'rohit.verma@email.com', 'adult',
 'family', 'country', 'groom', 'accepted', 1,
 ARRAY['Mehndi Ceremony','Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '602', CURRENT_DATE::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'car', true, 'Driving from Chandigarh', 'Chandigarh',
 CURRENT_DATE::DATE, '15:00', NULL, (CURRENT_DATE + 5)::DATE,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'Younger brother. Best man.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Geeta Verma', '+91-98100-20004', 'geeta.v@email.com', 'senior',
 'family', 'country', 'groom', 'accepted', 0,
 ARRAY['Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '603', (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 4)::DATE,
 true, 'train', true, 'Shatabdi 12012 Amritsar-Delhi', 'Amritsar',
 (CURRENT_DATE + 2)::DATE, '07:00', 'New Delhi Railway Station', (CURRENT_DATE + 4)::DATE,
 true, true, 'New Delhi Railway Station', true, false,
 'veg', 'Needs walker. No stairs.', false, 'Dadi. Priority care.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Arun Verma', '+91-98100-20005', 'arun.verma.us@email.com', 'adult',
 'family', 'international', 'groom', 'accepted', 1,
 ARRAY['Sangeet Night','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '701', (CURRENT_DATE + 1)::DATE, (CURRENT_DATE + 6)::DATE,
 true, 'flight', true, 'UA-48 San Francisco-Delhi', 'San Francisco',
 (CURRENT_DATE + 1)::DATE, '21:00', 'IGI Airport T3', (CURRENT_DATE + 6)::DATE,
 true, true, 'IGI Airport Terminal 3', true, true,
 'non_veg', 'Jet lag. Late riser.', true, 'Chacha in USA.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Prerna Verma', '+91-98100-20006', 'prerna.v.us@email.com', 'adult',
 'family', 'international', 'groom', 'accepted', 0,
 ARRAY['Sangeet Night','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '701', (CURRENT_DATE + 1)::DATE, (CURRENT_DATE + 6)::DATE,
 true, 'flight', true, 'UA-48 San Francisco-Delhi', 'San Francisco',
 (CURRENT_DATE + 1)::DATE, '21:00', 'IGI Airport T3', (CURRENT_DATE + 6)::DATE,
 true, true, 'IGI Airport Terminal 3', true, true,
 'vegan', 'Strictly vegan - separate menu.', true, 'Arun wife.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Karan Verma', '+91-98100-20007', 'karan.v@email.com', 'adult',
 'family', 'country', 'groom', 'accepted', 0,
 ARRAY['Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Imperial', '310', (CURRENT_DATE + 1)::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'flight', true, 'SG-155 Pune-Delhi', 'Pune',
 (CURRENT_DATE + 1)::DATE, '16:45', 'IGI Airport T1', (CURRENT_DATE + 5)::DATE,
 true, false, 'IGI Airport Terminal 1', true, false,
 'non_veg', NULL, false, 'Cousin. Baraat music.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Savita Verma', '+91-98100-20008', NULL, 'senior',
 'family', 'country', 'groom', 'accepted', 1,
 ARRAY['Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '304', (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 4)::DATE,
 true, 'train', true, 'Rajdhani 12952 Mumbai-Delhi', 'Mumbai',
 (CURRENT_DATE + 2)::DATE, '08:35', 'New Delhi Railway Station', (CURRENT_DATE + 4)::DATE,
 true, true, 'New Delhi Railway Station', true, true,
 'jain', 'Jain food. No onion/garlic.', false, 'Bua. No email - contact via Mahesh.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Pankaj Verma', '+91-98100-20009', 'pankaj.v@email.com', 'adult',
 'family', 'city', 'groom', 'accepted', 2,
 ARRAY['Mehndi Ceremony','Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Noida',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'Mama. Driving from Noida.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Neeta Verma', '+91-98100-20010', 'neeta.v@email.com', 'adult',
 'family', 'city', 'groom', 'accepted', 0,
 ARRAY['Mehndi Ceremony','Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Noida',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Pankaj wife. Mami.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Isha Verma', '+91-98100-20011', 'isha.v.canada@email.com', 'adult',
 'family', 'international', 'groom', 'maybe', 0,
 ARRAY['Wedding Ceremony','Reception'],
 'unknown', NULL, NULL, NULL, NULL,
 true, 'flight', false, NULL, 'Toronto',
 NULL, NULL, 'IGI Airport T3', NULL,
 true, false, NULL, true, false,
 'veg', NULL, false, 'Sister. VISA PENDING.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Dev Verma', '+91-98100-20012', NULL, 'child',
 'family', 'country', 'groom', 'accepted', 0,
 ARRAY['Sangeet Night','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '602', CURRENT_DATE::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'car', true, 'Driving with Rohit', 'Chandigarh',
 CURRENT_DATE::DATE, '15:00', NULL, (CURRENT_DATE + 5)::DATE,
 false, false, NULL, false, false,
 'veg', 'Child (8). PEANUT ALLERGY!', false, 'Rohit son. Ring bearer.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Manju Verma', '+91-98100-20013', 'manju.v@email.com', 'adult',
 'family', 'country', 'groom', 'declined', 0, NULL,
 'unknown', NULL, NULL, NULL, NULL,
 false, NULL, false, NULL, 'Kolkata',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Distant aunt. Health issues. Sending gift.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Vinod Verma', '+91-98100-20014', 'vinod.v@email.com', 'adult',
 'family', 'country', 'groom', 'pending', 1, NULL,
 'unknown', NULL, NULL, NULL, NULL,
 true, 'flight', false, NULL, 'Hyderabad',
 NULL, NULL, NULL, NULL,
 true, false, NULL, true, false,
 'non_veg', NULL, false, 'Fufa. FOLLOW UP NEEDED.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Rekha Verma', '+91-98100-20015', 'rekha.v@email.com', 'adult',
 'family', 'country', 'groom', 'pending', 0, NULL,
 'unknown', NULL, NULL, NULL, NULL,
 true, 'flight', false, NULL, 'Hyderabad',
 NULL, NULL, NULL, NULL,
 true, false, NULL, true, false,
 'veg', NULL, false, 'Vinod wife. Waiting on his confirmation.'),

-- ═══════════════════════════════════════
-- RELATIVES — BRIDE SIDE (12)
-- ═══════════════════════════════════════

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Prakash Gupta', '+91-98100-30001', 'prakash.g@email.com', 'adult',
 'relative', 'city', 'bride', 'accepted', 1,
 ARRAY['Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Family friend turned relative.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Usha Gupta', '+91-98100-30002', 'usha.g@email.com', 'adult',
 'relative', 'city', 'bride', 'accepted', 0,
 ARRAY['Mehndi Ceremony','Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Prakash wife.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Dinesh Aggarwal', '+91-98100-30003', 'dinesh.a@email.com', 'senior',
 'relative', 'country', 'bride', 'accepted', 1,
 ARRAY['Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Imperial', '401', (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 4)::DATE,
 true, 'flight', true, 'UK-933 Patna-Delhi', 'Patna',
 (CURRENT_DATE + 2)::DATE, '12:00', 'IGI Airport T1', (CURRENT_DATE + 4)::DATE,
 true, false, 'IGI Airport Terminal 1', true, false,
 'veg', 'Elderly. Sattvic food only.', false, 'Uncle from Bihar.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Seema Jain', '+91-98100-30004', 'seema.j@email.com', 'adult',
 'relative', 'city', 'bride', 'accepted', 2,
 ARRAY['Sangeet Night','Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'jain', NULL, false, 'Maasi side relative.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Mohan Tiwari', '+91-98100-30005', 'mohan.t@email.com', 'adult',
 'relative', 'country', 'bride', 'maybe', 1,
 ARRAY['Wedding Ceremony'],
 'unknown', NULL, NULL, NULL, NULL,
 true, 'train', false, NULL, 'Varanasi',
 NULL, NULL, NULL, NULL,
 true, false, NULL, false, false,
 'veg', NULL, false, 'Not sure about dates.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Padma Rao', '+91-98100-30006', 'padma.rao@email.com', 'adult',
 'relative', 'country', 'bride', 'accepted', 0,
 ARRAY['Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Imperial', '205', (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 4)::DATE,
 true, 'flight', true, 'AI-505 Chennai-Delhi', 'Chennai',
 (CURRENT_DATE + 2)::DATE, '13:30', 'IGI Airport T3', (CURRENT_DATE + 4)::DATE,
 true, false, 'IGI Airport Terminal 3', true, false,
 'veg', NULL, false, 'Mother cousin.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Ashok Mehra', '+91-98100-30007', 'ashok.mehra@email.com', 'adult',
 'relative', 'city', 'bride', 'accepted', 1,
 ARRAY['Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'Sharma family network.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Lata Mehra', '+91-98100-30008', 'lata.m@email.com', 'adult',
 'relative', 'city', 'bride', 'accepted', 0,
 ARRAY['Mehndi Ceremony','Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Ashok wife.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Sudhir Bhatia', '+91-98100-30009', 'sudhir.b@email.com', 'adult',
 'relative', 'country', 'bride', 'declined', 0, NULL,
 'unknown', NULL, NULL, NULL, NULL,
 false, NULL, false, NULL, 'Ahmedabad',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Father cousin. Business trip conflict.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Anu Saxena', '+91-98100-30010', 'anu.saxena@email.com', 'adult',
 'relative', 'international', 'bride', 'accepted', 1,
 ARRAY['Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '405', (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'flight', true, 'SQ-403 Singapore-Delhi', 'Singapore',
 (CURRENT_DATE + 2)::DATE, '04:00', 'IGI Airport T3', (CURRENT_DATE + 5)::DATE,
 true, true, 'IGI Airport Terminal 3', true, true,
 'veg', 'Early arrival. Needs early check-in.', true, 'Relative in Singapore.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Manoj Saxena', '+91-98100-30011', 'manoj.sax@email.com', 'adult',
 'relative', 'international', 'bride', 'accepted', 0,
 ARRAY['Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '405', (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'flight', true, 'SQ-403 Singapore-Delhi', 'Singapore',
 (CURRENT_DATE + 2)::DATE, '04:00', 'IGI Airport T3', (CURRENT_DATE + 5)::DATE,
 true, true, 'IGI Airport Terminal 3', true, true,
 'non_veg', NULL, true, 'Anu husband.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Bhavna Choudhary', '+91-98100-30012', 'bhavna.c@email.com', 'adult',
 'relative', 'city', 'bride', 'pending', 1, NULL,
 'unknown', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Distant relative. Last minute invite.'),

-- ═══════════════════════════════════════
-- RELATIVES — GROOM SIDE (13)
-- ═══════════════════════════════════════

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Baldev Singh', '+91-98100-40001', 'baldev.s@email.com', 'senior',
 'relative', 'country', 'groom', 'accepted', 1,
 ARRAY['Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Imperial', '502', (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 4)::DATE,
 true, 'train', true, 'Shatabdi 12046 Ludhiana-Delhi', 'Ludhiana',
 (CURRENT_DATE + 2)::DATE, '09:30', 'New Delhi Railway Station', (CURRENT_DATE + 4)::DATE,
 true, false, 'New Delhi Railway Station', true, false,
 'non_veg', 'Senior. Non-spicy food.', false, 'Taya (father elder brother).'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Gurpreet Kaur', '+91-98100-40002', 'gurpreet.k@email.com', 'senior',
 'relative', 'country', 'groom', 'accepted', 0,
 ARRAY['Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Imperial', '502', (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 4)::DATE,
 true, 'train', true, 'Shatabdi 12046 Ludhiana-Delhi', 'Ludhiana',
 (CURRENT_DATE + 2)::DATE, '09:30', 'New Delhi Railway Station', (CURRENT_DATE + 4)::DATE,
 true, false, 'New Delhi Railway Station', true, false,
 'veg', 'Senior. Bland food.', false, 'Baldev wife. Tayi.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Sanjeev Khanna', '+91-98100-40003', 'sanjeev.k@email.com', 'adult',
 'relative', 'city', 'groom', 'accepted', 1,
 ARRAY['Sangeet Night','Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'Delhi businessman.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Pooja Khanna', '+91-98100-40004', 'pooja.k@email.com', 'adult',
 'relative', 'city', 'groom', 'accepted', 0,
 ARRAY['Mehndi Ceremony','Sangeet Night','Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Sanjeev wife.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Naveen Grover', '+91-98100-40005', 'naveen.g@email.com', 'adult',
 'relative', 'country', 'groom', 'accepted', 0,
 ARRAY['Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Imperial', '303', (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 4)::DATE,
 true, 'flight', true, '6E-302 Kolkata-Delhi', 'Kolkata',
 (CURRENT_DATE + 2)::DATE, '15:20', 'IGI Airport T1', (CURRENT_DATE + 4)::DATE,
 true, false, 'IGI Airport Terminal 1', false, false,
 'non_veg', NULL, false, 'Mother-side cousin.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Sunaina Grover', '+91-98100-40006', 'sunaina.g@email.com', 'adult',
 'relative', 'country', 'groom', 'accepted', 1,
 ARRAY['Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Imperial', '303', (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 4)::DATE,
 true, 'flight', true, '6E-302 Kolkata-Delhi', 'Kolkata',
 (CURRENT_DATE + 2)::DATE, '15:20', 'IGI Airport T1', (CURRENT_DATE + 4)::DATE,
 true, false, 'IGI Airport Terminal 1', false, false,
 'veg', NULL, false, 'Naveen wife. Bringing child.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Raj Malhotra', '+91-98100-40007', 'raj.m@email.com', 'adult',
 'relative', 'international', 'groom', 'accepted', 1,
 ARRAY['Sangeet Night','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '702', (CURRENT_DATE + 1)::DATE, (CURRENT_DATE + 6)::DATE,
 true, 'flight', true, 'AI-191 Melbourne-Delhi', 'Melbourne',
 (CURRENT_DATE + 1)::DATE, '06:00', 'IGI Airport T3', (CURRENT_DATE + 6)::DATE,
 true, true, 'IGI Airport Terminal 3', true, true,
 'non_veg', 'Jet lag. Early arrival.', true, 'Cousin in Australia.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Tina Malhotra', '+91-98100-40008', 'tina.m.aus@email.com', 'adult',
 'relative', 'international', 'groom', 'accepted', 0,
 ARRAY['Sangeet Night','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '702', (CURRENT_DATE + 1)::DATE, (CURRENT_DATE + 6)::DATE,
 true, 'flight', true, 'AI-191 Melbourne-Delhi', 'Melbourne',
 (CURRENT_DATE + 1)::DATE, '06:00', 'IGI Airport T3', (CURRENT_DATE + 6)::DATE,
 true, true, 'IGI Airport Terminal 3', true, true,
 'veg', NULL, true, 'Raj wife.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Amarjeet Singh', '+91-98100-40009', 'amarjeet.s@email.com', 'adult',
 'relative', 'country', 'groom', 'maybe', 0,
 ARRAY['Wedding Ceremony'],
 'unknown', NULL, NULL, NULL, NULL,
 true, 'flight', false, NULL, 'Bangalore',
 NULL, NULL, NULL, NULL,
 true, false, NULL, false, false,
 'non_veg', NULL, false, 'Checking work schedule.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Jaspreet Kaur', '+91-98100-40010', 'jaspreet.k@email.com', 'adult',
 'relative', 'country', 'groom', 'maybe', 1,
 ARRAY['Wedding Ceremony','Reception'],
 'unknown', NULL, NULL, NULL, NULL,
 true, 'flight', false, NULL, 'Bangalore',
 NULL, NULL, NULL, NULL,
 true, false, NULL, false, false,
 'veg', NULL, false, 'Amarjeet wife.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Trilok Chand', '+91-98100-40011', NULL, 'senior',
 'relative', 'country', 'groom', 'declined', 0, NULL,
 'unknown', NULL, NULL, NULL, NULL,
 false, NULL, false, NULL, 'Dehradun',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', 'Too elderly to travel.', false, 'Grand-uncle. Sending blessings.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Harish Tandon', '+91-98100-40012', 'harish.t@email.com', 'adult',
 'relative', 'city', 'groom', 'pending', 1, NULL,
 'unknown', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Faridabad',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'Distant relative. Yet to confirm.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Meera Tandon', '+91-98100-40013', 'meera.t@email.com', 'adult',
 'relative', 'city', 'groom', 'pending', 0, NULL,
 'unknown', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Faridabad',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Harish wife.'),

-- ═══════════════════════════════════════
-- CLOSE FRIENDS — BRIDE (12)
-- ═══════════════════════════════════════

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Megha Kapoor', '+91-98100-50001', 'megha.kapoor@email.com', 'adult',
 'close_friend', 'city', 'bride', 'accepted', 0,
 ARRAY['Mehndi Ceremony','Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Best friend. Maid of honor.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Sneha Reddy', '+91-98100-50002', 'sneha.r@email.com', 'adult',
 'close_friend', 'country', 'bride', 'accepted', 0,
 ARRAY['Mehndi Ceremony','Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '403', (CURRENT_DATE + 1)::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'flight', true, '6E-411 Hyderabad-Delhi', 'Hyderabad',
 (CURRENT_DATE + 1)::DATE, '09:30', 'IGI Airport T1', (CURRENT_DATE + 5)::DATE,
 true, true, 'IGI Airport Terminal 1', true, true,
 'non_veg', NULL, true, 'College bestie. Sangeet choreographer.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Aditi Nair', '+91-98100-50003', 'aditi.nair@email.com', 'adult',
 'close_friend', 'country', 'bride', 'accepted', 1,
 ARRAY['Mehndi Ceremony','Sangeet Night','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Imperial', '106', (CURRENT_DATE + 1)::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'flight', true, 'SG-501 Kochi-Delhi', 'Kochi',
 (CURRENT_DATE + 1)::DATE, '18:00', 'IGI Airport T1', (CURRENT_DATE + 5)::DATE,
 true, false, 'IGI Airport Terminal 1', true, false,
 'non_veg', NULL, false, 'College roommate. Bringing boyfriend.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Zara Khan', '+91-98100-50004', 'zara.k@email.com', 'adult',
 'close_friend', 'city', 'bride', 'accepted', 0,
 ARRAY['Mehndi Ceremony','Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, true, 'Work bestie. Helping decor.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Tanvi Deshmukh', '+91-98100-50005', 'tanvi.d@email.com', 'adult',
 'close_friend', 'country', 'bride', 'accepted', 0,
 ARRAY['Sangeet Night','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Imperial', '107', (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'flight', true, 'AI-680 Mumbai-Delhi', 'Mumbai',
 (CURRENT_DATE + 2)::DATE, '10:15', 'IGI Airport T3', (CURRENT_DATE + 5)::DATE,
 true, false, 'IGI Airport Terminal 3', true, false,
 'veg', NULL, false, 'MBA friend. Late due to work.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Priyanka Das', '+91-98100-50006', 'priyanka.das@email.com', 'adult',
 'close_friend', 'international', 'bride', 'accepted', 0,
 ARRAY['Sangeet Night','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '504', (CURRENT_DATE + 1)::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'flight', true, 'LH-760 Frankfurt-Delhi', 'Berlin',
 (CURRENT_DATE + 1)::DATE, '23:30', 'IGI Airport T3', (CURRENT_DATE + 5)::DATE,
 true, true, 'IGI Airport Terminal 3', true, true,
 'vegan', 'Strictly vegan.', true, 'College friend in Germany.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Ritika Basu', '+91-98100-50007', 'ritika.b@email.com', 'adult',
 'close_friend', 'city', 'bride', 'accepted', 1,
 ARRAY['Mehndi Ceremony','Sangeet Night','Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Gurgaon',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'Gym buddy. Bringing husband.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Ananya Pillai', '+91-98100-50008', 'ananya.p@email.com', 'adult',
 'close_friend', 'country', 'bride', 'maybe', 0,
 ARRAY['Wedding Ceremony','Reception'],
 'unknown', NULL, NULL, NULL, NULL,
 true, 'flight', false, NULL, 'Bangalore',
 NULL, NULL, NULL, NULL,
 true, false, NULL, true, false,
 'veg', NULL, false, 'Yoga friend. Work conflict.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Divya Iyer', '+91-98100-50009', 'divya.iyer@email.com', 'adult',
 'close_friend', 'international', 'bride', 'accepted', 0,
 ARRAY['Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Imperial', '201', (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'flight', true, 'EK-512 Dubai-Delhi', 'Dubai',
 (CURRENT_DATE + 2)::DATE, '03:30', 'IGI Airport T3', (CURRENT_DATE + 5)::DATE,
 true, true, 'IGI Airport Terminal 3', true, true,
 'veg', 'Red-eye. Needs rest before events.', false, 'College friend in Dubai.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Kriti Mehta', '+91-98100-50010', 'kriti.m@email.com', 'adult',
 'close_friend', 'city', 'bride', 'accepted', 0,
 ARRAY['Mehndi Ceremony','Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Childhood friend.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Shruti Pandey', '+91-98100-50011', 'shruti.p@email.com', 'adult',
 'close_friend', 'country', 'bride', 'pending', 0, NULL,
 'unknown', NULL, NULL, NULL, NULL,
 true, 'flight', false, NULL, 'Pune',
 NULL, NULL, NULL, NULL,
 true, false, NULL, true, false,
 'veg', NULL, false, 'New job - checking leave.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Radhika Sinha', '+91-98100-50012', 'radhika.s@email.com', 'adult',
 'close_friend', 'city', 'bride', 'declined', 0, NULL,
 'unknown', NULL, NULL, NULL, NULL,
 false, NULL, false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, '9 months pregnant. Cannot attend.'),

-- ═══════════════════════════════════════
-- CLOSE FRIENDS — GROOM (13)
-- ═══════════════════════════════════════

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Vikram Rathore', '+91-98100-60001', 'vikram.r@email.com', 'adult',
 'close_friend', 'city', 'groom', 'accepted', 0,
 ARRAY['Mehndi Ceremony','Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'Best man. Engineering buddy.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Sahil Kapoor', '+91-98100-60002', 'sahil.k@email.com', 'adult',
 'close_friend', 'city', 'groom', 'accepted', 1,
 ARRAY['Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Gurgaon',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'College friend. Bachelor party organizer.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Nikhil Joshi', '+91-98100-60003', 'nikhil.j@email.com', 'adult',
 'close_friend', 'country', 'groom', 'accepted', 0,
 ARRAY['Sangeet Night','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Imperial', '108', (CURRENT_DATE + 1)::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'flight', true, 'AI-865 Mumbai-Delhi', 'Mumbai',
 (CURRENT_DATE + 1)::DATE, '20:30', 'IGI Airport T3', (CURRENT_DATE + 5)::DATE,
 true, false, 'IGI Airport Terminal 3', true, false,
 'non_veg', NULL, false, 'Engineering batchmate. Groom surprise.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Arpit Gupta', '+91-98100-60004', 'arpit.g@email.com', 'adult',
 'close_friend', 'country', 'groom', 'accepted', 1,
 ARRAY['Sangeet Night','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Imperial', '109', (CURRENT_DATE + 1)::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'flight', true, 'SG-723 Bangalore-Delhi', 'Bangalore',
 (CURRENT_DATE + 1)::DATE, '17:45', 'IGI Airport T1', (CURRENT_DATE + 5)::DATE,
 true, false, 'IGI Airport Terminal 1', true, false,
 'veg', NULL, false, 'Startup co-founder. Bringing wife.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Kunal Mehta', '+91-98100-60005', 'kunal.m@email.com', 'adult',
 'close_friend', 'international', 'groom', 'accepted', 0,
 ARRAY['Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '802', (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'flight', true, 'AA-292 New York-Delhi', 'New York',
 (CURRENT_DATE + 2)::DATE, '19:00', 'IGI Airport T3', (CURRENT_DATE + 5)::DATE,
 true, true, 'IGI Airport Terminal 3', true, true,
 'non_veg', '16hr flight. Needs rest day.', true, 'School friend in NYC.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Rishi Agarwal', '+91-98100-60006', 'rishi.a@email.com', 'adult',
 'close_friend', 'city', 'groom', 'accepted', 0,
 ARRAY['Mehndi Ceremony','Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Gym partner. Baraat horse duty.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Mayank Sharma', '+91-98100-60007', 'mayank.s@email.com', 'adult',
 'close_friend', 'country', 'groom', 'accepted', 0,
 ARRAY['Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Imperial', '110', (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 4)::DATE,
 true, 'train', true, 'Rajdhani 12302 Kolkata-Delhi', 'Kolkata',
 (CURRENT_DATE + 2)::DATE, '10:00', 'New Delhi Railway Station', (CURRENT_DATE + 4)::DATE,
 true, false, 'New Delhi Railway Station', true, false,
 'non_veg', NULL, false, 'MBA batchmate.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Rohan Khanna', '+91-98100-60008', 'rohan.k@email.com', 'adult',
 'close_friend', 'international', 'groom', 'maybe', 0,
 ARRAY['Wedding Ceremony','Reception'],
 'unknown', NULL, NULL, NULL, NULL,
 true, 'flight', false, NULL, 'Seattle',
 NULL, NULL, 'IGI Airport T3', NULL,
 true, false, NULL, true, false,
 'non_veg', NULL, false, 'Amazon engineer. Leave pending.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Aakash Dubey', '+91-98100-60009', 'aakash.d@email.com', 'adult',
 'close_friend', 'city', 'groom', 'accepted', 1,
 ARRAY['Sangeet Night','Haldi Ceremony','Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Noida',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'Office friend. Groom entry organizer.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Deepak Chawla', '+91-98100-60010', 'deepak.c@email.com', 'adult',
 'close_friend', 'country', 'groom', 'accepted', 0,
 ARRAY['Wedding Ceremony','Reception'],
 'need_hotel', NULL, NULL, (CURRENT_DATE + 2)::DATE, (CURRENT_DATE + 4)::DATE,
 true, 'flight', true, 'AI-432 Ahmedabad-Delhi', 'Ahmedabad',
 (CURRENT_DATE + 2)::DATE, '14:00', 'IGI Airport T1', (CURRENT_DATE + 4)::DATE,
 true, false, 'IGI Airport Terminal 1', true, false,
 'veg', NULL, false, 'School friend. NEEDS HOTEL HELP!'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Varun Patel', '+91-98100-60011', 'varun.p@email.com', 'adult',
 'close_friend', 'country', 'groom', 'pending', 0, NULL,
 'unknown', NULL, NULL, NULL, NULL,
 true, 'flight', false, NULL, 'Chennai',
 NULL, NULL, NULL, NULL,
 true, false, NULL, true, false,
 'non_veg', NULL, false, 'Exam conflict. Checking.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Manish Thakur', '+91-98100-60012', 'manish.t@email.com', 'adult',
 'close_friend', 'city', 'groom', 'declined', 0, NULL,
 'unknown', NULL, NULL, NULL, NULL,
 false, NULL, false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'Army posting abroad. Cannot attend.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Siddharth Negi', '+91-98100-60013', 'sid.negi@email.com', 'adult',
 'close_friend', 'international', 'groom', 'accepted', 1,
 ARRAY['Sangeet Night','Wedding Ceremony','Reception'],
 'hotel_booked', 'Hotel Taj Palace', '803', (CURRENT_DATE + 1)::DATE, (CURRENT_DATE + 5)::DATE,
 true, 'flight', true, 'CX-694 Hong Kong-Delhi', 'Hong Kong',
 (CURRENT_DATE + 1)::DATE, '01:30', 'IGI Airport T3', (CURRENT_DATE + 5)::DATE,
 true, true, 'IGI Airport Terminal 3', true, true,
 'non_veg', 'Late night arrival.', true, 'IIT buddy in Hong Kong. Bringing partner.'),

-- ═══════════════════════════════════════
-- COLLEAGUES (15)
-- ═══════════════════════════════════════

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Amit Bansal', '+91-98100-70001', 'amit.bansal@email.com', 'adult',
 'colleague', 'city', 'bride', 'accepted', 1,
 ARRAY['Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Bride team lead.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Neha Kulkarni', '+91-98100-70002', 'neha.kul@email.com', 'adult',
 'colleague', 'city', 'bride', 'accepted', 0,
 ARRAY['Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Work friend. Reception only.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Rajiv Suri', '+91-98100-70003', 'rajiv.s@email.com', 'adult',
 'colleague', 'city', 'bride', 'accepted', 1,
 ARRAY['Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Gurgaon',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'Senior colleague. Bringing wife.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Ankita Roy', '+91-98100-70004', 'ankita.r@email.com', 'adult',
 'colleague', 'city', 'bride', 'maybe', 0,
 ARRAY['Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Desk neighbor. May have plans.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Sanjay Mathur', '+91-98100-70005', 'sanjay.m@email.com', 'adult',
 'colleague', 'city', 'groom', 'accepted', 1,
 ARRAY['Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'Groom manager.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Priya Chatterjee', '+91-98100-70006', 'priya.c@email.com', 'adult',
 'colleague', 'city', 'groom', 'accepted', 0,
 ARRAY['Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'Project teammate.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Gaurav Mishra', '+91-98100-70007', 'gaurav.m@email.com', 'adult',
 'colleague', 'city', 'groom', 'accepted', 0,
 ARRAY['Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Noida',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Office buddy.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Nidhi Tiwari', '+91-98100-70008', 'nidhi.t@email.com', 'adult',
 'colleague', 'country', 'groom', 'accepted', 0,
 ARRAY['Reception'],
 'need_hotel', NULL, NULL, (CURRENT_DATE + 3)::DATE, (CURRENT_DATE + 4)::DATE,
 true, 'flight', true, '6E-600 Bangalore-Delhi', 'Bangalore',
 (CURRENT_DATE + 3)::DATE, '08:00', 'IGI Airport T1', (CURRENT_DATE + 4)::DATE,
 true, false, 'IGI Airport Terminal 1', true, false,
 'veg', NULL, false, 'Ex-colleague. Flying for reception only.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Rahul Saxena', '+91-98100-70009', 'rahul.sax@email.com', 'adult',
 'colleague', 'city', 'groom', 'pending', 1, NULL,
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'No response to invite yet.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Swati Bhatt', '+91-98100-70010', 'swati.b@email.com', 'adult',
 'colleague', 'city', 'bride', 'accepted', 0,
 ARRAY['Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'jain', NULL, false, 'HR manager.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Tarun Malhotra', '+91-98100-70011', 'tarun.m@email.com', 'adult',
 'colleague', 'city', 'mutual', 'accepted', 1,
 ARRAY['Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'Mutual from industry events.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Kavya Menon', '+91-98100-70012', 'kavya.m@email.com', 'adult',
 'colleague', 'country', 'bride', 'declined', 0, NULL,
 'unknown', NULL, NULL, NULL, NULL,
 false, NULL, false, NULL, 'Mumbai',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Another wedding same day.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Abhinav Rao', '+91-98100-70013', 'abhinav.r@email.com', 'adult',
 'colleague', 'city', 'groom', 'pending', 0, NULL,
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'Intern turned colleague.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Pallavi Singh', '+91-98100-70014', 'pallavi.s@email.com', 'adult',
 'colleague', 'city', 'mutual', 'accepted', 0,
 ARRAY['Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'Mutual from conference.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Rohit Khanna', '+91-98100-70015', 'rohit.kh@email.com', 'adult',
 'colleague', 'international', 'groom', 'maybe', 0,
 ARRAY['Reception'],
 'unknown', NULL, NULL, NULL, NULL,
 true, 'flight', false, NULL, 'Amsterdam',
 NULL, NULL, NULL, NULL,
 true, false, NULL, true, false,
 'non_veg', NULL, false, 'Ex-manager in Netherlands.'),

-- ═══════════════════════════════════════
-- NEIGHBORS (5)
-- ═══════════════════════════════════════

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'R.K. Bhardwaj', '+91-98100-80001', NULL, 'senior',
 'neighbor', 'city', 'bride', 'accepted', 1,
 ARRAY['Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', 'Known family 30 years.', false, 'Next-door Uncle ji.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Sarla Bhardwaj', '+91-98100-80002', NULL, 'senior',
 'neighbor', 'city', 'bride', 'accepted', 0,
 ARRAY['Mehndi Ceremony','Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', 'Helped raise Priya.', false, 'Aunty ji.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Alok Sharma', '+91-98100-80003', 'alok.sharma.n@email.com', 'adult',
 'neighbor', 'city', 'bride', 'accepted', 1,
 ARRAY['Wedding Ceremony','Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, '2nd floor neighbor. Same surname, not related.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Jyoti Mishra', '+91-98100-80004', 'jyoti.m@email.com', 'adult',
 'neighbor', 'city', 'bride', 'maybe', 0,
 ARRAY['Reception'],
 'self_arranged', NULL, NULL, NULL, NULL,
 false, 'not_needed', false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'veg', NULL, false, 'New neighbor.'),

('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Rajan Chopra', '+91-98100-80005', 'rajan.c@email.com', 'adult',
 'neighbor', 'city', 'mutual', 'declined', 1, NULL,
 'unknown', NULL, NULL, NULL, NULL,
 false, NULL, false, NULL, 'Delhi',
 NULL, NULL, NULL, NULL,
 false, false, NULL, false, false,
 'non_veg', NULL, false, 'Out of town that week.')

ON CONFLICT DO NOTHING;

-- ============================================================
-- VERIFICATION
-- ============================================================
SELECT 'Total Guests' as metric, COUNT(*) as count FROM guests
UNION ALL SELECT 'Accepted', COUNT(*) FROM guests WHERE rsvp_status = 'accepted'
UNION ALL SELECT 'Pending', COUNT(*) FROM guests WHERE rsvp_status = 'pending'
UNION ALL SELECT 'Declined', COUNT(*) FROM guests WHERE rsvp_status = 'declined'
UNION ALL SELECT 'Maybe', COUNT(*) FROM guests WHERE rsvp_status = 'maybe'
UNION ALL SELECT '---', 0
UNION ALL SELECT 'Family', COUNT(*) FROM guests WHERE relationship = 'family'
UNION ALL SELECT 'Close Friends', COUNT(*) FROM guests WHERE relationship = 'close_friend'
UNION ALL SELECT 'Relatives', COUNT(*) FROM guests WHERE relationship = 'relative'
UNION ALL SELECT 'Colleagues', COUNT(*) FROM guests WHERE relationship = 'colleague'
UNION ALL SELECT 'Neighbors', COUNT(*) FROM guests WHERE relationship = 'neighbor'
UNION ALL SELECT '---', 0
UNION ALL SELECT 'City', COUNT(*) FROM guests WHERE location_tag = 'city'
UNION ALL SELECT 'Country', COUNT(*) FROM guests WHERE location_tag = 'country'
UNION ALL SELECT 'International', COUNT(*) FROM guests WHERE location_tag = 'international'
UNION ALL SELECT '---', 0
UNION ALL SELECT 'Need Pickup', COUNT(*) FROM guests WHERE needs_pickup = true
UNION ALL SELECT 'Travel Not Booked!', COUNT(*) FROM guests WHERE needs_travel = true AND travel_booked = false
UNION ALL SELECT 'Need Hotel Help', COUNT(*) FROM guests WHERE accommodation_status = 'need_hotel'
UNION ALL SELECT 'Events', COUNT(*) FROM events;
