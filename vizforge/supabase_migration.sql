-- Users/profiles table (extends Supabase auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  plan TEXT DEFAULT 'free', -- free | starter | pro | agency
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  subscription_status TEXT DEFAULT 'inactive',
  credits_used INTEGER DEFAULT 0,
  credits_limit INTEGER DEFAULT 5, -- free = 5 lifetime
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Generation history
CREATE TABLE generations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users,
  product_name TEXT,
  shoot_type TEXT,
  model_used TEXT,
  prompt_used TEXT,
  image_url TEXT, -- stored in Supabase Storage
  business_niche TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Business DNA per user
CREATE TABLE business_dna (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users UNIQUE,
  brand_name TEXT,
  niche TEXT,
  target_market TEXT,
  brand_tone TEXT,
  price_point TEXT,
  logo_url TEXT,
  brand_colors JSONB,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Model library (shared global + user-uploaded)
CREATE TABLE model_library (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT,
  tags TEXT[],
  image_url TEXT,
  thumbnail_url TEXT,
  category TEXT,
  pack_name TEXT, -- e.g. "BEACH & SWIMWEAR"
  descriptor_json JSONB, -- CHARACTER LOCK description for Gemini
  is_global BOOLEAN DEFAULT FALSE, -- admin-set global models
  user_id UUID REFERENCES auth.users, -- null if global
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_dna ENABLE ROW LEVEL SECURITY;
ALTER TABLE model_library ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can view their own generations" ON generations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own generations" ON generations FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own DNA" ON business_dna FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert/update their own DNA" ON business_dna FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view global models" ON model_library FOR SELECT USING (is_global = true OR auth.uid() = user_id);
CREATE POLICY "Users can insert their own models" ON model_library FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Seed global models
INSERT INTO model_library (name, tags, image_url, thumbnail_url, category, pack_name, is_global, descriptor_json) VALUES
-- PACK 1: BEACH & SWIMWEAR
('Mei — E. Asian Female', ARRAY['Swimwear', 'Beach', 'Summer'], 'https://images.unsplash.com/photo-1544005313-94ddf0286df2', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200', 'Photography', 'BEACH & SWIMWEAR', true, '{"description": "East Asian female model with sleek black hair, posing on a sun-drenched beach with turquoise water. High contrast, warm skin tones."}'),
('Siti — SE Asian Female', ARRAY['Swimwear', 'Lifestyle', 'Resort'], 'https://images.unsplash.com/photo-1531123897727-8f129e16fd3c', 'https://images.unsplash.com/photo-1531123897727-8f129e16fd3c?w=200', 'Photography', 'BEACH & SWIMWEAR', true, '{"description": "Southeast Asian female model with natural wavy hair, tropical resort background, soft evening light."}'),
('Elena — European Female (Fair)', ARRAY['Swimwear', 'Editorial', 'Studio'], 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200', 'Photography', 'BEACH & SWIMWEAR', true, '{"description": "Fair-skinned European female model, blonde hair, blue eyes, high fashion swimwear editorial."}'),
('Valentina — European Female (Med)', ARRAY['Swimwear', 'Mediterranean', 'Salty'], 'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43', 'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=200', 'Photography', 'BEACH & SWIMWEAR', true, '{"description": "Mediterranean European female model, dark hair, olive skin, limestone cliff background, intense sunlight."}'),
('Camila — Latin Female', ARRAY['Swimwear', 'Vibrant', 'Carnival'], 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=200', 'Photography', 'BEACH & SWIMWEAR', true, '{"description": "Latin female model, curly hair, athletic build, colorful beach setting, energetic vibes."}'),
('Zara — Black Female', ARRAY['Swimwear', 'Radiant', 'Sunset'], 'https://images.unsplash.com/photo-1523444095293-1c4b921fa44a', 'https://images.unsplash.com/photo-1523444095293-1c4b921fa44a?w=200', 'Photography', 'BEACH & SWIMWEAR', true, '{"description": "Black female model with natural hair, glowing skin, golden hour sunset lighting on a private beach."}'),

-- PACK 2: FASHION EDITORIAL
('Aria — Avant-Garde', ARRAY['Editorial', 'Fashion', 'Studio'], 'https://images.unsplash.com/photo-1539109132314-3477524c8c9c', 'https://images.unsplash.com/photo-1539109132314-3477524c8c9c?w=200', 'Editorial', 'FASHION EDITORIAL', true, '{"description": "Model with striking features, avant-garde makeup, minimalist studio background, sharp shadows."}'),
('Leo — Minimalist', ARRAY['Male', 'Fashion', 'Sleek'], 'https://images.unsplash.com/photo-1488161628813-04466f872be2', 'https://images.unsplash.com/photo-1488161628813-04466f872be2?w=200', 'Editorial', 'FASHION EDITORIAL', true, '{"description": "Male model, minimalist fashion, neutral tones, indoor architecture background."}'),
('Sasha — Runway', ARRAY['Editorial', 'Runway', 'Tall'], 'https://images.unsplash.com/photo-1509631179647-0177331693ae', 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=200', 'Editorial', 'FASHION EDITORIAL', true, '{"description": "High fashion runway model, ethereal look, soft backstage lighting."}'),
('Damian — High Fashion', ARRAY['Male', 'Couture', 'Sharp'], 'https://images.unsplash.com/photo-1550246140-5119ae4790b8', 'https://images.unsplash.com/photo-1550246140-5119ae4790b8?w=200', 'Editorial', 'FASHION EDITORIAL', true, '{"description": "Male model in couture, sharp facial features, high contrast studio lighting."}'),

-- PACK 3: STREETWEAR & URBAN
('Marcus — Urban Core', ARRAY['Male', 'Streetwear', 'Tokyo'], 'https://images.unsplash.com/photo-1503910368127-b4420c0bf608', 'https://images.unsplash.com/photo-1503910368127-b4420c0bf608?w=200', 'Streetwear', 'STREETWEAR & URBAN', true, '{"description": "Male model, streetwear style, neon-lit Tokyo street at night, cinematic bokeh."}'),
('Jade — Cyberpunk', ARRAY['Female', 'Active', 'Cyber'], 'https://images.unsplash.com/photo-1512413316925-fd4b93f31521', 'https://images.unsplash.com/photo-1512413316925-fd4b93f31521?w=200', 'Streetwear', 'STREETWEAR & URBAN', true, '{"description": "Female model, cyber-inspired sportswear, urban decay background, glitch aesthetics."}'),
('Tariq — Hypebeast', ARRAY['Male', 'Sneakerhead', 'Loft'], 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b', 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=200', 'Streetwear', 'STREETWEAR & URBAN', true, '{"description": "Male model, hypebeast fashion, industrial loft setting, moody shadows."}'),
('Skylar — Skate Culture', ARRAY['NB', 'Skate', 'Parks'], 'https://images.unsplash.com/photo-1520635360276-79f3dbd809f6', 'https://images.unsplash.com/photo-1520635360276-79f3dbd809f6?w=200', 'Streetwear', 'STREETWEAR & URBAN', true, '{"description": "Model in skate attire, urban skatepark background, bright daylight."}'),

-- PACK 4: LUXURY & GLAM
('Sophia — Old Money', ARRAY['Luxury', 'Classic', 'Estate'], 'https://images.unsplash.com/photo-1494790108377-be9c29b29330', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200', 'Luxury', 'LUXURY & GLAM', true, '{"description": "Model in luxury evening wear, historic European estate background, soft diffused lighting."}'),
('Julian — CEO Portfolio', ARRAY['Male', 'Business', 'Penthouse'], 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200', 'Luxury', 'LUXURY & GLAM', true, '{"description": "Male model, business luxury, glass penthouse background, city skyline sunset."}'),
('Isabella — Red Carpet', ARRAY['Female', 'Glamour', 'Cannes'], 'https://images.unsplash.com/photo-1534528741775-53994a69daeb', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200', 'Luxury', 'LUXURY & GLAM', true, '{"description": "Model in glamorous gown, red carpet aesthetic, camera flashes, night setting."}'),
('Victor — Yacht Life', ARRAY['Male', 'Marine', 'Aspirational'], 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200', 'Luxury', 'LUXURY & GLAM', true, '{"description": "Male model, nautical luxury, luxury yacht deck background, ocean horizon."}'),

-- PACK 5: WELLNESS & LIFESTYLE
('Maya — Pure Wellness', ARRAY['Wellness', 'Fitness', 'Natural'], 'https://images.unsplash.com/photo-1518310383802-640c2de311b2', 'https://images.unsplash.com/photo-1518310383802-640c2de311b2?w=200', 'Lifestyle', 'WELLNESS & LIFESTYLE', true, '{"description": "Model in fitness apparel, outdoor yoga setting, morning sunlight, serene atmosphere."}'),
('Noa — Organic Living', ARRAY['Lifestyle', 'Sustainable', 'Home'], 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200', 'Lifestyle', 'WELLNESS & LIFESTYLE', true, '{"description": "Model in organic linen, minimalist eco-home background, soft morning window light."}');

-- RPC for incrementing credits
CREATE OR REPLACE FUNCTION increment_credits(user_id UUID)
RETURNS SETOF profiles AS $$
BEGIN
  RETURN QUERY
  UPDATE profiles
  SET credits_used = credits_used + 1,
      updated_at = NOW()
  WHERE id = user_id
  RETURNING *;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
