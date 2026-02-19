-- ============================================================
-- CareCompassNow — Initial Database Schema
-- ============================================================
-- Run with: npm run migrate (from the root folder)
-- ============================================================

-- These two PostgreSQL extensions enable distance-based location search
-- without needing to install PostGIS. They are built into standard PostgreSQL.
-- cube: multi-dimensional math
-- earthdistance: converts lat/lng to 3D points on the Earth's surface
CREATE EXTENSION IF NOT EXISTS cube;
CREATE EXTENSION IF NOT EXISTS earthdistance;


-- ============================================================
-- USERS
-- Stores both seekers and providers in one table.
-- The `role` column tells us which side of the marketplace they're on.
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id              SERIAL PRIMARY KEY,
  email           VARCHAR(255) UNIQUE NOT NULL,
  password_hash   VARCHAR(255) NOT NULL,
  full_name       VARCHAR(255) NOT NULL,
  -- 'seeker' = needs help, 'provider' = offers help, 'both' = either
  role            VARCHAR(20) NOT NULL CHECK (role IN ('seeker', 'provider', 'both')),
  bio             TEXT,
  city            VARCHAR(255),
  state           VARCHAR(100),
  zip_code        VARCHAR(20),
  -- Latitude and longitude for location-based search
  lat             DECIMAL(10, 8),
  lng             DECIMAL(11, 8),
  phone           VARCHAR(20),
  avatar_url      VARCHAR(500),
  is_verified     BOOLEAN DEFAULT FALSE,
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMP DEFAULT NOW(),
  updated_at      TIMESTAMP DEFAULT NOW()
);


-- ============================================================
-- SERVICE CATEGORIES
-- A fixed lookup table for the types of help available.
-- Seeded below with 8 starter categories.
-- ============================================================
CREATE TABLE IF NOT EXISTS service_categories (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  description TEXT,
  icon        VARCHAR(100),
  -- URL-friendly version of the name (e.g. "personal-care")
  slug        VARCHAR(100) UNIQUE NOT NULL
);

INSERT INTO service_categories (name, description, icon, slug) VALUES
  ('Personal Care',      'Bathing, grooming, dressing, and daily hygiene assistance',                     'heart',        'personal-care'),
  ('Transportation',     'Rides to appointments, errands, and social activities',                        'car',          'transportation'),
  ('Home Modification',  'Ramps, grab bars, widened doorways, and accessibility upgrades',               'home',         'home-modification'),
  ('Equipment Repair',   'Wheelchair, scooter, lift, and adaptive equipment repair',                     'tool',         'equipment-repair'),
  ('Errands & Shopping', 'Grocery runs, pharmacy pickups, and general errands',                          'shopping-bag', 'errands-shopping'),
  ('Companionship',      'Social visits, conversation, and emotional support',                           'users',        'companionship'),
  ('Medical Support',    'Medication reminders, appointment accompaniment, vital monitoring',            'activity',     'medical-support'),
  ('Tech Assistance',    'Help with phones, computers, tablets, and assistive technology',               'monitor',      'tech-assistance')
ON CONFLICT (slug) DO NOTHING;


-- ============================================================
-- LISTINGS
-- The core unit of the marketplace.
-- A listing is either a REQUEST ("I need help with X") or
-- an OFFER ("I can help with X").
-- ============================================================
CREATE TABLE IF NOT EXISTS listings (
  id            SERIAL PRIMARY KEY,
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id   INTEGER NOT NULL REFERENCES service_categories(id),
  title         VARCHAR(255) NOT NULL,
  description   TEXT NOT NULL,
  -- 'request' = seeking help, 'offer' = providing help
  listing_type  VARCHAR(20) NOT NULL CHECK (listing_type IN ('request', 'offer')),
  -- 'open' = accepting responses, 'in_progress' = underway, 'completed', 'cancelled'
  status        VARCHAR(20) NOT NULL DEFAULT 'open'
                  CHECK (status IN ('open', 'in_progress', 'completed', 'cancelled')),
  city          VARCHAR(255),
  state         VARCHAR(100),
  zip_code      VARCHAR(20),
  lat           DECIMAL(10, 8),
  lng           DECIMAL(11, 8),
  is_remote     BOOLEAN DEFAULT FALSE,
  budget_min    DECIMAL(10, 2),
  budget_max    DECIMAL(10, 2),
  is_volunteer  BOOLEAN DEFAULT FALSE,
  -- Reserved for future premium listing feature
  is_premium    BOOLEAN DEFAULT FALSE,
  expires_at    TIMESTAMP,
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);

-- Speed up the most common queries
CREATE INDEX IF NOT EXISTS idx_listings_user_id     ON listings(user_id);
CREATE INDEX IF NOT EXISTS idx_listings_category_id ON listings(category_id);
CREATE INDEX IF NOT EXISTS idx_listings_status      ON listings(status);
-- Location index for the earth_distance queries
CREATE INDEX IF NOT EXISTS idx_listings_location    ON listings(lat, lng);


-- ============================================================
-- CONVERSATIONS
-- A thread between two users, usually about a specific listing.
-- We enforce uniqueness so two users can't have duplicate threads
-- about the same listing.
-- ============================================================
CREATE TABLE IF NOT EXISTS conversations (
  id              SERIAL PRIMARY KEY,
  -- Can be NULL if the listing was deleted but the conversation lives on
  listing_id      INTEGER REFERENCES listings(id) ON DELETE SET NULL,
  participant_one INTEGER NOT NULL REFERENCES users(id),
  participant_two INTEGER NOT NULL REFERENCES users(id),
  created_at      TIMESTAMP DEFAULT NOW(),
  UNIQUE(listing_id, participant_one, participant_two)
);


-- ============================================================
-- MESSAGES
-- Individual messages within a conversation.
-- read_at is NULL until the recipient reads the message.
-- ============================================================
CREATE TABLE IF NOT EXISTS messages (
  id              SERIAL PRIMARY KEY,
  conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id       INTEGER NOT NULL REFERENCES users(id),
  content         TEXT NOT NULL,
  read_at         TIMESTAMP,
  created_at      TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);


-- ============================================================
-- REVIEWS
-- Star ratings and comments left after a job is done.
-- The UNIQUE constraint ensures one person can only review
-- each listing once — preventing spam ratings.
-- ============================================================
CREATE TABLE IF NOT EXISTS reviews (
  id           SERIAL PRIMARY KEY,
  reviewer_id  INTEGER NOT NULL REFERENCES users(id),
  reviewee_id  INTEGER NOT NULL REFERENCES users(id),
  -- Which listing the review is about (can be NULL if listing deleted)
  listing_id   INTEGER REFERENCES listings(id) ON DELETE SET NULL,
  rating       INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment      TEXT,
  created_at   TIMESTAMP DEFAULT NOW(),
  -- One review per person per listing
  UNIQUE(reviewer_id, listing_id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_reviewee_id ON reviews(reviewee_id);
