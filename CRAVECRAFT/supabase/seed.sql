-- ============================================================================
-- CraveCraft Development Seed Data
-- Note: All businesses and dishes below are clearly marked as sample data.
-- ============================================================================

-- Food Categories
INSERT INTO public.food_categories (id, name, slug, description, image_url, sort_order, is_active) VALUES
  ('11111111-1111-4111-8111-111111111101', 'Biryani', 'biryani', 'Fragrant slow-cooked dum biryanis & rice bowls', '/images/dishes/chicken-biryani.jpg', 1, TRUE),
  ('11111111-1111-4111-8111-111111111102', 'North Indian', 'north-indian', 'Butter chicken, tandoori rotis & rich curries', '/images/dishes/butter-chicken.jpg', 2, TRUE),
  ('11111111-1111-4111-8111-111111111103', 'South Indian', 'south-indian', 'Crispy ghee dosas, fluffy idlis & medu vada', '/images/dishes/masala-dosa.jpg', 3, TRUE),
  ('11111111-1111-4111-8111-111111111108', 'Thalis', 'thalis', 'Grand Maharaja & regional wholesome thali meals', '/images/dishes/royal-thali.jpg', 4, TRUE),
  ('11111111-1111-4111-8111-111111111109', 'Millet Food', 'millet-food', 'Foxtail millet khichdi, ragi dosa & supergrain bowls', '/images/dishes/millet-bowl.jpg', 5, TRUE),
  ('11111111-1111-4111-8111-111111111110', 'Samosa & Chaat', 'samosa-chaat', 'Crispy Punjabi samosas, chaat & evening snacks', '/images/dishes/samosa.jpg', 6, TRUE),
  ('11111111-1111-4111-8111-111111111104', 'Fast Food & Pizza', 'pizza-burgers', 'Wood-fired pizzas, smash burgers & street favorites', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80', 7, TRUE),
  ('11111111-1111-4111-8111-111111111106', 'Chinese & Momos', 'chinese-asian', 'Steamed momos, wok-tossed noodles & Manchurian', 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80', 8, TRUE),
  ('11111111-1111-4111-8111-111111111105', 'Healthy Bowls', 'healthy-bowls', 'Protein-packed salads, quinoa bowls & wellness meals', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80', 9, TRUE),
  ('11111111-1111-4111-8111-111111111107', 'Sweets', 'sweets', 'Warm gulab jamun, kesar rasmalai & crispy jalebi', '/images/dishes/gulab-jamun.jpg', 10, TRUE),
  ('11111111-1111-4111-8111-111111111111', 'Ice Creams', 'ice-creams', 'Belgian chocolate sundaes, kulfi & mango scoops', '/images/dishes/ice-cream.jpg', 11, TRUE),
  ('11111111-1111-4111-8111-111111111112', 'Cakes', 'cakes', 'Dutch truffle cake slices, pastries & celebration cakes', '/images/dishes/chocolate-cake.jpg', 12, TRUE),
  ('11111111-1111-4111-8111-111111111113', 'Cool Drinks & Chai', 'cool-drinks', 'Alphonso mango lassi, cold coffee & masala chai', '/images/dishes/mango-lassi.jpg', 13, TRUE)
ON CONFLICT (slug) DO NOTHING;

-- Sample Restaurants
INSERT INTO public.restaurants (id, name, slug, description, cuisines, address, city, area, phone, image_url, banner_url, rating, review_count, delivery_time_mins, is_veg_only, is_approved, is_open, is_demo, latitude, longitude) VALUES
  (
    '22222222-2222-4222-8222-222222222201',
    'SpiceCraft Kitchen',
    'demo-spicecraft-kitchen',
    'Signature restaurant serving authentic Hyderabadi biryanis, charcoal kebabs, and affordable everyday meals.',
    ARRAY['Biryani', 'North Indian', 'Kebabs'],
    'Road No. 12, Banjara Hills',
    'Hyderabad',
    'Banjara Hills',
    '+91 98000 11001',
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
    4.6, 420, 26, FALSE, TRUE, TRUE, TRUE, 17.4126, 78.4482
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    'GreenBowl Bistro',
    'demo-greenbowl-bistro',
    '100% pure vegetarian specialty kitchen focused on wholesome bowls, millet khichdi, and fresh salads.',
    ARRAY['Healthy Bowls', 'South Indian', 'Salads'],
    '18 12th Main, Koramangala 4th Block',
    'Bengaluru',
    'Koramangala',
    '+91 98000 11002',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1200&q=80',
    4.7, 315, 22, TRUE, TRUE, TRUE, TRUE, 12.9352, 77.6245
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    'Dosa & Filter Co.',
    'demo-dosa-filter-co',
    'South Indian tiffin house famous for crispy ghee roast dosas, medu vada, and mini meals under ₹99.',
    ARRAY['South Indian', 'Tiffin', 'Beverages'],
    '7 Usman Road, T. Nagar',
    'Chennai',
    'T. Nagar',
    '+91 98000 11003',
    'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1200&q=80',
    4.5, 510, 20, TRUE, TRUE, TRUE, TRUE, 13.0418, 80.2341
  ),
  (
    '22222222-2222-4222-8222-222222222204',
    'Urban Crust & Grill',
    'demo-urban-crust-grill',
    'Casual neighborhood diner crafting stone-baked pizzas, crispy peri-peri chicken burgers, and combo boxes.',
    ARRAY['Pizza & Burgers', 'Fast Food', 'Desserts'],
    '105 Hill Road, Bandra West',
    'Mumbai',
    'Bandra West',
    '+91 98000 11004',
    'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=1200&q=80',
    4.4, 280, 28, FALSE, TRUE, TRUE, TRUE, 19.0596, 72.8295
  ),
  (
    '22222222-2222-4222-8222-222222222205',
    'WokExpress Asia',
    'demo-wokexpress-asia',
    'Pan-Asian kitchen offering steamed momos, chilli garlic noodles, and budget wok bowls.',
    ARRAY['Chinese & Asian', 'Momos', 'Noodles'],
    '54 Outer Circle, Connaught Place',
    'Delhi NCR',
    'Connaught Place',
    '+91 98000 11005',
    'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1200&q=80',
    4.3, 195, 25, FALSE, TRUE, TRUE, TRUE, 28.6315, 77.2167
  ),
  (
    '22222222-2222-4222-8222-222222222206', 'Bengal Kathi & Curry', 'demo-bengal-kathi-curry',
    'Kolkata street-style kathi rolls, Kolkata dum biryani, and mishti classics.',
    ARRAY['Biryani', 'North Indian', 'Rolls'], '29 Park Street', 'Kolkata', 'Park Street', '+91 98000 11006',
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80', NULL,
    4.6, 310, 24, FALSE, TRUE, TRUE, TRUE, 22.5513, 88.3527
  ),
  (
    '22222222-2222-4222-8222-222222222207', 'Deccan Misal & Thali', 'demo-deccan-misal-thali',
    'Pune favorites: spicy Kolhapuri misal pav, sabudana khichdi, and Maharashtrian thalis.',
    ARRAY['North Indian', 'Healthy Bowls', 'Street Food'], '14 Lane 6, Koregaon Park', 'Pune', 'Koregaon Park', '+91 98000 11007',
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80', NULL,
    4.5, 240, 21, TRUE, TRUE, TRUE, TRUE, 18.5362, 73.8940
  ),
  (
    '22222222-2222-4222-8222-222222222208', 'Kathiyawadi Rasoi', 'demo-kathiyawadi-rasoi',
    'Ahmedabad pure-veg Gujarati thalis, dhokla combos, and buttermilk.',
    ARRAY['North Indian', 'Healthy Bowls'], '88 SG Highway', 'Ahmedabad', 'SG Highway', '+91 98000 11008',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80', NULL,
    4.7, 275, 23, TRUE, TRUE, TRUE, TRUE, 23.0300, 72.5100
  ),
  (
    '22222222-2222-4222-8222-222222222209', 'PinkCity Dal Baati', 'demo-pinkcity-dal-baati',
    'Jaipur royal Rajasthani dal baati churma, kachori combos, and lassi.',
    ARRAY['North Indian', 'Desserts & Drinks'], '21 MI Road', 'Jaipur', 'MI Road', '+91 98000 11009',
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80', NULL,
    4.6, 190, 25, TRUE, TRUE, TRUE, TRUE, 26.9157, 75.8050
  ),
  (
    '22222222-2222-4222-8222-222222222210', 'Malabar Spice Co.', 'demo-malabar-spice-co',
    'Kochi Malabar chicken biryani, flaky parotta combos, and appam stew.',
    ARRAY['South Indian', 'Biryani'], '11 Princess Street, Fort Kochi', 'Kochi', 'Fort Kochi', '+91 98000 11010',
    'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=80', NULL,
    4.7, 225, 22, FALSE, TRUE, TRUE, TRUE, 9.9658, 76.2421
  ),
  (
    '22222222-2222-4222-8222-222222222211', 'Punjabi Tandoor Hub', 'demo-punjabi-tandoor-hub',
    'Chandigarh charcoal butter chicken, Amritsari kulcha, and lassi.',
    ARRAY['North Indian', 'Kebabs'], 'SCO 45, Sector 17', 'Chandigarh', 'Sector 17', '+91 98000 11011',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80', NULL,
    4.6, 260, 24, FALSE, TRUE, TRUE, TRUE, 30.7415, 76.7830
  ),
  (
    '22222222-2222-4222-8222-222222222212', 'Awadh Dum Darbar', 'demo-awadh-dum-darbar',
    'Lucknowi galouti kebab wraps, Awadhi biryani, and shahi tukda.',
    ARRAY['Biryani', 'North Indian'], '19 Mahatma Gandhi Marg, Hazratganj', 'Lucknow', 'Hazratganj', '+91 98000 11012',
    'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=900&q=80', NULL,
    4.8, 310, 26, FALSE, TRUE, TRUE, TRUE, 26.8467, 80.9462
  ),
  (
    '22222222-2222-4222-8222-222222222213', 'Malwa Poha & Chaat', 'demo-malwa-poha-chaat',
    'Indore signature Indori poha, dal bafla, and budget snacks under ₹99.',
    ARRAY['North Indian', 'Healthy Bowls'], '62 Vijay Nagar Square', 'Indore', 'Vijay Nagar', '+91 98000 11013',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80', NULL,
    4.5, 185, 19, TRUE, TRUE, TRUE, TRUE, 22.7533, 75.8937
  ),
  (
    '22222222-2222-4222-8222-222222222214', 'Kalinga Spice Kitchen', 'demo-kalinga-spice-kitchen',
    'Bhubaneswar Odia dalma rice bowls, chhena poda desserts, and thalis.',
    ARRAY['North Indian', 'Desserts & Drinks'], '33 KIIT Road, Patia', 'Bhubaneswar', 'Patia', '+91 98000 11014',
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80', NULL,
    4.4, 140, 24, FALSE, TRUE, TRUE, TRUE, 20.3533, 85.8266
  ),
  (
    '22222222-2222-4222-8222-222222222215', 'Brahmaputra Momos & Bowls', 'demo-brahmaputra-momos-bowls',
    'Guwahati Himalayan steamed momos, thukpa, and North-East rice bowls.',
    ARRAY['Chinese & Asian', 'Healthy Bowls'], '76 GS Road, Christian Basti', 'Guwahati', 'GS Road', '+91 98000 11015',
    'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=900&q=80', NULL,
    4.6, 165, 23, FALSE, TRUE, TRUE, TRUE, 26.1584, 91.7734
  ),
  (
    '22222222-2222-4222-8222-222222222216', 'Konkan Shack & Grill', 'demo-konkan-shack-grill',
    'Goa coastal cafreal wraps, wood-fired pizzas, and bebinca desserts.',
    ARRAY['Pizza & Burgers', 'Desserts & Drinks'], '12 18th June Road, Panaji', 'Goa', 'Panaji', '+91 98000 11016',
    'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80', NULL,
    4.5, 210, 27, FALSE, TRUE, TRUE, TRUE, 15.4909, 73.8278
  ),
  (
    '22222222-2222-4222-8222-222222222217', 'Vizag Coastal Tiffin', 'demo-vizag-coastal-tiffin',
    'Visakhapatnam Andhra pesarattu dosa, spicy gongura biryani, and meals.',
    ARRAY['South Indian', 'Biryani'], '9 Beach Road, RK Beach', 'Visakhapatnam', 'Beach Road', '+91 98000 11017',
    'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=900&q=80', NULL,
    4.5, 175, 22, FALSE, TRUE, TRUE, TRUE, 17.7143, 83.3236
  ),
  (
    '22222222-2222-4222-8222-222222222218', 'Magadh Litti & Thali', 'demo-magadh-litti-thali',
    'Patna authentic ghee litti chokha, Bihari paneer meals, and sattu coolers.',
    ARRAY['North Indian', 'Healthy Bowls'], '41 Boring Road Crossing', 'Patna', 'Boring Road', '+91 98000 11018',
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80', NULL,
    4.6, 155, 23, TRUE, TRUE, TRUE, TRUE, 25.6150, 85.1150
  ),
  (
    '22222222-2222-4222-8222-222222222219', 'Rayalaseema Spice & Biryani', 'demo-rayalaseema-spice-biryani-kadapa',
    'Kadapa specialty kitchen famous for Rayalaseema ragi sangati, natu kodi curries, and dum biryani.',
    ARRAY['Biryani', 'South Indian', 'North Indian'], '15 Seven Roads Circle', 'Kadapa', 'Seven Roads', '+91 98000 11019',
    '/images/dishes/chicken-biryani.jpg', NULL,
    4.7, 290, 22, FALSE, TRUE, TRUE, TRUE, 14.4673, 78.8242
  ),
  (
    '22222222-2222-4222-8222-222222222220', 'Kadapa Tiffin & Millet House', 'demo-kadapa-tiffin-millet-house',
    'Pure veg Kadapa favorite serving erra karam ghee dosa, millet pongal, idli vada, and Andhra meals thali.',
    ARRAY['South Indian', 'Millet Food', 'Thalis'], '42 Yerramukkapalli Main Road', 'Kadapa', 'Yerramukkapalli', '+91 98000 11020',
    '/images/dishes/masala-dosa.jpg', NULL,
    4.8, 340, 19, TRUE, TRUE, TRUE, TRUE, 14.4741, 78.8285
  ),
  (
    '22222222-2222-4222-8222-222222222221', 'Seven Roads Fast Food & Momos', 'demo-seven-roads-fast-food-momos-kadapa',
    'Kadapa evening hangout for hot samosas, peri-peri burgers, wood-fired pizza, and Schezwan momos.',
    ARRAY['Fast Food & Pizza', 'Chinese & Momos', 'Samosa & Chaat'], '88 Nagarajupeta Cross', 'Kadapa', 'Nagarajupeta', '+91 98000 11021',
    '/images/dishes/samosa.jpg', NULL,
    4.5, 215, 24, FALSE, TRUE, TRUE, TRUE, 14.4622, 78.8211
  ),
  (
    '22222222-2222-4222-8222-222222222222', 'Penna Sweets, Cakes & Cool Drinks', 'demo-penna-sweets-cakes-cool-drinks-kadapa',
    'Kadapa dessert & cool drinks parlour offering rasmalai, mango lassi, cold coffee, ice cream sundaes, and cakes.',
    ARRAY['Sweets', 'Ice Creams', 'Cakes', 'Cool Drinks & Chai'], '24 RIMS Road', 'Kadapa', 'RIMS Road', '+91 98000 11022',
    '/images/dishes/chocolate-cake.jpg', NULL,
    4.7, 265, 20, FALSE, TRUE, TRUE, TRUE, 14.4802, 78.8145
  ),
  (
    '22222222-2222-4222-8222-222222222223', '00000000-0000-4000-8000-000000000004', 'Jagadamba Royal Biryani & Fry Piece', 'jagadamba-royal-biryani-vizag',
    'Visakhapatnam favorite famous for Bamboo Chicken Biryani, Raju Gari Kodi Pulao, and ghee sweets.',
    ARRAY['Biryani', 'North Indian', 'Sweets'], '14-2-91 Jagadamba Main Road', 'Visakhapatnam', 'Jagadamba Junction', '+91 98000 11023',
    '/images/dishes/chicken-biryani.jpg', NULL,
    4.8, 410, 24, FALSE, TRUE, TRUE, FALSE, 17.7115, 83.2981
  ),
  (
    '22222222-2222-4222-8222-222222222224', '00000000-0000-4000-8000-000000000004', 'MVP Millet & Tiffin Express', 'mvp-millet-tiffin-express-vizag',
    'Pure veg Vizag tiffin kitchen serving ragi dosa, Andhra meals thali, and filter coffee.',
    ARRAY['South Indian', 'Millet Food', 'Thalis'], 'Sector 5, MVP Double Road', 'Visakhapatnam', 'MVP Colony', '+91 98000 11024',
    '/images/dishes/masala-dosa.jpg', NULL,
    4.7, 280, 19, TRUE, TRUE, TRUE, FALSE, 17.7418, 83.3324
  ),
  (
    '22222222-2222-4222-8222-222222222225', '00000000-0000-4000-8000-000000000004', 'Bezawada Spice & Avakaya Kitchen', 'bezawada-spice-avakaya-vijayawada',
    'Iconic Vijayawada kitchen famous for boneless chicken pulao, gongura mutton masala, and avakaya meals.',
    ARRAY['Biryani', 'South Indian', 'North Indian'], '40-5-12 Bandar Road, Labbipet', 'Vijayawada', 'MG Road', '+91 98000 11025',
    '/images/dishes/chicken-biryani.jpg', NULL,
    4.8, 520, 23, FALSE, TRUE, TRUE, FALSE, 16.5062, 80.648
  ),
  (
    '22222222-2222-4222-8222-222222222226', '00000000-0000-4000-8000-000000000004', 'Kanaka Durga Pure Veg Tiffins & Meals', 'kanaka-durga-veg-vijayawada',
    'Vijayawada pure vegetarian dining for crispy pesarattu, punugulu chaat, and banana-leaf meals.',
    ARRAY['South Indian', 'Thalis', 'Samosa & Chaat'], '28 Benz Circle Flyover Service Road', 'Vijayawada', 'Benz Circle', '+91 98000 11026',
    '/images/dishes/royal-thali.jpg', NULL,
    4.7, 390, 20, TRUE, TRUE, TRUE, FALSE, 16.4971, 80.6531
  ),
  (
    '22222222-2222-4222-8222-222222222227', '00000000-0000-4000-8000-000000000004', 'Governorpet Sweets & Cold Parlour', 'governorpet-sweets-vijayawada',
    'Beloved Vijayawada mithai, cakes, Belgian sundaes, and chilled Alphonso mango lassi destination.',
    ARRAY['Sweets', 'Ice Creams', 'Cakes', 'Cool Drinks & Chai'], '11 Eluru Road, Governorpet', 'Vijayawada', 'Governorpet', '+91 98000 11027',
    '/images/dishes/rasmalai.jpg', NULL,
    4.9, 310, 18, FALSE, TRUE, TRUE, FALSE, 16.5131, 80.6311
  ),
  (
    '22222222-2222-4222-8222-222222222228', '00000000-0000-4000-8000-000000000004', 'Sapthagiri Pure Veg Bhavan', 'sapthagiri-pure-veg-tirupati',
    'Devotee-favorite Tirupati pure veg kitchen serving ghee pongal, idli vada, and Andhra temple meals.',
    ARRAY['South Indian', 'Thalis', 'Sweets'], '102 Tirumala Bypass Road', 'Tirupati', 'Tirumala Bypass', '+91 98000 11028',
    '/images/dishes/idli-vada.jpg', NULL,
    4.8, 610, 18, TRUE, TRUE, TRUE, FALSE, 13.6288, 79.4192
  ),
  (
    '22222222-2222-4222-8222-222222222229', '00000000-0000-4000-8000-000000000004', 'Rayala Grand Biryani & Kebabs', 'rayala-grand-biryani-tirupati',
    'Tirupati hotspot for smoky dum chicken biryani, pepper tikka bowls, and cold coffee.',
    ARRAY['Biryani', 'North Indian', 'Cool Drinks & Chai'], '45 AIR Bypass Road, Korlagunta', 'Tirupati', 'Korlagunta', '+91 98000 11029',
    '/images/dishes/butter-chicken.jpg', NULL,
    4.6, 295, 24, FALSE, TRUE, TRUE, FALSE, 13.6215, 79.4271
  ),
  (
    '22222222-2222-4222-8222-222222222230', '00000000-0000-4000-8000-000000000004', 'Guntur Mirchi & Gongura Darbar', 'guntur-mirchi-gongura-darbar',
    'Authentic fiery Guntur chilli gongura chicken biryani, karam dosa, and ragi mudde meals.',
    ARRAY['Biryani', 'South Indian', 'Millet Food'], '4th Lane, Brodipet Main Road', 'Guntur', 'Brodipet', '+91 98000 11030',
    '/images/dishes/chicken-biryani.jpg', NULL,
    4.8, 380, 22, FALSE, TRUE, TRUE, FALSE, 16.3067, 80.4365
  ),
  (
    '22222222-2222-4222-8222-222222222231', '00000000-0000-4000-8000-000000000004', 'Arundelpet Veg & Chaats', 'arundelpet-veg-chaats-guntur',
    'Evening Guntur street food haven for crispy samosas, healthy millet bowls, and gulab jamun.',
    ARRAY['Samosa & Chaat', 'Millet Food', 'Sweets'], '7th Cross, Arundelpet', 'Guntur', 'Arundelpet', '+91 98000 11031',
    '/images/dishes/samosa.jpg', NULL,
    4.6, 215, 20, TRUE, TRUE, TRUE, FALSE, 16.3041, 80.4412
  ),
  (
    '22222222-2222-4222-8222-222222222232', '00000000-0000-4000-8000-000000000004', 'Godavari Rose Milk & Ruchulu', 'godavari-rose-milk-ruchulu-rajahmundry',
    'Rajahmundry landmark famous for Godavari chicken fry biryani, Atreyapuram sweets & chilled coolers.',
    ARRAY['Biryani', 'Sweets', 'Cool Drinks & Chai'], '22 Main Road, Danavaipeta', 'Rajahmundry', 'Danavaipeta', '+91 98000 11032',
    '/images/dishes/mango-lassi.jpg', NULL,
    4.8, 330, 21, FALSE, TRUE, TRUE, FALSE, 17.0005, 81.804
  ),
  (
    '22222222-2222-4222-8222-222222222233', '00000000-0000-4000-8000-000000000004', 'Kambala Tank Tiffin & Millet Cafe', 'kambala-tank-tiffin-rajahmundry',
    'Pure veg Godavari tiffin cafe offering korra millet idli, ghee pesarattu, and homestyle Andhra thalis.',
    ARRAY['South Indian', 'Millet Food', 'Thalis'], '9 Tilak Road, Kambala Tank', 'Rajahmundry', 'Tilak Road', '+91 98000 11033',
    '/images/dishes/millet-bowl.jpg', NULL,
    4.7, 195, 19, TRUE, TRUE, TRUE, FALSE, 17.0049, 81.7892
  ),
  (
    '22222222-2222-4222-8222-222222222234', '00000000-0000-4000-8000-000000000004', 'Kakinada Subbayya Mess & Kaja House', 'kakinada-subbayya-mess-kaja',
    'Famous Kakinada vegetarian banana-leaf hospitality paired with khoya sweets and ice creams.',
    ARRAY['Thalis', 'Sweets', 'Ice Creams'], '18 Bhanugudi Junction', 'Kakinada', 'Bhanugudi Junction', '+91 98000 11034',
    '/images/dishes/royal-thali.jpg', NULL,
    4.9, 440, 21, TRUE, TRUE, TRUE, FALSE, 16.9891, 82.2475
  ),
  (
    '22222222-2222-4222-8222-222222222235', '00000000-0000-4000-8000-000000000004', 'Sarpavaram Coastal Biryani & Rolls', 'sarpavaram-coastal-biryani-kakinada',
    'Kakinada favorite for spicy fry-piece biryani, wok noodles, steamed momos & cold coffee.',
    ARRAY['Biryani', 'Chinese & Momos', 'Cool Drinks & Chai'], '64 ADB Road, Sarpavaram Junction', 'Kakinada', 'Sarpavaram', '+91 98000 11035',
    '/images/dishes/chicken-biryani.jpg', NULL,
    4.6, 225, 24, FALSE, TRUE, TRUE, FALSE, 17.0072, 82.2408
  ),
  (
    '22222222-2222-4222-8222-222222222236', '00000000-0000-4000-8000-000000000004', 'Nellore Spice & Coastal Kitchen', 'nellore-spice-coastal-kitchen',
    'Authentic Nellore spicy chicken fry biryani, ghee karam idlis & pepper chicken bowls.',
    ARRAY['Biryani', 'North Indian', 'South Indian'], '31 Magunta Layout Main Road', 'Nellore', 'Magunta Layout', '+91 98000 11036',
    '/images/dishes/butter-chicken.jpg', NULL,
    4.7, 270, 23, FALSE, TRUE, TRUE, FALSE, 14.4426, 79.9865
  ),
  (
    '22222222-2222-4222-8222-222222222237', '00000000-0000-4000-8000-000000000004', 'Trunk Road Sweets & Tiffin Palace', 'trunk-road-sweets-tiffin-nellore',
    'Pure veg Nellore heritage kitchen for ghee karam dosa, Andhra meals & warm gulab jamun.',
    ARRAY['South Indian', 'Thalis', 'Sweets'], '12 Gandhi Bomma Center, Trunk Road', 'Nellore', 'Trunk Road', '+91 98000 11037',
    '/images/dishes/gulab-jamun.jpg', NULL,
    4.6, 190, 20, TRUE, TRUE, TRUE, FALSE, 14.4494, 79.9882
  ),
  (
    '22222222-2222-4222-8222-222222222238', '00000000-0000-4000-8000-000000000004', 'Konda Reddy Fort Spice House', 'konda-reddy-fort-spice-kurnool',
    'Kurnool classic serving Rayalaseema ragi sangati, uggani-karam dosa, and dum biryani.',
    ARRAY['Biryani', 'Millet Food', 'South Indian'], '55 Nandyal Checkpost Road', 'Kurnool', 'Nandyal Checkpost', '+91 98000 11038',
    '/images/dishes/chicken-biryani.jpg', NULL,
    4.7, 260, 22, FALSE, TRUE, TRUE, FALSE, 15.8281, 78.0373
  ),
  (
    '22222222-2222-4222-8222-222222222239', '00000000-0000-4000-8000-000000000004', 'Ballari Chowrasta Fast Food & Bakery', 'ballari-chowrasta-bakery-kurnool',
    'Kurnool youth hangout for peri-peri chicken burgers, Margherita pizzas, and Dutch truffle cakes.',
    ARRAY['Fast Food & Pizza', 'Cakes', 'Cool Drinks & Chai'], '19 Bellary Road Circle', 'Kurnool', 'Ballari Chowrasta', '+91 98000 11039',
    '/images/dishes/chocolate-cake.jpg', NULL,
    4.5, 175, 23, FALSE, TRUE, TRUE, FALSE, 15.8211, 78.0279
  ),
  (
    '22222222-2222-4222-8222-222222222240', '00000000-0000-4000-8000-000000000004', 'Anantapur Royal Ruchulu', 'anantapur-royal-ruchulu',
    'Anantapur pride serving ragi mudde natu kodi masala, ghee idli vada, and spicy biryani.',
    ARRAY['Biryani', 'Millet Food', 'South Indian'], '82 Subhash Road, Saptagiri Circle', 'Anantapur', 'Saptagiri Circle', '+91 98000 11040',
    '/images/dishes/masala-dosa.jpg', NULL,
    4.7, 245, 21, FALSE, TRUE, TRUE, FALSE, 14.6819, 77.6006
  ),
  (
    '22222222-2222-4222-8222-222222222241', '00000000-0000-4000-8000-000000000004', 'Apsara Circle Grand Mess & Thali', 'apsara-circle-grand-mess-kadapa',
    'Kadapa all-day mess famous for gongura chicken pulao, Andhra banana-leaf meals & foxtail millet upma.',
    ARRAY['Thalis', 'Biryani', 'Millet Food'], '17 Apsara Circle, Kadapa', 'Kadapa', 'Apsara Circle', '+91 98000 11041',
    '/images/dishes/royal-thali.jpg', NULL,
    4.8, 280, 20, FALSE, TRUE, TRUE, FALSE, 14.4685, 78.8261
  ),
  (
    '22222222-2222-4222-8222-222222222242', '00000000-0000-4000-8000-000000000004', 'Proddatur Khova & Royal Biryani Palace', 'proddatur-khova-biryani-kadapa',
    'Famous Kadapa-Proddatur kitchen known for rich khoya gulab jamun, saffron dum biryani, and mango lassi.',
    ARRAY['Sweets', 'Biryani', 'Cool Drinks & Chai'], '29 Proddatur Main Road, Kadapa', 'Kadapa', 'Proddatur Road', '+91 98000 11042',
    '/images/dishes/gulab-jamun.jpg', NULL,
    4.8, 255, 21, FALSE, TRUE, TRUE, FALSE, 14.4762, 78.8091
  ),
  (
    '22222222-2222-4222-8222-222222222243', '00000000-0000-4000-8000-000000000002', 'Paradise & Bawarchi Heritage Dum', 'paradise-bawarchi-heritage-hyderabad',
    'Iconic Hyderabad-Secunderabad heritage kitchen for saffron dum biryani, butter chicken & double ka meetha.',
    ARRAY['Biryani', 'North Indian', 'Sweets'], '110 SD Road, Secunderabad', 'Hyderabad', 'Secunderabad', '+91 98000 11043',
    '/images/dishes/chicken-biryani.jpg', NULL,
    4.9, 920, 25, FALSE, TRUE, TRUE, FALSE, 17.4416, 78.4872
  ),
  (
    '22222222-2222-4222-8222-222222222244', '00000000-0000-4000-8000-000000000002', 'Charminar Irani Chai & Bakery', 'charminar-irani-chai-jubilee-hills',
    'Hyderabad all-time favorite for Irani masala chai, crispy onion samosas, rasmalai & truffle pastry.',
    ARRAY['Cool Drinks & Chai', 'Cakes', 'Samosa & Chaat', 'Sweets'], 'Road No. 36, Jubilee Hills', 'Hyderabad', 'Jubilee Hills', '+91 98000 11044',
    '/images/dishes/beverages.jpg', NULL,
    4.8, 640, 19, FALSE, TRUE, TRUE, FALSE, 17.4319, 78.4071
  ),
  (
    '22222222-2222-4222-8222-222222222245', '00000000-0000-4000-8000-000000000002', 'Gachibowli Millet & Wellness Kitchen', 'gachibowli-millet-wellness-hyderabad',
    'IT-corridor healthy kitchen in Hyderabad serving ragi dosa, quinoa millet bowls, and steamed veg dishes.',
    ARRAY['Millet Food', 'Healthy Bowls', 'South Indian'], 'Financial District Main Road, Gachibowli', 'Hyderabad', 'Gachibowli', '+91 98000 11045',
    '/images/dishes/millet-bowl.jpg', NULL,
    4.7, 415, 21, TRUE, TRUE, TRUE, FALSE, 17.4401, 78.3489
  ),
  (
    '22222222-2222-4222-8222-222222222246', '00000000-0000-4000-8000-000000000004', 'Madhapur Telangana Spice Mess', 'madhapur-telangana-spice-hyderabad',
    'Authentic Telangana spicy chicken curry bowls, Maharaja veg thalis, and cold sundaes in HITEC City.',
    ARRAY['Thalis', 'North Indian', 'Ice Creams'], 'Image Hospital Road, Madhapur', 'Hyderabad', 'Madhapur', '+91 98000 11046',
    '/images/dishes/royal-thali.jpg', NULL,
    4.7, 485, 22, FALSE, TRUE, TRUE, FALSE, 17.4483, 78.3915
  ),
  (
    '22222222-2222-4222-8222-222222222247', '00000000-0000-4000-8000-000000000004', 'Kakatiya Royal Spice & Biryani', 'kakatiya-royal-spice-warangal',
    'Warangal''s top-rated kitchen serving Telangana spicy kodi pulao, regional veg thalis, and warm sweets.',
    ARRAY['Biryani', 'Thalis', 'Sweets'], '7-1-245 Hanamkonda Chowrasta', 'Warangal', 'Hanamkonda', '+91 98000 11047',
    '/images/dishes/chicken-biryani.jpg', NULL,
    4.8, 360, 22, FALSE, TRUE, TRUE, FALSE, 18.0072, 79.5582
  ),
  (
    '22222222-2222-4222-8222-222222222248', '00000000-0000-4000-8000-000000000004', 'Kazipet Tiffins, Momos & Cafe', 'kazipet-tiffins-momos-warangal',
    'Popular Warangal student & family stop for ghee masala dosa, Schezwan momos, and masala chai.',
    ARRAY['South Indian', 'Chinese & Momos', 'Cool Drinks & Chai'], 'Station Road, Kazipet', 'Warangal', 'Kazipet', '+91 98000 11048',
    '/images/dishes/masala-dosa.jpg', NULL,
    4.6, 240, 20, FALSE, TRUE, TRUE, FALSE, 17.9784, 79.5112
  ),
  (
    '22222222-2222-4222-8222-222222222249', '00000000-0000-4000-8000-000000000004', 'Indur Telangana Dhaba & Biryani', 'indur-telangana-dhaba-nizamabad',
    'Nizamabad''s iconic family dhaba serving Hyderabadi-Telangana chicken biryani, butter chicken & veg thali.',
    ARRAY['Biryani', 'North Indian', 'Thalis'], '18 Khaleelwadi Main Road', 'Nizamabad', 'Khaleelwadi', '+91 98000 11049',
    '/images/dishes/butter-chicken.jpg', NULL,
    4.7, 280, 23, FALSE, TRUE, TRUE, FALSE, 18.6725, 78.0941
  ),
  (
    '22222222-2222-4222-8222-222222222250', '00000000-0000-4000-8000-000000000004', 'Subhash Nagar Sweets & Chaat', 'subhash-nagar-sweets-nizamabad',
    'Pure veg Nizamabad destination for hot samosa chaat, saffron rasmalai, and Alphonso mango lassi.',
    ARRAY['Samosa & Chaat', 'Sweets', 'Cool Drinks & Chai'], '5-6-88 Subhash Nagar Road', 'Nizamabad', 'Subhash Nagar', '+91 98000 11050',
    '/images/dishes/samosa.jpg', NULL,
    4.6, 190, 19, TRUE, TRUE, TRUE, FALSE, 18.6789, 78.1004
  ),
  (
    '22222222-2222-4222-8222-222222222251', '00000000-0000-4000-8000-000000000004', 'Manair Riverview Spice Kitchen', 'manair-riverview-karimnagar',
    'Karimnagar specialty kitchen serving Telangana baghara chicken, crispy ghee dosa & dum biryani.',
    ARRAY['Biryani', 'North Indian', 'South Indian'], '33 Tower Circle Road, Karimnagar', 'Karimnagar', 'Tower Circle', '+91 98000 11051',
    '/images/dishes/chicken-biryani.jpg', NULL,
    4.7, 265, 22, FALSE, TRUE, TRUE, FALSE, 18.4386, 79.1288
  ),
  (
    '22222222-2222-4222-8222-222222222252', '00000000-0000-4000-8000-000000000004', 'Kothirampur Bakery & Ice Creams', 'kothirampur-bakery-karimnagar',
    'Karimnagar dessert & fast-food parlour serving truffle cake slices, Belgian sundaes, and burgers.',
    ARRAY['Cakes', 'Ice Creams', 'Fast Food & Pizza'], '9-4-12 Kothirampur Main Road', 'Karimnagar', 'Kothirampur', '+91 98000 11052',
    '/images/dishes/ice-cream.jpg', NULL,
    4.8, 210, 20, FALSE, TRUE, TRUE, FALSE, 18.4421, 79.1394
  ),
  (
    '22222222-2222-4222-8222-222222222253', '00000000-0000-4000-8000-000000000004', 'Lakaram Lake Biryani & Meals', 'lakaram-lake-biryani-khammam',
    'Khammam lakeside restaurant serving spicy natu chicken biryani, egg biryani, and Andhra-Telangana thalis.',
    ARRAY['Biryani', 'Thalis', 'North Indian'], '41 Wyra Road, Near Lakaram Tank', 'Khammam', 'Wyra Road', '+91 98000 11053',
    '/images/dishes/chicken-biryani.jpg', NULL,
    4.7, 230, 22, FALSE, TRUE, TRUE, FALSE, 17.2473, 80.1514
  ),
  (
    '22222222-2222-4222-8222-222222222254', '00000000-0000-4000-8000-000000000004', 'Deccan Gateway Hotel & Tiffins', 'deccan-gateway-nalgonda',
    'Nalgonda highway-favorite hotel offering crispy masala dosa, millet pongal bowls, and chicken tikka meals.',
    ARRAY['South Indian', 'Millet Food', 'North Indian'], '14 Clock Tower Circle, Nalgonda', 'Nalgonda', 'Clock Tower', '+91 98000 11054',
    '/images/dishes/idli-vada.jpg', NULL,
    4.6, 185, 21, FALSE, TRUE, TRUE, FALSE, 17.0575, 79.2684
  )
ON CONFLICT (slug) DO NOTHING;

-- Sample Food Items (prices in integer paise)
INSERT INTO public.food_items (id, restaurant_id, category_id, name, slug, description, image_url, dietary_type, original_price_paise, selling_price_paise, tax_rate_bps, ingredients, spice_level, calories, servings, rating, review_count, order_count, is_available, is_trending, is_recommended, is_demo) VALUES
  (
    '33333333-3333-4333-8333-333333333301',
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111101',
    'Hyderabadi Chicken Dum Biryani (Mini)',
    'hyderabadi-chicken-dum-biryani-mini',
    'Aromatic basmati rice slow-cooked with spiced chicken, saffron, and mint raita.',
    'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
    'non_veg', 16900, 11900, 500, ARRAY['basmati rice', 'chicken', 'saffron', 'mint', 'spices'], 'spicy', 540, 1, 4.7, 240, 980, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111101',
    'Budget Egg Masala Biryani',
    'budget-egg-masala-biryani',
    'Flavorful dum rice layered with two masala-roasted eggs and caramelized onions.',
    'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80',
    'egg', 12900, 8900, 500, ARRAY['basmati rice', 'egg', 'onion', 'garam masala'], 'medium', 480, 1, 4.5, 165, 740, TRUE, TRUE, FALSE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333303',
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111102',
    'Spicy Pepper Chicken Tikka Bowl',
    'spicy-pepper-chicken-tikka-bowl',
    'Char-grilled spicy chicken tikka chunks served over jeera rice with mint chutney.',
    'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80',
    'non_veg', 19900, 13900, 500, ARRAY['chicken', 'black pepper', 'yogurt', 'jeera rice'], 'spicy', 510, 1, 4.6, 130, 520, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333304',
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111102',
    'Royal North Indian Dinner for Two',
    'royal-north-indian-dinner-for-two',
    'Paneer butter masala, dal makhani, 4 butter naans, jeera rice & 2 gulab jamuns.',
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
    'veg', 39900, 27900, 500, ARRAY['paneer', 'black lentils', 'naan', 'butter', 'rice'], 'mild', 1120, 2, 4.8, 190, 610, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333305',
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111105',
    'Quinoa & Roasted Paneer Protein Bowl',
    'quinoa-roasted-paneer-protein-bowl',
    'High-protein quinoa, herb-grilled paneer, chickpeas, avocado & lemon tahini dressing.',
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    'veg', 18900, 13900, 500, ARRAY['quinoa', 'paneer', 'chickpeas', 'spinach', 'tahini'], 'mild', 410, 1, 4.8, 210, 690, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333306',
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111105',
    'Millet & Sprouts Wellness Khichdi',
    'millet-sprouts-wellness-khichdi',
    'Warm comforting foxtail millet khichdi with moong sprouts, roasted cumin & curd.',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
    'veg', 12900, 9500, 500, ARRAY['foxtail millet', 'moong sprouts', 'cumin', 'curd'], 'mild', 340, 1, 4.6, 118, 430, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333307',
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111103',
    'Classic Ghee Masala Dosa',
    'classic-ghee-masala-dosa',
    'Golden crisp dosa roasted in pure ghee, stuffed with spiced potato masala & 3 chutneys.',
    'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80',
    'veg', 10900, 7900, 500, ARRAY['rice batter', 'ghee', 'potato', 'coconut chutney', 'sambar'], 'mild', 390, 1, 4.7, 340, 1250, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333308',
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111103',
    'Idli Vada Breakfast Combo',
    'idli-vada-breakfast-combo',
    '3 fluffy steamed idlis and 1 crispy medu vada served with hot tiffin sambar.',
    'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80',
    'veg', 8900, 6500, 500, ARRAY['idli', 'urad dal', 'sambar', 'chutney'], 'mild', 310, 1, 4.5, 215, 890, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333309',
    '22222222-2222-4222-8222-222222222204',
    '11111111-1111-4111-8111-111111111104',
    'Peri-Peri Crispy Chicken Burger',
    'peri-peri-crispy-chicken-burger',
    'Crunchy buttermilk chicken fillet tossed in fiery peri-peri glaze with cheddar & slaw.',
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    'non_veg', 17900, 12900, 500, ARRAY['chicken fillet', 'brioche bun', 'peri-peri', 'cheddar'], 'spicy', 560, 1, 4.5, 178, 640, TRUE, TRUE, FALSE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333310',
    '22222222-2222-4222-8222-222222222204',
    '11111111-1111-4111-8111-111111111104',
    'Margherita & Herb Pizza (8")',
    'margherita-herb-pizza',
    'Hand-stretched crust topped with San Marzano tomato sauce, mozzarella & fresh basil.',
    'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
    'veg', 19900, 14500, 500, ARRAY['mozzarella', 'tomato sauce', 'basil', 'pizza dough'], 'mild', 610, 1, 4.4, 142, 480, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333311',
    '22222222-2222-4222-8222-222222222205',
    '11111111-1111-4111-8111-111111111106',
    'Steamed Veg Momos (8 Pcs)',
    'steamed-veg-momos',
    'Delicate Himalayan dumplings stuffed with cabbage, carrot & ginger, with fiery red dip.',
    'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80',
    'veg', 11900, 8500, 500, ARRAY['cabbage', 'carrot', 'ginger', 'garlic chutney'], 'spicy', 290, 1, 4.4, 155, 580, TRUE, TRUE, FALSE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333312',
    '22222222-2222-4222-8222-222222222205',
    '11111111-1111-4111-8111-111111111106',
    'Schezwan Chicken Noodles Combo for Two',
    'schezwan-chicken-noodles-combo-for-two',
    '2 portions of wok-tossed Schezwan chicken noodles with crispy veg spring rolls.',
    'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80',
    'non_veg', 34900, 24900, 500, ARRAY['noodles', 'chicken', 'schezwan sauce', 'spring rolls'], 'spicy', 920, 2, 4.5, 112, 390, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333315', '22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111101',
    'Kolkata Chicken Egg Roll & Biryani Mini', 'kolkata-chicken-egg-roll-biryani-mini',
    'Flaky paratha kathi roll paired with aromatic Kolkata aloo-chicken biryani.',
    'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
    'non_veg', 17900, 12900, 500, ARRAY['basmati rice', 'chicken', 'egg', 'paratha', 'potato'], 'medium', 560, 1, 4.7, 145, 620, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333316', '22222222-2222-4222-8222-222222222207', '11111111-1111-4111-8111-111111111102',
    'Puneri Spicy Misal Pav Combo', 'puneri-spicy-misal-pav-combo',
    'Sprouted matki curry topped with farsan, onion, lemon, and 2 butter pavs.',
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
    'veg', 11900, 8900, 500, ARRAY['matki sprouts', 'farsan', 'pav', 'spices'], 'spicy', 420, 1, 4.6, 165, 540, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333317', '22222222-2222-4222-8222-222222222208', '11111111-1111-4111-8111-111111111102',
    'Gujarati Mini Thali & Khaman Dhokla', 'gujarati-mini-thali-dhokla',
    'Dal fry, Gujarati kadhi, 3 rotis, jeera rice, and soft khaman dhokla.',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
    'veg', 16900, 11900, 500, ARRAY['besan', 'curd', 'wheat roti', 'rice', 'ghee'], 'mild', 490, 1, 4.7, 132, 470, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333318', '22222222-2222-4222-8222-222222222209', '11111111-1111-4111-8111-111111111102',
    'Rajasthani Dal Baati Churma Meal', 'rajasthani-dal-baati-churma-meal',
    '3 ghee-dipped baked wheat baatis with panchmel dal and sweet churma.',
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
    'veg', 19900, 14900, 500, ARRAY['wheat baati', 'panchmel dal', 'ghee', 'jaggery churma'], 'medium', 640, 1, 4.7, 118, 410, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333319', '22222222-2222-4222-8222-222222222210', '11111111-1111-4111-8111-111111111103',
    'Malabar Parotta & Pepper Chicken Roast', 'malabar-parotta-pepper-chicken-roast',
    '2 flaky Kerala parottas served with slow-roasted black pepper chicken.',
    'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80',
    'non_veg', 18900, 13900, 500, ARRAY['parotta', 'chicken', 'black pepper', 'curry leaves'], 'spicy', 580, 1, 4.8, 190, 615, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333320', '22222222-2222-4222-8222-222222222211', '11111111-1111-4111-8111-111111111102',
    'Amritsari Kulcha & Chole Plate', 'amritsari-kulcha-chole-plate',
    'Crisp tandoor-baked stuffed potato kulcha with spiced pindi chole & lassi.',
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
    'veg', 14900, 9900, 500, ARRAY['kulcha', 'chickpeas', 'butter', 'amchur'], 'medium', 520, 1, 4.6, 175, 640, TRUE, TRUE, FALSE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333321', '22222222-2222-4222-8222-222222222212', '11111111-1111-4111-8111-111111111101',
    'Lucknowi Awadhi Chicken Biryani', 'lucknowi-awadhi-chicken-biryani',
    'Delicate saffron-infused yakhni dum biryani served with burhani raita.',
    'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80',
    'non_veg', 19900, 14500, 500, ARRAY['basmati rice', 'chicken', 'kewra', 'saffron'], 'mild', 530, 1, 4.8, 210, 710, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333322', '22222222-2222-4222-8222-222222222213', '11111111-1111-4111-8111-111111111105',
    'Indori Poha & Jalebi Breakfast Box', 'indori-poha-jalebi-breakfast-box',
    'Steamed flattened rice with jeeravan masala, ratlami sev & crisp jalebi.',
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    'veg', 8900, 6500, 500, ARRAY['poha', 'sev', 'jeeravan', 'peanuts'], 'mild', 330, 1, 4.5, 150, 510, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333323', '22222222-2222-4222-8222-222222222214', '11111111-1111-4111-8111-111111111107',
    'Odia Dalma Bowl & Chhena Poda', 'odia-dalma-bowl-chhena-poda',
    'Wholesome lentil-vegetable dalma rice bowl paired with baked chhena poda.',
    'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=80',
    'veg', 13900, 9900, 500, ARRAY['toor dal', 'vegetables', 'rice', 'chhena'], 'mild', 430, 1, 4.6, 95, 310, TRUE, FALSE, FALSE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333324', '22222222-2222-4222-8222-222222222215', '11111111-1111-4111-8111-111111111106',
    'Chicken Thukpa & Steamed Momos', 'chicken-thukpa-steamed-momos',
    'Warm Himalayan chicken noodle broth served with 4 juicy steamed momos.',
    'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80',
    'non_veg', 15900, 11500, 500, ARRAY['noodles', 'chicken', 'ginger', 'garlic'], 'medium', 440, 1, 4.7, 128, 445, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333325', '22222222-2222-4222-8222-222222222216', '11111111-1111-4111-8111-111111111104',
    'Goan Chicken Cafreal Burger', 'goan-chicken-cafreal-burger',
    'Herb-marinated green cafreal chicken patty in toasted brioche bun.',
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    'non_veg', 16900, 12500, 500, ARRAY['chicken', 'coriander cafreal', 'bun', 'cheese'], 'spicy', 510, 1, 4.5, 138, 420, TRUE, FALSE, FALSE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333326', '22222222-2222-4222-8222-222222222217', '11111111-1111-4111-8111-111111111103',
    'Upma Pesarattu & Ginger Chutney', 'upma-pesarattu-ginger-chutney',
    'Protein-rich Andhra green moong dosa stuffed with ghee upma.',
    'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80',
    'veg', 11900, 8500, 500, ARRAY['green moong', 'semolina', 'ginger', 'ghee'], 'medium', 380, 1, 4.6, 140, 495, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333327', '22222222-2222-4222-8222-222222222218', '11111111-1111-4111-8111-111111111102',
    'Desi Ghee Litti Chokha (4 Pcs)', 'desi-ghee-litti-chokha',
    'Char-roasted sattu-stuffed wheat littis dipped in desi ghee with smoky baingan chokha.',
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
    'veg', 12900, 9500, 500, ARRAY['sattu', 'wheat flour', 'desi ghee', 'brinjal', 'tomato'], 'medium', 470, 1, 4.7, 162, 530, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333328', '22222222-2222-4222-8222-222222222211', '11111111-1111-4111-8111-111111111110',
    'Crispy Punjabi Aloo Samosa (2 Pcs)', 'crispy-punjabi-aloo-samosa',
    'Flaky golden pastry stuffed with spiced potatoes & peas, served with mint & tamarind chutney.',
    '/images/dishes/samosa.jpg',
    'veg', 6900, 4900, 500, ARRAY['potato', 'green peas', 'coriander', 'mint chutney', 'tamarind'], 'medium', 320, 1, 4.9, 410, 1680, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333329', '22222222-2222-4222-8222-222222222205', '11111111-1111-4111-8111-111111111102',
    'Old Delhi Butter Chicken & Garlic Naan', 'old-delhi-butter-chicken-garlic-naan',
    'Char-grilled tandoori chicken simmered in velvety tomato makhani gravy with 2 butter garlic naans.',
    '/images/dishes/butter-chicken.jpg',
    'non_veg', 24900, 17900, 500, ARRAY['chicken', 'butter', 'tomato', 'cream', 'garlic naan'], 'mild', 680, 1, 4.9, 380, 1420, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333330', '22222222-2222-4222-8222-222222222209', '11111111-1111-4111-8111-111111111108',
    'Grand Maharaja Veg Thali', 'grand-maharaja-veg-thali',
    'Paneer butter masala, dal makhani, jeera rice, 2 butter naans, raita, pickle, salad & gulab jamun.',
    '/images/dishes/royal-thali.jpg',
    'veg', 26900, 18900, 500, ARRAY['paneer', 'dal makhani', 'naan', 'jeera rice', 'gulab jamun'], 'medium', 890, 1, 4.8, 295, 1120, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333331', '22222222-2222-4222-8222-222222222212', '11111111-1111-4111-8111-111111111107',
    'Kesar Rasmalai & Crispy Jalebi Combo', 'kesar-rasmalai-crispy-jalebi',
    'Soft saffron-pistachio rasmalai paired with hot desi ghee jalebi spirals.',
    '/images/dishes/rasmalai.jpg',
    'veg', 14900, 10900, 500, ARRAY['chenna', 'saffron milk', 'pistachio', 'ghee', 'sugar syrup'], 'mild', 410, 1, 4.9, 260, 940, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333332', '22222222-2222-4222-8222-222222222211', '11111111-1111-4111-8111-111111111113',
    'Chilled Alphonso Mango Lassi', 'chilled-alphonso-mango-lassi',
    'Thick creamy Punjabi curd lassi blended with Alphonso mango pulp, saffron & mint.',
    '/images/dishes/mango-lassi.jpg',
    'veg', 10900, 7900, 500, ARRAY['alphonso mango', 'curd', 'saffron', 'cardamom'], 'mild', 260, 1, 4.8, 230, 870, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333333', '22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111113',
    'Belgian Cold Coffee & Adrak Masala Chai', 'belgian-cold-coffee-masala-chai',
    'Chilled chocolate-drizzled cold coffee paired with kadak ginger-cardamom masala chai.',
    '/images/dishes/beverages.jpg',
    'veg', 12900, 9500, 500, ARRAY['espresso', 'milk', 'chocolate', 'ginger', 'tea leaves'], 'mild', 240, 1, 4.7, 185, 680, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333334', '22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111111',
    'Triple Scoop Belgian Choco & Mango Sundae', 'triple-scoop-choco-mango-sundae',
    'Belgian dark chocolate, vanilla bean & Alphonso mango scoops with fudge & roasted nuts.',
    '/images/dishes/ice-cream.jpg',
    'veg', 16900, 11900, 500, ARRAY['belgian chocolate', 'mango ice cream', 'fudge', 'roasted nuts'], 'mild', 390, 1, 4.8, 215, 790, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333335', '22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111112',
    'Dutch Truffle Dark Chocolate Cake Slice', 'dutch-truffle-chocolate-cake-slice',
    'Moist dark chocolate sponge layered with silky Belgian chocolate ganache.',
    '/images/dishes/chocolate-cake.jpg',
    'egg', 17900, 12900, 500, ARRAY['dark chocolate', 'cocoa', 'cream', 'sponge'], 'mild', 420, 1, 4.9, 270, 910, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333336', '22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111109',
    'Crispy Ragi & Millet Masala Dosa', 'crispy-ragi-millet-masala-dosa',
    'Nutritious finger-millet & foxtail millet dosa roasted in ghee with sambar & chutneys.',
    '/images/dishes/masala-dosa.jpg',
    'veg', 12900, 8900, 500, ARRAY['ragi', 'foxtail millet', 'ghee', 'potato', 'sambar'], 'mild', 330, 1, 4.7, 155, 610, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333337', '22222222-2222-4222-8222-222222222219', '11111111-1111-4111-8111-111111111101',
    'Kadapa Special Chicken Dum Biryani', 'kadapa-special-chicken-dum-biryani',
    'Spicy Rayalaseema-style dum chicken biryani layered with saffron basmati rice & raita.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 19900, 14900, 500, ARRAY['basmati rice', 'chicken', 'guntur chilli', 'saffron', 'mint'], 'spicy', 590, 1, 4.8, 185, 780, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333338', '22222222-2222-4222-8222-222222222219', '11111111-1111-4111-8111-111111111109',
    'Rayalaseema Ragi Sangati & Chicken Curry', 'rayalaseema-ragi-sangati-chicken-curry',
    'Authentic Kadapa finger-millet ragi mudde served with fiery Rayalaseema chicken masala.',
    '/images/dishes/butter-chicken.jpg',
    'non_veg', 18900, 13900, 500, ARRAY['ragi millet', 'chicken', 'red chilli', 'ghee', 'garlic'], 'spicy', 540, 1, 4.9, 220, 840, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333339', '22222222-2222-4222-8222-222222222219', '11111111-1111-4111-8111-111111111101',
    'Kadapa Egg Masala Biryani', 'kadapa-egg-masala-biryani',
    'Flavorful spiced rice cooked with 2 roasted masala eggs and onion raita.',
    'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80',
    'egg', 13900, 9900, 500, ARRAY['basmati rice', 'egg', 'spices', 'onion'], 'medium', 490, 1, 4.6, 110, 460, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333340', '22222222-2222-4222-8222-222222222219', '11111111-1111-4111-8111-111111111107',
    'Hot Gulab Jamun (3 Pcs)', 'kadapa-hot-gulab-jamun',
    'Soft khoya gulab jamun soaked in warm cardamom saffron syrup.',
    '/images/dishes/gulab-jamun.jpg',
    'veg', 7900, 5900, 500, ARRAY['khoya', 'cardamom', 'saffron'], 'mild', 320, 1, 4.8, 95, 390, TRUE, FALSE, FALSE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333341', '22222222-2222-4222-8222-222222222220', '11111111-1111-4111-8111-111111111103',
    'Kadapa Erra Karam Ghee Dosa', 'kadapa-erra-karam-ghee-dosa',
    'Iconic Kadapa red-chilli garlic karam dosa roasted in pure ghee with pappula podi.',
    '/images/dishes/masala-dosa.jpg',
    'veg', 9900, 7500, 500, ARRAY['rice batter', 'erra karam', 'ghee', 'garlic', 'peanut chutney'], 'spicy', 370, 1, 4.9, 310, 1290, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333342', '22222222-2222-4222-8222-222222222220', '11111111-1111-4111-8111-111111111103',
    'Kadapa Idli Vada & Karam Podi Combo', 'kadapa-idli-vada-karam-podi',
    '3 soft steamed idlis & crispy vada tossed in ghee karam podi with peanut chutney.',
    '/images/dishes/idli-vada.jpg',
    'veg', 8900, 6900, 500, ARRAY['idli', 'urad dal', 'karam podi', 'ghee', 'peanut chutney'], 'medium', 330, 1, 4.7, 180, 720, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333343', '22222222-2222-4222-8222-222222222220', '11111111-1111-4111-8111-111111111108',
    'Andhra Full Meals Veg Thali (Kadapa)', 'andhra-full-meals-veg-thali-kadapa',
    'Steamed rice, pappu, sambar, rasam, gutti vankaya fry, curd, avakaya pickle & sweet.',
    '/images/dishes/royal-thali.jpg',
    'veg', 15900, 11900, 500, ARRAY['rice', 'pappu', 'sambar', 'gutti vankaya', 'curd', 'pickle'], 'medium', 740, 1, 4.8, 205, 760, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333344', '22222222-2222-4222-8222-222222222220', '11111111-1111-4111-8111-111111111109',
    'Foxtail Millet Pongal & Chutney Bowl', 'foxtail-millet-pongal-chutney-bowl',
    'Warm korra (foxtail millet) ven pongal tempered with black pepper, cashews & ghee.',
    '/images/dishes/millet-bowl.jpg',
    'veg', 11500, 8500, 500, ARRAY['foxtail millet', 'moong dal', 'cashew', 'ghee', 'pepper'], 'mild', 360, 1, 4.6, 105, 410, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333345', '22222222-2222-4222-8222-222222222221', '11111111-1111-4111-8111-111111111110',
    'Kadapa Evening Aloo Samosa (2 Pcs)', 'kadapa-evening-aloo-samosa',
    'Crispy golden samosas filled with spiced potato & green peas, served with mint & sweet chutney.',
    '/images/dishes/samosa.jpg',
    'veg', 6900, 4900, 500, ARRAY['potato', 'peas', 'mint chutney', 'tamarind chutney'], 'medium', 310, 1, 4.7, 165, 680, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333346', '22222222-2222-4222-8222-222222222221', '11111111-1111-4111-8111-111111111106',
    'Schezwan Chicken Noodles & Veg Momos', 'kadapa-schezwan-noodles-momos',
    'Street-style wok-tossed Schezwan chicken noodles paired with 4 steamed momos & red chutney.',
    'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80',
    'non_veg', 19900, 14900, 500, ARRAY['noodles', 'chicken', 'momos', 'schezwan sauce'], 'spicy', 610, 1, 4.6, 130, 540, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333347', '22222222-2222-4222-8222-222222222221', '11111111-1111-4111-8111-111111111104',
    'Peri-Peri Crispy Chicken Burger', 'kadapa-peri-peri-chicken-burger',
    'Crispy spiced chicken fillet with melted cheese and garlic mayo in a toasted bun.',
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    'non_veg', 15900, 11900, 500, ARRAY['chicken', 'brioche bun', 'cheese', 'peri-peri'], 'spicy', 520, 1, 4.5, 98, 410, TRUE, FALSE, FALSE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333348', '22222222-2222-4222-8222-222222222221', '11111111-1111-4111-8111-111111111104',
    'Classic Margherita Pizza (8")', 'kadapa-classic-margherita-pizza',
    'Fresh mozzarella cheese & tangy herb tomato sauce on crisp hand-stretched crust.',
    'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
    'veg', 18900, 13900, 500, ARRAY['mozzarella', 'tomato sauce', 'basil', 'dough'], 'mild', 590, 1, 4.5, 112, 430, TRUE, FALSE, FALSE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333349', '22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111113',
    'Chilled Alphonso Mango Lassi (Kadapa)', 'kadapa-chilled-mango-lassi',
    'Refreshing thick mango lassi topped with fresh mango cubes and saffron.',
    '/images/dishes/mango-lassi.jpg',
    'veg', 9900, 7500, 500, ARRAY['mango', 'curd', 'saffron', 'mint'], 'mild', 250, 1, 4.8, 145, 590, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333350', '22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111113',
    'Iced Cold Coffee & Masala Chai Duo', 'kadapa-cold-coffee-masala-chai',
    'Chilled chocolate cold coffee & hot ginger-cardamom chai combo.',
    '/images/dishes/beverages.jpg',
    'veg', 11900, 8900, 500, ARRAY['coffee', 'milk', 'chocolate', 'ginger tea'], 'mild', 230, 1, 4.7, 118, 470, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333351', '22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111111',
    'Belgian Choco & Mango Ice Cream Sundae', 'kadapa-belgian-choco-mango-sundae',
    'Three rich ice cream scoops topped with dark chocolate fudge & roasted nuts.',
    '/images/dishes/ice-cream.jpg',
    'veg', 15900, 11500, 500, ARRAY['chocolate ice cream', 'mango scoop', 'nuts', 'fudge'], 'mild', 380, 1, 4.8, 160, 620, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333352', '22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111112',
    'Dutch Truffle Chocolate Cake Slice', 'kadapa-dutch-truffle-cake-slice',
    'Rich layered dark chocolate truffle cake slice with glossy ganache.',
    '/images/dishes/chocolate-cake.jpg',
    'egg', 16900, 12500, 500, ARRAY['dark chocolate', 'cocoa', 'cream', 'sponge'], 'mild', 410, 1, 4.9, 175, 650, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333353', '22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111107',
    'Kesar Rasmalai & Desi Ghee Jalebi', 'kadapa-kesar-rasmalai-jalebi',
    'Creamy saffron pistachio rasmalai paired with crisp warm jalebi.',
    '/images/dishes/rasmalai.jpg',
    'veg', 13900, 9900, 500, ARRAY['chenna', 'saffron milk', 'pistachio', 'ghee'], 'mild', 400, 1, 4.8, 150, 580, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333354', '22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111102',
    'Kolkata Kosha Chicken & Rumali Roti', 'kolkata-kosha-chicken-rumali-roti',
    'Slow-braised Bengali spiced chicken kosha served with 2 soft rumali rotis.',
    '/images/dishes/butter-chicken.jpg',
    'non_veg', 21900, 15900, 500, ARRAY['chicken', 'mustard oil', 'caramelized onion', 'rumali roti'], 'spicy', 570, 1, 4.7, 140, 510, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333355', '22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111107',
    'Kolkata Mishti Gulab Jamun & Rasmalai', 'kolkata-mishti-gulab-jamun-rasmalai',
    'Warm syrup-soaked gulab jamun paired with chilled saffron chenna rasmalai.',
    '/images/dishes/gulab-jamun.jpg',
    'veg', 11900, 8900, 500, ARRAY['chenna', 'khoya', 'cardamom', 'saffron'], 'mild', 360, 1, 4.8, 170, 620, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333356', '22222222-2222-4222-8222-222222222207', '11111111-1111-4111-8111-111111111108',
    'Puneri Vegetarian Puran Poli Thali', 'puneri-vegetarian-puran-poli-thali',
    'Traditional Maharashtrian thali with katachi amti, batata bhaji, 2 puran polis, rice & buttermilk.',
    '/images/dishes/royal-thali.jpg',
    'veg', 21900, 15900, 500, ARRAY['puran poli', 'amti dal', 'potato bhaji', 'steamed rice', 'ghee'], 'medium', 710, 1, 4.8, 185, 640, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333357', '22222222-2222-4222-8222-222222222207', '11111111-1111-4111-8111-111111111110',
    'Pune Kothimbir Vadi & Batata Vada Samosa', 'pune-kothimbir-vadi-batata-samosa',
    'Crisp coriander kothimbir bites with hot Puneri potato samosa & green garlic chutney.',
    '/images/dishes/samosa.jpg',
    'veg', 8900, 6500, 500, ARRAY['besan', 'coriander', 'potato', 'garlic chutney'], 'medium', 330, 1, 4.6, 120, 470, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333358', '22222222-2222-4222-8222-222222222208', '11111111-1111-4111-8111-111111111109',
    'Kathiyawadi Bajra Millet Khichdi & Kadhi', 'kathiyawadi-bajra-millet-khichdi-kadhi',
    'Comforting pearl millet & moong khichdi tempered in desi ghee with sweet-spiced kadhi.',
    '/images/dishes/millet-bowl.jpg',
    'veg', 14900, 10900, 500, ARRAY['bajra millet', 'moong dal', 'desi ghee', 'curd kadhi'], 'mild', 420, 1, 4.7, 135, 495, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333359', '22222222-2222-4222-8222-222222222208', '11111111-1111-4111-8111-111111111113',
    'Kesar Aamras & Alphonso Mango Lassi', 'kesar-aamras-alphonso-mango-lassi',
    'Chilled thick Kesar mango lassi served with saffron cardamom notes.',
    '/images/dishes/mango-lassi.jpg',
    'veg', 10900, 7900, 500, ARRAY['kesar mango', 'curd', 'saffron', 'cardamom'], 'mild', 255, 1, 4.8, 148, 540, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333360', '22222222-2222-4222-8222-222222222209', '11111111-1111-4111-8111-111111111110',
    'Jaipur Pyaaz Kachori & Samosa Combo', 'jaipur-pyaaz-kachori-samosa-combo',
    'Flaky Rajasthani pyaaz kachori and aloo samosa served with tamarind & mint chutneys.',
    '/images/dishes/samosa.jpg',
    'veg', 9900, 6900, 500, ARRAY['onion', 'potato', 'fennel', 'tamarind chutney'], 'medium', 350, 1, 4.7, 152, 575, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333361', '22222222-2222-4222-8222-222222222210', '11111111-1111-4111-8111-111111111101',
    'Thalassery Malabar Chicken Biryani', 'thalassery-malabar-chicken-biryani',
    'Fragrant jeerakasala rice cooked with caramelized onions, ghee, cashews & spiced chicken.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 20900, 15500, 500, ARRAY['jeerakasala rice', 'chicken', 'ghee', 'cashew', 'curry leaves'], 'medium', 560, 1, 4.8, 198, 730, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333362', '22222222-2222-4222-8222-222222222210', '11111111-1111-4111-8111-111111111103',
    'Kerala Ghee Roast Dosa & Filter Chaya', 'kerala-ghee-roast-dosa-chaya',
    'Crisp golden ghee dosa served with coconut chutney, sambar & Kerala cardamom tea.',
    '/images/dishes/masala-dosa.jpg',
    'veg', 11900, 8500, 500, ARRAY['rice batter', 'coconut', 'ghee', 'cardamom tea'], 'mild', 340, 1, 4.6, 112, 410, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333363', '22222222-2222-4222-8222-222222222212', '11111111-1111-4111-8111-111111111108',
    'Nawabi Veg & Paneer Shahi Thali', 'nawabi-veg-paneer-shahi-thali',
    'Shahi paneer, dal awadhi, saffron pulao, 2 butter rotis & kheer dessert.',
    '/images/dishes/royal-thali.jpg',
    'veg', 24900, 17900, 500, ARRAY['paneer', 'lentils', 'saffron rice', 'butter roti'], 'mild', 790, 1, 4.7, 145, 515, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333364', '22222222-2222-4222-8222-222222222213', '11111111-1111-4111-8111-111111111110',
    'Indori Jeeravan Samosa & Kachori (2 Pcs)', 'indori-jeeravan-samosa-kachori',
    'Crisp spiced potato samosas dusted with Indore jeeravan masala & tamarind dip.',
    '/images/dishes/samosa.jpg',
    'veg', 7500, 5500, 500, ARRAY['potato', 'jeeravan spice', 'peas', 'chutney'], 'medium', 310, 1, 4.7, 132, 480, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333365', '22222222-2222-4222-8222-222222222213', '11111111-1111-4111-8111-111111111107',
    'Saffron Kesar Rasmalai (2 Pcs)', 'malwa-saffron-kesar-rasmalai',
    'Chilled spongy chenna medallions drenched in creamy saffron pistachio rabri.',
    '/images/dishes/rasmalai.jpg',
    'veg', 12900, 9500, 500, ARRAY['chenna', 'saffron', 'pistachio', 'cardamom milk'], 'mild', 330, 1, 4.8, 118, 440, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333366', '22222222-2222-4222-8222-222222222214', '11111111-1111-4111-8111-111111111101',
    'Bhubaneswar Chicken Kasa & Dum Rice', 'bhubaneswar-chicken-kasa-dum-rice',
    'Slow-simmered Odia spicy chicken kasa paired with fragrant jeera dum rice.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 19900, 14500, 500, ARRAY['chicken', 'basmati rice', 'bay leaf', 'garam masala'], 'spicy', 560, 1, 4.7, 110, 380, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333367', '22222222-2222-4222-8222-222222222214', '11111111-1111-4111-8111-111111111113',
    'Chilled Bela Pana & Mango Lassi', 'kalinga-chilled-mango-lassi',
    'Thick chilled mango lassi topped with cardamom & fresh fruit cubes.',
    '/images/dishes/mango-lassi.jpg',
    'veg', 9900, 7500, 500, ARRAY['mango', 'curd', 'cardamom', 'sugar'], 'mild', 230, 1, 4.6, 82, 295, TRUE, FALSE, FALSE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333368', '22222222-2222-4222-8222-222222222215', '11111111-1111-4111-8111-111111111106',
    'Crispy Pan-Fried Veg Momos (8 Pcs)', 'guwahati-pan-fried-veg-momos',
    'Crunchy golden pan-tossed vegetable momos glazed with Schezwan chilli sauce.',
    'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80',
    'veg', 12900, 9500, 500, ARRAY['cabbage', 'carrot', 'garlic', 'schezwan chilli'], 'spicy', 380, 1, 4.6, 114, 410, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333369', '22222222-2222-4222-8222-222222222215', '11111111-1111-4111-8111-111111111113',
    'Assam Ginger Chai & Iced Coffee', 'assam-ginger-chai-iced-coffee',
    'Brewed Assam kadak masala chai paired with creamy iced cold coffee.',
    '/images/dishes/beverages.jpg',
    'veg', 10900, 7900, 500, ARRAY['assam tea', 'ginger', 'coffee', 'milk'], 'mild', 210, 1, 4.8, 130, 490, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333370', '22222222-2222-4222-8222-222222222216', '11111111-1111-4111-8111-111111111102',
    'Goan Xacuti Chicken & Steamed Rice', 'goan-xacuti-chicken-steamed-rice',
    'Roasted coconut-spiced Goan chicken curry served with warm steamed basmati rice.',
    '/images/dishes/butter-chicken.jpg',
    'non_veg', 21900, 15900, 500, ARRAY['chicken', 'roasted coconut', 'tamarind', 'basmati rice'], 'spicy', 560, 1, 4.7, 118, 390, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333371', '22222222-2222-4222-8222-222222222216', '11111111-1111-4111-8111-111111111111',
    'Goan Mango & Belgian Choco Sundae', 'goan-mango-belgian-choco-sundae',
    'Chilled triple-scoop Belgian chocolate & mango sundae with fudge drizzle.',
    '/images/dishes/ice-cream.jpg',
    'veg', 14900, 10900, 500, ARRAY['chocolate ice cream', 'mango', 'fudge', 'nuts'], 'mild', 360, 1, 4.8, 104, 360, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333372', '22222222-2222-4222-8222-222222222217', '11111111-1111-4111-8111-111111111101',
    'Vizag Raju Gari Kodi Pulao', 'vizag-raju-gari-kodi-pulao',
    'Coastal Andhra spicy chicken fry-piece pulao cooked with green chillies, cashews & mint.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 19900, 14900, 500, ARRAY['chicken', 'basmati rice', 'cashew', 'green chilli', 'ghee'], 'spicy', 580, 1, 4.8, 175, 610, TRUE, TRUE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333373', '22222222-2222-4222-8222-222222222217', '11111111-1111-4111-8111-111111111103',
    'Coastal Ghee Idli & Crispy Vada Plate', 'coastal-ghee-idli-crispy-vada',
    'Soft steamed idlis & crisp medu vada with allam ginger chutney & sambar.',
    '/images/dishes/idli-vada.jpg',
    'veg', 8900, 6500, 500, ARRAY['idli', 'urad dal', 'ginger chutney', 'ghee'], 'medium', 320, 1, 4.7, 130, 470, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333374', '22222222-2222-4222-8222-222222222218', '11111111-1111-4111-8111-111111111108',
    'Patna Special Magadh Veg Thali', 'patna-special-magadh-veg-thali',
    'Dal fry, aloo gobhi bhujia, jeera rice, 2 ghee rotis, green chutney & sweet.',
    '/images/dishes/royal-thali.jpg',
    'veg', 17900, 12900, 500, ARRAY['toor dal', 'potato', 'rice', 'wheat roti', 'ghee'], 'medium', 680, 1, 4.7, 142, 490, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333375', '22222222-2222-4222-8222-222222222218', '11111111-1111-4111-8111-111111111107',
    'Desi Ghee Gulab Jamun (3 Pcs)', 'magadh-desi-ghee-gulab-jamun',
    'Warm golden khoya gulab jamuns steeped in fragrant rose-cardamom syrup.',
    '/images/dishes/gulab-jamun.jpg',
    'veg', 7900, 5900, 500, ARRAY['khoya', 'desi ghee', 'cardamom', 'rose syrup'], 'mild', 330, 1, 4.8, 125, 455, TRUE, FALSE, TRUE, TRUE
  ),
  (
    '33333333-3333-4333-8333-333333333376', '22222222-2222-4222-8222-222222222223', '11111111-1111-4111-8111-111111111101',
    'Vizag Bamboo Chicken Dum Biryani', '23-vizag-bamboo-chicken-dum-biryani',
    'Smoky bamboo-infused Andhra basmati chicken biryani with mirchi ka salan.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 21900, 15900, 500, ARRAY['basmati rice', 'chicken', 'ghee', 'mint', 'spices'], 'spicy', 610, 1, 4.8, 240, 840, TRUE, TRUE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333377', '22222222-2222-4222-8222-222222222223', '11111111-1111-4111-8111-111111111102',
    'Andhra Fry-Piece Chicken & Jeera Rice', '23-andhra-fry-piece-chicken-jeera-rice',
    'Crisp roasted spiced chicken fry pieces over fragrant jeera rice.',
    '/images/dishes/butter-chicken.jpg',
    'non_veg', 19900, 14500, 500, ARRAY['chicken', 'jeera rice', 'curry leaves', 'pepper'], 'spicy', 550, 1, 4.7, 169, 590, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333378', '22222222-2222-4222-8222-222222222223', '11111111-1111-4111-8111-111111111107',
    'Warm Cardamom Gulab Jamun (3 Pcs)', '23-warm-cardamom-gulab-jamun-3-pcs',
    'Soft khoya gulab jamuns steeped in warm rose cardamom syrup.',
    '/images/dishes/gulab-jamun.jpg',
    'veg', 7900, 5900, 500, ARRAY['khoya', 'cardamom', 'sugar syrup'], 'mild', 310, 1, 4.8, 120, 420, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333379', '22222222-2222-4222-8222-222222222224', '11111111-1111-4111-8111-111111111109',
    'Crispy Ragi Karam Ghee Dosa', '24-crispy-ragi-karam-ghee-dosa',
    'Millet ragi batter dosa roasted crisp in desi ghee with ginger chutney.',
    '/images/dishes/masala-dosa.jpg',
    'veg', 10900, 7900, 500, ARRAY['ragi', 'ghee', 'ginger chutney'], 'medium', 330, 1, 4.7, 154, 540, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333380', '22222222-2222-4222-8222-222222222224', '11111111-1111-4111-8111-111111111108',
    'Vizag Homestyle Veg Full Meals Thali', '24-vizag-homestyle-veg-full-meals-thali',
    'Steamed rice, mudda pappu, sambar, bendakaya fry, curd & bobbatlu sweet.',
    '/images/dishes/royal-thali.jpg',
    'veg', 16900, 11900, 500, ARRAY['rice', 'toor dal', 'sambar', 'curd', 'bobbatlu'], 'medium', 720, 1, 4.8, 177, 620, TRUE, TRUE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333381', '22222222-2222-4222-8222-222222222224', '11111111-1111-4111-8111-111111111103',
    'Hot Ghee Idli & Medu Vada Trio', '24-hot-ghee-idli-medu-vada-trio',
    'Steamed idlis and crispy medu vada served with peanut & coconut chutneys.',
    '/images/dishes/idli-vada.jpg',
    'veg', 8500, 6500, 500, ARRAY['idli', 'urad dal', 'coconut chutney'], 'mild', 300, 1, 4.6, 137, 480, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333382', '22222222-2222-4222-8222-222222222225', '11111111-1111-4111-8111-111111111101',
    'Vijayawada Boneless Chicken Pulao', '25-vijayawada-boneless-chicken-pulao',
    'Signature Bezawada spicy boneless chicken pulao cooked with cashews & ghee.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 21900, 15900, 500, ARRAY['boneless chicken', 'basmati rice', 'cashew', 'guntur chilli'], 'spicy', 600, 1, 4.9, 274, 960, TRUE, TRUE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333383', '22222222-2222-4222-8222-222222222225', '11111111-1111-4111-8111-111111111102',
    'Gongura Chicken Masala & Butter Naan', '25-gongura-chicken-masala-butter-naan',
    'Tangy sorrel-leaf gongura chicken curry paired with 2 soft butter naans.',
    '/images/dishes/butter-chicken.jpg',
    'non_veg', 22900, 16900, 500, ARRAY['chicken', 'gongura leaves', 'butter naan', 'garlic'], 'spicy', 630, 1, 4.8, 203, 710, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333384', '22222222-2222-4222-8222-222222222225', '11111111-1111-4111-8111-111111111113',
    'Chilled Mango & Buttermilk Lassi', '25-chilled-mango-buttermilk-lassi',
    'Refreshing cooling mango lassi crafted to balance fiery Andhra spices.',
    '/images/dishes/mango-lassi.jpg',
    'veg', 9900, 7500, 500, ARRAY['alphonso mango', 'curd', 'mint'], 'mild', 240, 1, 4.7, 129, 450, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333385', '22222222-2222-4222-8222-222222222226', '11111111-1111-4111-8111-111111111103',
    'Vijayawada MLA Pesarattu Upma', '26-vijayawada-mla-pesarattu-upma',
    'Crispy green moong dosa stuffed with ghee jeera upma and allam ginger chutney.',
    '/images/dishes/masala-dosa.jpg',
    'veg', 11900, 8900, 500, ARRAY['green moong', 'rava upma', 'ginger chutney', 'ghee'], 'medium', 380, 1, 4.8, 209, 730, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333386', '22222222-2222-4222-8222-222222222226', '11111111-1111-4111-8111-111111111108',
    'Andhra Banana-Leaf Veg Deluxe Thali', '26-andhra-banana-leaf-veg-deluxe-thali',
    'Avakaya pickle, gongura pachadi, pappu, pulihora, rice, sambar, curd & sweet.',
    '/images/dishes/royal-thali.jpg',
    'veg', 18900, 13500, 500, ARRAY['rice', 'avakaya', 'pappu', 'pulihora', 'curd'], 'medium', 780, 1, 4.9, 254, 890, TRUE, TRUE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333387', '22222222-2222-4222-8222-222222222226', '11111111-1111-4111-8111-111111111110',
    'Crispy Onion Samosa & Punugulu Chaat', '26-crispy-onion-samosa-punugulu-chaat',
    'Hot evening tea-time onion samosas & golden punugulu with spicy tomato chutney.',
    '/images/dishes/samosa.jpg',
    'veg', 7500, 5500, 500, ARRAY['onion', 'rice batter', 'tomato chutney'], 'medium', 310, 1, 4.7, 160, 560, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333388', '22222222-2222-4222-8222-222222222227', '11111111-1111-4111-8111-111111111107',
    'Saffron Kesar Rasmalai & Kaja Box', '27-saffron-kesar-rasmalai-kaja-box',
    'Creamy saffron pistachio rasmalai paired with traditional crispy syrup kaja.',
    '/images/dishes/rasmalai.jpg',
    'veg', 14900, 10900, 500, ARRAY['chenna', 'saffron', 'pistachio', 'sugar syrup'], 'mild', 410, 1, 4.9, 183, 640, TRUE, TRUE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333389', '22222222-2222-4222-8222-222222222227', '11111111-1111-4111-8111-111111111111',
    'Belgian Choco & Mango Sundae', '27-belgian-choco-mango-sundae',
    'Three rich ice cream scoops with chocolate fudge & toasted cashew bits.',
    '/images/dishes/ice-cream.jpg',
    'veg', 15900, 11500, 500, ARRAY['belgian chocolate', 'mango scoop', 'cashew'], 'mild', 370, 1, 4.8, 149, 520, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333390', '22222222-2222-4222-8222-222222222227', '11111111-1111-4111-8111-111111111112',
    'Belgian Dark Truffle Pastry Slice', '27-belgian-dark-truffle-pastry-slice',
    'Moist dark chocolate cake layered with silky cocoa ganache.',
    '/images/dishes/chocolate-cake.jpg',
    'egg', 16900, 12500, 500, ARRAY['dark chocolate', 'cocoa', 'cream'], 'mild', 400, 1, 4.8, 137, 480, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333391', '22222222-2222-4222-8222-222222222228', '11111111-1111-4111-8111-111111111103',
    'Tirupati Special Ghee Idli & Vada', '28-tirupati-special-ghee-idli-vada',
    'Steamed fluffy idlis drizzled with cow ghee & karam podi alongside crisp vada.',
    '/images/dishes/idli-vada.jpg',
    'veg', 9500, 6900, 500, ARRAY['idli', 'urad vada', 'ghee', 'peanut chutney'], 'mild', 320, 1, 4.9, 263, 920, TRUE, TRUE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333392', '22222222-2222-4222-8222-222222222228', '11111111-1111-4111-8111-111111111108',
    'Sapthagiri Temple-Style Veg Meals', '28-sapthagiri-temple-style-veg-meals',
    'Pure satvik Andhra meal with steamed rice, sambar, rasam, dal, curry & laddoo sweet.',
    '/images/dishes/royal-thali.jpg',
    'veg', 17900, 12900, 500, ARRAY['rice', 'sambar', 'rasam', 'toor dal', 'boondi sweet'], 'mild', 740, 1, 4.8, 231, 810, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333393', '22222222-2222-4222-8222-222222222228', '11111111-1111-4111-8111-111111111103',
    'Tirumala Road Ghee Masala Dosa', '28-tirumala-road-ghee-masala-dosa',
    'Golden crispy masala dosa roasted in pure ghee with roasted chana chutney.',
    '/images/dishes/masala-dosa.jpg',
    'veg', 10900, 7900, 500, ARRAY['rice batter', 'potato', 'ghee', 'sambar'], 'mild', 370, 1, 4.8, 217, 760, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333394', '22222222-2222-4222-8222-222222222229', '11111111-1111-4111-8111-111111111101',
    'Tirupati Rayala Spicy Chicken Biryani', '29-tirupati-rayala-spicy-chicken-biryani',
    'Double-spiced basmati chicken dum biryani served with mirchi salan & curd raita.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 20900, 14900, 500, ARRAY['basmati rice', 'chicken', 'mint', 'guntur chilli'], 'spicy', 590, 1, 4.7, 191, 670, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333395', '22222222-2222-4222-8222-222222222229', '11111111-1111-4111-8111-111111111102',
    'Pepper Chicken Tikka & Parotta', '29-pepper-chicken-tikka-parotta',
    'Charred black-pepper chicken masala paired with 2 flaky parottas.',
    '/images/dishes/butter-chicken.jpg',
    'non_veg', 18900, 13900, 500, ARRAY['chicken', 'black pepper', 'parotta', 'yogurt'], 'spicy', 540, 1, 4.6, 140, 490, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333396', '22222222-2222-4222-8222-222222222229', '11111111-1111-4111-8111-111111111113',
    'Cold Coffee & Ginger Masala Chai', '29-cold-coffee-ginger-masala-chai',
    'Refreshing chilled chocolate cold coffee paired with brewed masala chai.',
    '/images/dishes/beverages.jpg',
    'veg', 11500, 8500, 500, ARRAY['coffee', 'milk', 'ginger tea'], 'mild', 220, 1, 4.7, 117, 410, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333397', '22222222-2222-4222-8222-222222222230', '11111111-1111-4111-8111-111111111101',
    'Guntur Gongura Chicken Biryani', '30-guntur-gongura-chicken-biryani',
    'Fiery Guntur red chillies & tangy gongura leaves tossed with chicken dum biryani.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 20900, 15500, 500, ARRAY['basmati rice', 'chicken', 'gongura', 'guntur mirchi'], 'spicy', 600, 1, 4.9, 226, 790, TRUE, TRUE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333398', '22222222-2222-4222-8222-222222222230', '11111111-1111-4111-8111-111111111103',
    'Guntur Mirchi Karam Ghee Dosa', '30-guntur-mirchi-karam-ghee-dosa',
    'Crispy masala dosa smeared with spicy Guntur red chilli garlic karam & ghee.',
    '/images/dishes/masala-dosa.jpg',
    'veg', 10900, 7900, 500, ARRAY['rice batter', 'guntur karam', 'ghee', 'garlic'], 'spicy', 360, 1, 4.8, 183, 640, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333399', '22222222-2222-4222-8222-222222222230', '11111111-1111-4111-8111-111111111109',
    'Ragi Sangati & Natu Kodi Curry', '30-ragi-sangati-natu-kodi-curry',
    'Traditional Rayalaseema-Guntur finger-millet sangati with spicy country-style chicken.',
    '/images/dishes/millet-bowl.jpg',
    'non_veg', 19900, 14500, 500, ARRAY['ragi millet', 'chicken', 'garlic', 'red chilli'], 'spicy', 550, 1, 4.8, 160, 560, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333400', '22222222-2222-4222-8222-222222222231', '11111111-1111-4111-8111-111111111110',
    'Guntur Mirchi Bajji & Aloo Samosa', '31-guntur-mirchi-bajji-aloo-samosa',
    'Hot evening crispy potato samosas & stuffed mirchi bajji with onion lemon masala.',
    '/images/dishes/samosa.jpg',
    'veg', 7900, 5900, 500, ARRAY['potato', 'gram flour', 'chilli', 'onion'], 'spicy', 330, 1, 4.7, 174, 610, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333401', '22222222-2222-4222-8222-222222222231', '11111111-1111-4111-8111-111111111109',
    'Foxtail Millet Lemon & Curd Bowl', '31-foxtail-millet-lemon-curd-bowl',
    'Wholesome korra millet comfort meal with roasted peanuts & curd tempering.',
    '/images/dishes/millet-bowl.jpg',
    'veg', 12900, 9500, 500, ARRAY['foxtail millet', 'curd', 'peanuts', 'curry leaves'], 'mild', 360, 1, 4.6, 111, 390, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333402', '22222222-2222-4222-8222-222222222231', '11111111-1111-4111-8111-111111111107',
    'Hot Cardamom Gulab Jamun (3 Pcs)', '31-hot-cardamom-gulab-jamun-3-pcs',
    'Warm syrup-drenched khoya gulab jamuns.',
    '/images/dishes/gulab-jamun.jpg',
    'veg', 7900, 5900, 500, ARRAY['khoya', 'cardamom', 'sugar syrup'], 'mild', 310, 1, 4.7, 97, 340, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333403', '22222222-2222-4222-8222-222222222232', '11111111-1111-4111-8111-111111111113',
    'Rajahmundry Rose Milk & Mango Lassi', '32-rajahmundry-rose-milk-mango-lassi',
    'Famous chilled Godavari khoya rose milk & thick Alphonso mango lassi.',
    '/images/dishes/mango-lassi.jpg',
    'veg', 10900, 7900, 500, ARRAY['chilled milk', 'khoya', 'rose syrup', 'mango'], 'mild', 270, 1, 4.9, 211, 740, TRUE, TRUE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333404', '22222222-2222-4222-8222-222222222232', '11111111-1111-4111-8111-111111111101',
    'Godavari Chicken Fry-Piece Biryani', '32-godavari-chicken-fry-piece-biryani',
    'Fragrant Konaseema-style dum rice topped with crispy spiced chicken fry.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 20900, 14900, 500, ARRAY['basmati rice', 'chicken fry', 'cashew', 'ghee'], 'spicy', 590, 1, 4.8, 194, 680, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333405', '22222222-2222-4222-8222-222222222232', '11111111-1111-4111-8111-111111111107',
    'Kesar Rasmalai & Sweet Halwa Bowl', '32-kesar-rasmalai-sweet-halwa-bowl',
    'Rich saffron-pistachio rasmalai chilled to perfection.',
    '/images/dishes/rasmalai.jpg',
    'veg', 13900, 9900, 500, ARRAY['chenna', 'saffron', 'pistachio'], 'mild', 340, 1, 4.8, 134, 470, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333406', '22222222-2222-4222-8222-222222222233', '11111111-1111-4111-8111-111111111109',
    'Korra Millet Idli & Karam Vada', '33-korra-millet-idli-karam-vada',
    'Healthy steamed foxtail millet idlis & crisp vada with coconut chutney.',
    '/images/dishes/idli-vada.jpg',
    'veg', 9500, 6900, 500, ARRAY['foxtail millet', 'urad dal', 'coconut chutney'], 'mild', 310, 1, 4.7, 140, 490, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333407', '22222222-2222-4222-8222-222222222233', '11111111-1111-4111-8111-111111111103',
    'Godavari Crisp Ghee Pesarattu', '33-godavari-crisp-ghee-pesarattu',
    'Green moong dosa topped with chopped onions, ginger, and jeera.',
    '/images/dishes/masala-dosa.jpg',
    'veg', 10500, 7500, 500, ARRAY['green moong', 'onion', 'ginger', 'ghee'], 'medium', 350, 1, 4.7, 126, 440, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333408', '22222222-2222-4222-8222-222222222233', '11111111-1111-4111-8111-111111111108',
    'Godavari Homestyle Veg Thali', '33-godavari-homestyle-veg-thali',
    'Steamed rice, gutti vankaya, dal, sambar, curd, papad & sweet.',
    '/images/dishes/royal-thali.jpg',
    'veg', 16900, 11900, 500, ARRAY['rice', 'brinjal curry', 'dal', 'curd'], 'medium', 700, 1, 4.8, 146, 510, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333409', '22222222-2222-4222-8222-222222222234', '11111111-1111-4111-8111-111111111108',
    'Subbayya Special Banana-Leaf Thali', '34-subbayya-special-banana-leaf-thali',
    'Legendary Kakinada 12-item vegetarian feast with avakaya, panasa pottu & sweet kaja.',
    '/images/dishes/royal-thali.jpg',
    'veg', 21900, 15900, 500, ARRAY['rice', 'panasa curry', 'pappu', 'avakaya', 'kaja'], 'medium', 820, 1, 4.9, 260, 910, TRUE, TRUE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333410', '22222222-2222-4222-8222-222222222234', '11111111-1111-4111-8111-111111111107',
    'Kakinada Famous Madatha Kaja & Rasmalai', '34-kakinada-famous-madatha-kaja-rasmalai',
    'Crispy layered sugar-glazed kaja paired with saffron milk rasmalai.',
    '/images/dishes/rasmalai.jpg',
    'veg', 12900, 9500, 500, ARRAY['ghee', 'flour', 'saffron', 'chenna'], 'mild', 420, 1, 4.9, 197, 690, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333411', '22222222-2222-4222-8222-222222222234', '11111111-1111-4111-8111-111111111111',
    'Belgian Chocolate & Mango Scoop Sundae', '34-belgian-chocolate-mango-scoop-sundae',
    'Cooling triple scoop ice cream dessert with dark fudge & nuts.',
    '/images/dishes/ice-cream.jpg',
    'veg', 14900, 10900, 500, ARRAY['chocolate ice cream', 'mango', 'nuts'], 'mild', 360, 1, 4.7, 111, 390, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333412', '22222222-2222-4222-8222-222222222235', '11111111-1111-4111-8111-111111111101',
    'Kakinada Coastal Chicken Biryani', '35-kakinada-coastal-chicken-biryani',
    'Aromatic coastal masala chicken biryani with egg & raita.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 19900, 14500, 500, ARRAY['basmati rice', 'chicken', 'egg', 'garam masala'], 'spicy', 580, 1, 4.7, 160, 560, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333413', '22222222-2222-4222-8222-222222222235', '11111111-1111-4111-8111-111111111106',
    'Schezwan Veg Noodles & 6 Momos', '35-schezwan-veg-noodles-6-momos',
    'Street-style smoky noodles with steamed momos & spicy red chilli dip.',
    'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80',
    'veg', 16900, 12500, 500, ARRAY['noodles', 'momos', 'garlic', 'chilli sauce'], 'spicy', 520, 1, 4.6, 123, 430, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333414', '22222222-2222-4222-8222-222222222235', '11111111-1111-4111-8111-111111111113',
    'Cold Coffee & Ginger Chai Duo', '35-cold-coffee-ginger-chai-duo',
    'Creamy iced coffee and steaming masala chai combo.',
    '/images/dishes/beverages.jpg',
    'veg', 10900, 7900, 500, ARRAY['coffee', 'milk', 'ginger tea'], 'mild', 220, 1, 4.7, 100, 350, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333415', '22222222-2222-4222-8222-222222222236', '11111111-1111-4111-8111-111111111101',
    'Nellore Nalli & Chicken Spice Biryani', '36-nellore-nalli-chicken-spice-biryani',
    'Bold Nellore-spiced dum chicken biryani served with tangy salan.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 20900, 15500, 500, ARRAY['basmati rice', 'chicken', 'guntur mirchi', 'spices'], 'spicy', 590, 1, 4.8, 183, 640, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333416', '22222222-2222-4222-8222-222222222236', '11111111-1111-4111-8111-111111111102',
    'Nellore Pepper Chicken Fry & Roti', '36-nellore-pepper-chicken-fry-roti',
    'Dry-roasted black pepper curry-leaf chicken served with 2 wheat rotis.',
    '/images/dishes/butter-chicken.jpg',
    'non_veg', 19900, 14500, 500, ARRAY['chicken', 'black pepper', 'curry leaves', 'roti'], 'spicy', 530, 1, 4.7, 137, 480, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333417', '22222222-2222-4222-8222-222222222236', '11111111-1111-4111-8111-111111111103',
    'Nellore Ghee Karam Idli Plate', '36-nellore-ghee-karam-idli-plate',
    'Soft steamed idlis generously coated with ghee & Nellore erra karam podi.',
    '/images/dishes/idli-vada.jpg',
    'veg', 8900, 6500, 500, ARRAY['idli', 'ghee', 'red chilli podi'], 'medium', 310, 1, 4.7, 146, 510, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333418', '22222222-2222-4222-8222-222222222237', '11111111-1111-4111-8111-111111111103',
    'Nellore Erra Karam Masala Dosa', '37-nellore-erra-karam-masala-dosa',
    'Iconic crispy dosa with spicy Nellore red karam paste & potato masala.',
    '/images/dishes/masala-dosa.jpg',
    'veg', 9900, 7500, 500, ARRAY['rice batter', 'karam paste', 'potato', 'ghee'], 'spicy', 360, 1, 4.8, 166, 580, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333419', '22222222-2222-4222-8222-222222222237', '11111111-1111-4111-8111-111111111108',
    'Nellore Vegetarian Full Meals Thali', '37-nellore-vegetarian-full-meals-thali',
    'Rice, pappu, vankaya pulusu, sambar, curd & sweet kaja.',
    '/images/dishes/royal-thali.jpg',
    'veg', 16900, 11900, 500, ARRAY['rice', 'pappu', 'curd', 'sambar'], 'medium', 720, 1, 4.7, 129, 450, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333420', '22222222-2222-4222-8222-222222222237', '11111111-1111-4111-8111-111111111107',
    'Nellore Malai Khova & Gulab Jamun', '37-nellore-malai-khova-gulab-jamun',
    'Warm caramelized milk khova & syrupy gulab jamuns.',
    '/images/dishes/gulab-jamun.jpg',
    'veg', 9900, 7500, 500, ARRAY['khoya', 'ghee', 'cardamom'], 'mild', 340, 1, 4.8, 111, 390, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333421', '22222222-2222-4222-8222-222222222238', '11111111-1111-4111-8111-111111111101',
    'Kurnool Royal Chicken Dum Biryani', '38-kurnool-royal-chicken-dum-biryani',
    'Rich Kurnool-spiced basmati dum biryani with crispy fried onions & raita.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 19900, 14500, 500, ARRAY['basmati rice', 'chicken', 'fried onion', 'saffron'], 'spicy', 580, 1, 4.8, 174, 610, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333422', '22222222-2222-4222-8222-222222222238', '11111111-1111-4111-8111-111111111109',
    'Kurnool Ragi Sangati & Chicken Curry', '38-kurnool-ragi-sangati-chicken-curry',
    'Wholesome finger-millet sangati served with Rayalaseema spicy chicken masala.',
    '/images/dishes/millet-bowl.jpg',
    'non_veg', 18900, 13900, 500, ARRAY['ragi millet', 'chicken', 'ghee', 'spices'], 'spicy', 540, 1, 4.8, 151, 530, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333423', '22222222-2222-4222-8222-222222222238', '11111111-1111-4111-8111-111111111103',
    'Kurnool Uggani Dosa & Karam Chutney', '38-kurnool-uggani-dosa-karam-chutney',
    'Crisp spiced dosa paired with roasted gram-peanut karam chutney.',
    '/images/dishes/masala-dosa.jpg',
    'veg', 9500, 6900, 500, ARRAY['rice batter', 'karam chutney', 'ghee'], 'medium', 340, 1, 4.6, 117, 410, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333424', '22222222-2222-4222-8222-222222222239', '11111111-1111-4111-8111-111111111104',
    'Kurnool Peri-Peri Chicken Burger', '39-kurnool-peri-peri-chicken-burger',
    'Crispy spiced chicken fillet with cheddar cheese in a toasted brioche bun.',
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    'non_veg', 15900, 11500, 500, ARRAY['chicken', 'cheese', 'peri-peri', 'bun'], 'spicy', 500, 1, 4.6, 111, 390, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333425', '22222222-2222-4222-8222-222222222239', '11111111-1111-4111-8111-111111111104',
    'Oven Fresh Margherita Cheese Pizza', '39-oven-fresh-margherita-cheese-pizza',
    'Hand-tossed mozzarella cheese pizza with herb tomato basil sauce.',
    'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
    'veg', 18900, 13500, 500, ARRAY['mozzarella', 'tomato basil', 'crust'], 'mild', 580, 1, 4.5, 97, 340, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333426', '22222222-2222-4222-8222-222222222239', '11111111-1111-4111-8111-111111111112',
    'Belgian Truffle Chocolate Cake Slice', '39-belgian-truffle-chocolate-cake-slice',
    'Decadent layered dark chocolate sponge with rich ganache.',
    '/images/dishes/chocolate-cake.jpg',
    'egg', 15900, 11900, 500, ARRAY['dark chocolate', 'cocoa', 'cream'], 'mild', 410, 1, 4.8, 120, 420, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333427', '22222222-2222-4222-8222-222222222240', '11111111-1111-4111-8111-111111111109',
    'Anantapur Ragi Mudde & Chicken Curry', '40-anantapur-ragi-mudde-chicken-curry',
    'Authentic Rayalaseema ragi mudde served with aromatic spicy chicken masala.',
    '/images/dishes/millet-bowl.jpg',
    'non_veg', 18900, 13900, 500, ARRAY['ragi millet', 'chicken', 'ghee', 'garlic'], 'spicy', 540, 1, 4.8, 160, 560, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333428', '22222222-2222-4222-8222-222222222240', '11111111-1111-4111-8111-111111111101',
    'Anantapur Spiced Chicken Biryani', '40-anantapur-spiced-chicken-biryani',
    'Aromatic saffron dum chicken biryani served with cool onion raita.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 19900, 14500, 500, ARRAY['basmati rice', 'chicken', 'spices'], 'spicy', 580, 1, 4.7, 149, 520, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333429', '22222222-2222-4222-8222-222222222240', '11111111-1111-4111-8111-111111111103',
    'Ghee Karam Idli & Crispy Vada', '40-ghee-karam-idli-crispy-vada',
    '3 soft idlis & 1 vada with peanut chutney & ghee karam podi.',
    '/images/dishes/idli-vada.jpg',
    'veg', 8500, 6500, 500, ARRAY['idli', 'urad dal', 'peanut chutney'], 'medium', 310, 1, 4.7, 123, 430, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333430', '22222222-2222-4222-8222-222222222241', '11111111-1111-4111-8111-111111111101',
    'Kadapa Gongura Chicken Pulao', '41-kadapa-gongura-chicken-pulao',
    'Apsara Circle signature spicy chicken pulao cooked with fresh gongura greens.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 19900, 14900, 500, ARRAY['basmati rice', 'chicken', 'gongura', 'ghee'], 'spicy', 590, 1, 4.8, 183, 640, TRUE, TRUE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333431', '22222222-2222-4222-8222-222222222241', '11111111-1111-4111-8111-111111111108',
    'Apsara Grand Andhra Veg Thali', '41-apsara-grand-andhra-veg-thali',
    'Pulihora, mudda pappu, sambar, avakaya, gutti vankaya, rice, curd & sweet.',
    '/images/dishes/royal-thali.jpg',
    'veg', 16900, 12500, 500, ARRAY['rice', 'pappu', 'avakaya', 'gutti vankaya', 'curd'], 'medium', 750, 1, 4.8, 166, 580, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333432', '22222222-2222-4222-8222-222222222241', '11111111-1111-4111-8111-111111111109',
    'Kadapa Korra Millet Upma Bowl', '41-kadapa-korra-millet-upma-bowl',
    'Nutritious foxtail millet upma tempered with mustard, cashews & ghee.',
    '/images/dishes/millet-bowl.jpg',
    'veg', 10900, 7900, 500, ARRAY['foxtail millet', 'cashew', 'ghee'], 'mild', 350, 1, 4.7, 117, 410, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333433', '22222222-2222-4222-8222-222222222242', '11111111-1111-4111-8111-111111111107',
    'Proddatur Palkova & Gulab Jamun Duo', '42-proddatur-palkova-gulab-jamun-duo',
    'Rich slow-reduced milk palkova sweet paired with warm cardamom gulab jamuns.',
    '/images/dishes/gulab-jamun.jpg',
    'veg', 11900, 8900, 500, ARRAY['milk khoya', 'cardamom', 'saffron'], 'mild', 380, 1, 4.9, 206, 720, TRUE, TRUE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333434', '22222222-2222-4222-8222-222222222242', '11111111-1111-4111-8111-111111111101',
    'Proddatur Royal Chicken Dum Biryani', '42-proddatur-royal-chicken-dum-biryani',
    'Long-grain saffron biryani layered with spiced tender chicken & mint raita.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 20900, 14900, 500, ARRAY['basmati rice', 'chicken', 'saffron', 'mint'], 'spicy', 590, 1, 4.8, 186, 650, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333435', '22222222-2222-4222-8222-222222222242', '11111111-1111-4111-8111-111111111113',
    'Chilled Saffron Alphonso Mango Lassi', '42-chilled-saffron-alphonso-mango-lassi',
    'Thick creamy mango lassi with pistachio & saffron garnish.',
    '/images/dishes/mango-lassi.jpg',
    'veg', 9900, 7500, 500, ARRAY['mango', 'curd', 'saffron'], 'mild', 250, 1, 4.8, 140, 490, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333436', '22222222-2222-4222-8222-222222222243', '11111111-1111-4111-8111-111111111101',
    'Hyderabadi Royal Zafrani Chicken Biryani', '43-hyderabadi-royal-zafrani-chicken-biryani',
    'World-famous Secunderabad dum pukht chicken biryani with double saffron & mirchi ka salan.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 24900, 18500, 500, ARRAY['basmati rice', 'chicken', 'saffron', 'birista', 'mint'], 'medium', 620, 1, 4.9, 529, 1850, TRUE, TRUE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333437', '22222222-2222-4222-8222-222222222243', '11111111-1111-4111-8111-111111111102',
    'Nizami Butter Chicken & Garlic Naan', '43-nizami-butter-chicken-garlic-naan',
    'Creamy makhani chicken gravy paired with 2 freshly baked butter garlic naans.',
    '/images/dishes/butter-chicken.jpg',
    'non_veg', 25900, 18900, 500, ARRAY['chicken', 'butter', 'cream', 'garlic naan'], 'mild', 680, 1, 4.8, 320, 1120, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333438', '22222222-2222-4222-8222-222222222243', '11111111-1111-4111-8111-111111111107',
    'Hyderabadi Double Ka Meetha & Jamun', '43-hyderabadi-double-ka-meetha-jamun',
    'Royal saffron milk bread pudding topped with almonds & warm gulab jamun.',
    '/images/dishes/gulab-jamun.jpg',
    'veg', 11900, 8900, 500, ARRAY['khoya', 'saffron milk', 'almonds', 'cardamom'], 'mild', 380, 1, 4.8, 240, 840, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333439', '22222222-2222-4222-8222-222222222244', '11111111-1111-4111-8111-111111111113',
    'Irani Dum Chai & Cold Coffee Combo', '44-irani-dum-chai-cold-coffee-combo',
    'Rich slow-simmered Hyderabadi Irani chai paired with Belgian cold coffee.',
    '/images/dishes/beverages.jpg',
    'veg', 11900, 8900, 500, ARRAY['khoya tea', 'cardamom', 'espresso', 'milk'], 'mild', 240, 1, 4.9, 346, 1210, TRUE, TRUE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333440', '22222222-2222-4222-8222-222222222244', '11111111-1111-4111-8111-111111111110',
    'Hyderabadi Irani Onion Samosa (4 Pcs)', '44-hyderabadi-irani-onion-samosa-4-pcs',
    'Crisp triangular patti samosas stuffed with spiced caramelized onions & poha.',
    '/images/dishes/samosa.jpg',
    'veg', 8900, 6500, 500, ARRAY['onion', 'poha', 'coriander', 'spices'], 'medium', 320, 1, 4.8, 280, 980, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333441', '22222222-2222-4222-8222-222222222244', '11111111-1111-4111-8111-111111111112',
    'Belgian Truffle Dark Chocolate Cake Slice', '44-belgian-truffle-dark-chocolate-cake-slice',
    'Bakery fresh dark chocolate truffle slice with velvety cocoa frosting.',
    '/images/dishes/chocolate-cake.jpg',
    'egg', 16900, 12500, 500, ARRAY['dark chocolate', 'cocoa', 'cream'], 'mild', 410, 1, 4.8, 209, 730, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333442', '22222222-2222-4222-8222-222222222245', '11111111-1111-4111-8111-111111111109',
    'High-Protein Millet & Paneer Wellness Bowl', '45-high-protein-millet-paneer-wellness-bowl',
    'Roasted paneer, foxtail millet, sprouts & mint herb dressing.',
    '/images/dishes/millet-bowl.jpg',
    'veg', 17900, 12900, 500, ARRAY['foxtail millet', 'paneer', 'sprouts', 'olive oil'], 'mild', 430, 1, 4.8, 197, 690, TRUE, TRUE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333443', '22222222-2222-4222-8222-222222222245', '11111111-1111-4111-8111-111111111103',
    'Ragi Ghee Masala Dosa & Sambar', '45-ragi-ghee-masala-dosa-sambar',
    'Crisp finger-millet dosa served with homestyle drumstick sambar & chutney.',
    '/images/dishes/masala-dosa.jpg',
    'veg', 11900, 8900, 500, ARRAY['ragi', 'rice batter', 'potato', 'sambar'], 'mild', 340, 1, 4.7, 154, 540, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333444', '22222222-2222-4222-8222-222222222245', '11111111-1111-4111-8111-111111111106',
    'Steamed Whole-Wheat Veg Momos (6 Pcs)', '45-steamed-whole-wheat-veg-momos-6-pcs',
    'Light steamed vegetable dumplings with roasted tomato garlic dip.',
    'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80',
    'veg', 12900, 9500, 500, ARRAY['mixed veg', 'ginger', 'garlic dip'], 'medium', 290, 1, 4.6, 131, 460, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333445', '22222222-2222-4222-8222-222222222246', '11111111-1111-4111-8111-111111111102',
    'Telangana Spicy Chicken Fry & Baghara Rice', '46-telangana-spicy-chicken-fry-baghara-rice',
    'Madhapur favorite fiery chicken roast paired with fragrant baghara pulao.',
    '/images/dishes/butter-chicken.jpg',
    'non_veg', 21900, 15900, 500, ARRAY['chicken', 'baghara rice', 'curry leaves', 'pepper'], 'spicy', 610, 1, 4.8, 223, 780, TRUE, TRUE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333446', '22222222-2222-4222-8222-222222222246', '11111111-1111-4111-8111-111111111108',
    'Telangana Maharaja Veg Meals Thali', '46-telangana-maharaja-veg-meals-thali',
    'Gutti vankaya, pachi pulusu, dal fry, jeera rice, 2 rotis & sweet.',
    '/images/dishes/royal-thali.jpg',
    'veg', 19900, 14500, 500, ARRAY['rice', 'brinjal', 'dal', 'roti', 'sweet'], 'medium', 770, 1, 4.7, 177, 620, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333447', '22222222-2222-4222-8222-222222222246', '11111111-1111-4111-8111-111111111111',
    'Belgian Choco & Mango Triple Sundae', '46-belgian-choco-mango-triple-sundae',
    'Chilled triple-scoop Belgian chocolate & mango ice cream sundae.',
    '/images/dishes/ice-cream.jpg',
    'veg', 15900, 11500, 500, ARRAY['chocolate ice cream', 'mango', 'nuts'], 'mild', 380, 1, 4.8, 146, 510, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333448', '22222222-2222-4222-8222-222222222247', '11111111-1111-4111-8111-111111111101',
    'Warangal Kodi Pulao & Dum Biryani', '47-warangal-kodi-pulao-dum-biryani',
    'Signature Telangana spiced chicken pulao cooked with coriander & mint.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 19900, 14900, 500, ARRAY['basmati rice', 'chicken', 'coriander', 'ghee'], 'spicy', 590, 1, 4.8, 211, 740, TRUE, TRUE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333449', '22222222-2222-4222-8222-222222222247', '11111111-1111-4111-8111-111111111108',
    'Kakatiya Special Telangana Veg Thali', '47-kakatiya-special-telangana-veg-thali',
    'Pachi pulusu, bendakaya fry, dal, rice, chapati & kesar sweet.',
    '/images/dishes/royal-thali.jpg',
    'veg', 17900, 12900, 500, ARRAY['rice', 'pachi pulusu', 'dal', 'chapati'], 'medium', 720, 1, 4.7, 151, 530, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333450', '22222222-2222-4222-8222-222222222247', '11111111-1111-4111-8111-111111111107',
    'Saffron Rasmalai & Hot Jamun Plate', '47-saffron-rasmalai-hot-jamun-plate',
    'Chilled kesar rasmalai & warm khoya gulab jamun combo.',
    '/images/dishes/rasmalai.jpg',
    'veg', 12900, 9500, 500, ARRAY['chenna', 'khoya', 'saffron'], 'mild', 370, 1, 4.8, 120, 420, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333451', '22222222-2222-4222-8222-222222222248', '11111111-1111-4111-8111-111111111103',
    'Kazipet Ghee Karam Masala Dosa', '48-kazipet-ghee-karam-masala-dosa',
    'Crisp butter-ghee dosa with spiced potato filling & coconut chutney.',
    '/images/dishes/masala-dosa.jpg',
    'veg', 9900, 7500, 500, ARRAY['rice batter', 'potato', 'ghee', 'coconut chutney'], 'medium', 350, 1, 4.7, 149, 520, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333452', '22222222-2222-4222-8222-222222222248', '11111111-1111-4111-8111-111111111106',
    'Schezwan Chicken Noodles & Momos', '48-schezwan-chicken-noodles-momos',
    'Hot wok-tossed Schezwan chicken noodles paired with 4 steamed momos.',
    'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80',
    'non_veg', 17900, 13500, 500, ARRAY['noodles', 'chicken', 'momos', 'schezwan sauce'], 'spicy', 560, 1, 4.6, 131, 460, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333453', '22222222-2222-4222-8222-222222222248', '11111111-1111-4111-8111-111111111113',
    'Kadak Ginger Chai & Cold Coffee', '48-kadak-ginger-chai-cold-coffee',
    'Hot spiced ginger chai alongside chilled espresso coffee.',
    '/images/dishes/beverages.jpg',
    'veg', 9900, 7500, 500, ARRAY['tea leaves', 'ginger', 'coffee', 'milk'], 'mild', 210, 1, 4.7, 111, 390, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333454', '22222222-2222-4222-8222-222222222249', '11111111-1111-4111-8111-111111111101',
    'Nizamabad Zafrani Chicken Biryani', '49-nizamabad-zafrani-chicken-biryani',
    'Aromatic long-grain chicken dum biryani served with mirchi salan & raita.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 19900, 14500, 500, ARRAY['basmati rice', 'chicken', 'saffron', 'mint'], 'spicy', 580, 1, 4.8, 169, 590, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333455', '22222222-2222-4222-8222-222222222249', '11111111-1111-4111-8111-111111111102',
    'Dhaba Butter Chicken & Tandoori Naan', '49-dhaba-butter-chicken-tandoori-naan',
    'Smoky char-grilled chicken simmered in rich tomato butter gravy with 2 naans.',
    '/images/dishes/butter-chicken.jpg',
    'non_veg', 22900, 16900, 500, ARRAY['chicken', 'butter', 'tomato', 'naan'], 'mild', 640, 1, 4.7, 137, 480, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333456', '22222222-2222-4222-8222-222222222249', '11111111-1111-4111-8111-111111111108',
    'Indur Family Veg Maharaja Thali', '49-indur-family-veg-maharaja-thali',
    'Paneer curry, dal tadka, jeera rice, 2 butter rotis, raita & sweet.',
    '/images/dishes/royal-thali.jpg',
    'veg', 19900, 14500, 500, ARRAY['paneer', 'dal', 'jeera rice', 'roti'], 'medium', 740, 1, 4.7, 117, 410, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333457', '22222222-2222-4222-8222-222222222250', '11111111-1111-4111-8111-111111111110',
    'Crispy Aloo Samosa Chaat (2 Pcs)', '50-crispy-aloo-samosa-chaat-2-pcs',
    'Flaky hot samosas topped with yogurt, chole, mint & sweet tamarind chutneys.',
    '/images/dishes/samosa.jpg',
    'veg', 7900, 5900, 500, ARRAY['potato', 'chole', 'curd', 'tamarind chutney'], 'medium', 330, 1, 4.7, 134, 470, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333458', '22222222-2222-4222-8222-222222222250', '11111111-1111-4111-8111-111111111107',
    'Saffron Pistachio Rasmalai (2 Pcs)', '50-saffron-pistachio-rasmalai-2-pcs',
    'Soft cottage cheese patties soaked in chilled saffron cardamom milk.',
    '/images/dishes/rasmalai.jpg',
    'veg', 12900, 9500, 500, ARRAY['chenna', 'saffron milk', 'pistachio'], 'mild', 320, 1, 4.8, 120, 420, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333459', '22222222-2222-4222-8222-222222222250', '11111111-1111-4111-8111-111111111113',
    'Chilled Alphonso Mango Lassi', '50-chilled-alphonso-mango-lassi',
    'Thick creamy mango curd lassi garnished with saffron.',
    '/images/dishes/mango-lassi.jpg',
    'veg', 9900, 7500, 500, ARRAY['mango', 'curd', 'saffron'], 'mild', 250, 1, 4.8, 109, 380, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333460', '22222222-2222-4222-8222-222222222251', '11111111-1111-4111-8111-111111111101',
    'Karimnagar Baghara & Chicken Biryani', '51-karimnagar-baghara-chicken-biryani',
    'Spiced Telangana chicken masala served alongside fragrant baghara dum rice.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 20900, 15500, 500, ARRAY['basmati rice', 'chicken', 'ghee', 'garam masala'], 'spicy', 590, 1, 4.8, 177, 620, TRUE, TRUE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333461', '22222222-2222-4222-8222-222222222251', '11111111-1111-4111-8111-111111111102',
    'Telangana Pepper Chicken & Wheat Roti', '51-telangana-pepper-chicken-wheat-roti',
    'Fiery home-style Telangana pepper chicken fry paired with 3 soft rotis.',
    '/images/dishes/butter-chicken.jpg',
    'non_veg', 19900, 14500, 500, ARRAY['chicken', 'black pepper', 'garlic', 'wheat roti'], 'spicy', 540, 1, 4.7, 134, 470, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333462', '22222222-2222-4222-8222-222222222251', '11111111-1111-4111-8111-111111111103',
    'Crispy Ghee Masala Dosa & Chutney', '51-crispy-ghee-masala-dosa-chutney',
    'Golden crispy masala dosa with peanut & coconut chutneys.',
    '/images/dishes/masala-dosa.jpg',
    'veg', 9900, 7500, 500, ARRAY['rice batter', 'potato', 'ghee', 'peanut chutney'], 'medium', 350, 1, 4.7, 126, 440, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333463', '22222222-2222-4222-8222-222222222252', '11111111-1111-4111-8111-111111111112',
    'Belgian Dutch Truffle Cake Slice', '52-belgian-dutch-truffle-cake-slice',
    'Velvety layered chocolate sponge with rich ganache frosting.',
    '/images/dishes/chocolate-cake.jpg',
    'egg', 16900, 12500, 500, ARRAY['dark chocolate', 'cocoa', 'cream'], 'mild', 410, 1, 4.8, 140, 490, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333464', '22222222-2222-4222-8222-222222222252', '11111111-1111-4111-8111-111111111111',
    'Triple Scoop Choco & Mango Sundae', '52-triple-scoop-choco-mango-sundae',
    'Three creamy scoops with chocolate fudge & toasted almonds.',
    '/images/dishes/ice-cream.jpg',
    'veg', 14900, 10900, 500, ARRAY['chocolate ice cream', 'mango', 'almonds'], 'mild', 370, 1, 4.8, 129, 450, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333465', '22222222-2222-4222-8222-222222222252', '11111111-1111-4111-8111-111111111104',
    'Crispy Peri-Peri Chicken Burger', '52-crispy-peri-peri-chicken-burger',
    'Spiced crispy chicken patty with melted cheese & garlic mayo.',
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    'non_veg', 15900, 11500, 500, ARRAY['chicken', 'bun', 'cheese', 'peri-peri'], 'spicy', 510, 1, 4.6, 109, 380, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333466', '22222222-2222-4222-8222-222222222253', '11111111-1111-4111-8111-111111111101',
    'Khammam Natu Chicken Dum Biryani', '53-khammam-natu-chicken-dum-biryani',
    'Bold Khammam-style spiced chicken biryani layered with caramelized onions & raita.',
    '/images/dishes/chicken-biryani.jpg',
    'non_veg', 19900, 14900, 500, ARRAY['basmati rice', 'chicken', 'guntur chilli', 'mint'], 'spicy', 590, 1, 4.8, 160, 560, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333467', '22222222-2222-4222-8222-222222222253', '11111111-1111-4111-8111-111111111108',
    'Lakaram Andhra-Telangana Veg Thali', '53-lakaram-andhra-telangana-veg-thali',
    'Mudda pappu, pachi pulusu, brinjal fry, steamed rice, curd & sweet.',
    '/images/dishes/royal-thali.jpg',
    'veg', 17900, 12900, 500, ARRAY['rice', 'dal', 'brinjal', 'curd'], 'medium', 720, 1, 4.7, 126, 440, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333468', '22222222-2222-4222-8222-222222222253', '11111111-1111-4111-8111-111111111101',
    'Khammam Masala Egg Biryani Bowl', '53-khammam-masala-egg-biryani-bowl',
    'Aromatic dum rice layered with two masala-roasted eggs & onion raita.',
    'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80',
    'egg', 13900, 9900, 500, ARRAY['basmati rice', 'egg', 'spices'], 'medium', 480, 1, 4.6, 117, 410, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333469', '22222222-2222-4222-8222-222222222254', '11111111-1111-4111-8111-111111111103',
    'Deccan Ghee Idli & Crispy Vada Plate', '54-deccan-ghee-idli-crispy-vada-plate',
    'Soft steamed idlis & crisp vada with spicy tomato-peanut chutneys.',
    '/images/dishes/idli-vada.jpg',
    'veg', 8900, 6500, 500, ARRAY['idli', 'urad dal', 'ghee', 'peanut chutney'], 'mild', 310, 1, 4.7, 129, 450, TRUE, FALSE, TRUE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333470', '22222222-2222-4222-8222-222222222254', '11111111-1111-4111-8111-111111111109',
    'Healthy Foxtail Millet Pongal Bowl', '54-healthy-foxtail-millet-pongal-bowl',
    'Warm tempered millet pongal cooked with moong dal, pepper & cashews.',
    '/images/dishes/millet-bowl.jpg',
    'veg', 11900, 8500, 500, ARRAY['foxtail millet', 'moong dal', 'cashew', 'ghee'], 'mild', 360, 1, 4.6, 103, 360, TRUE, FALSE, FALSE, FALSE
  ),
  (
    '33333333-3333-4333-8333-333333333471', '22222222-2222-4222-8222-222222222254', '11111111-1111-4111-8111-111111111102',
    'Spicy Chicken Tikka & Jeera Rice Bowl', '54-spicy-chicken-tikka-jeera-rice-bowl',
    'Char-grilled spiced chicken tikka pieces over aromatic jeera rice.',
    '/images/dishes/butter-chicken.jpg',
    'non_veg', 18900, 13900, 500, ARRAY['chicken', 'jeera rice', 'spices', 'mint chutney'], 'spicy', 530, 1, 4.7, 123, 430, TRUE, FALSE, FALSE, FALSE
  )
ON CONFLICT (restaurant_id, slug) DO NOTHING;

-- Sample Coupons
INSERT INTO public.coupons (id, code, title, description, discount_type, discount_value, min_order_paise, max_discount_paise, usage_limit, used_count, is_active) VALUES
  ('44444444-4444-4444-8444-444444444401', 'CRAVE20', '20% Off Orders Above ₹149', 'Get 20% off up to ₹60 on orders of ₹149 or more.', 'percent', 20, 14900, 6000, 5000, 42, TRUE),
  ('44444444-4444-4444-8444-444444444402', 'FIRST25', 'Flat ₹25 Off First Order', 'Instant ₹25 savings on orders ₹99 and above.', 'flat', 2500, 9900, 2500, 5000, 18, TRUE),
  ('44444444-4444-4444-8444-444444444403', 'SMART50', 'Flat ₹50 Off Feasts', 'Save ₹50 on family & dinner-for-two orders above ₹249.', 'flat', 5000, 24900, 5000, 2000, 9, TRUE),
  ('44444444-4444-4444-8444-444444444404', 'HOTEL30', '30% Off Hotel Specials', 'Get 30% extra off up to ₹75 on partner hotel orders ₹179+.', 'percent', 30, 17900, 7500, 4000, 27, TRUE),
  ('44444444-4444-4444-8444-444444444405', 'BIRYANI40', 'Flat ₹40 Off Biryani & Combos', 'Instant ₹40 off on orders ₹169+ from biryani & meal hotels.', 'flat', 4000, 16900, 4000, 3500, 19, TRUE),
  ('44444444-4444-4444-8444-444444444406', 'FREEDEL99', 'Bonus ₹15 Off ₹99+ Orders', 'Stack ₹15 extra savings on top of ₹0 free delivery at ₹99+.', 'flat', 1500, 9900, 1500, 6000, 54, TRUE)
ON CONFLICT (code) DO NOTHING;

-- Sample Offers
INSERT INTO public.offers (id, restaurant_id, title, description, discount_type, discount_value, min_order_paise, max_discount_paise, badge_text, is_active) VALUES
  ('55555555-5555-4555-8555-555555555501', NULL, 'Free Delivery Above ₹99', 'Every CraveCraft order of ₹99+ gets ₹0 delivery fee automatically across India.', 'flat', 2900, 9900, 2900, 'FREE DELIVERY ₹99+', TRUE),
  ('55555555-5555-4555-8555-555555555502', '22222222-2222-4222-8222-222222222201', 'SpiceCraft Biryani Fiesta', 'Up to 30% off Hyderabadi Dum Biryanis & Combo Thalis.', 'percent', 30, 9900, 12000, 'UP TO 30% OFF', TRUE),
  ('55555555-5555-4555-8555-555555555503', '22222222-2222-4222-8222-222222222202', 'GreenBowl Wellness Deal', 'Save 26% on protein bowls & millet khichdi.', 'percent', 26, 9900, 6000, '26% OFF', TRUE),
  ('55555555-5555-4555-8555-555555555504', '22222222-2222-4222-8222-222222222243', 'Hyderabad Heritage Dum Deal', 'Flat 26% off Zafrani Chicken Biryani & Nizami Combos.', 'percent', 26, 14900, 10000, 'FLAT 26% OFF', TRUE),
  ('55555555-5555-4555-8555-555555555505', '22222222-2222-4222-8222-222222222225', 'Vijayawada Boneless Pulao Offer', 'Save up to 27% on Bezawada Pulao & Gongura Combos.', 'percent', 27, 9900, 9000, '27% OFF PULAO', TRUE),
  ('55555555-5555-4555-8555-555555555506', '22222222-2222-4222-8222-222222222219', 'Kadapa Rayalaseema Special', 'Up to 29% off Kadapa Dum Biryani & Ragi Sangati Bowls.', 'percent', 29, 9900, 8500, '29% OFF KADAPA', TRUE),
  ('55555555-5555-4555-8555-555555555507', '22222222-2222-4222-8222-222222222220', 'Morning Tiffin & Meals Saver', 'Erra Karam Ghee Dosa from ₹75 & 25% off Full Meals Thali.', 'percent', 25, 6900, 6000, 'TIFFINS ₹69+', TRUE),
  ('55555555-5555-4555-8555-555555555508', '22222222-2222-4222-8222-222222222230', 'Guntur Spicy Gongura Fest', '28% off Guntur Mirchi Karam Dosa & Gongura Chicken Biryani.', 'percent', 28, 9900, 7500, '28% OFF GUNTUR', TRUE),
  ('55555555-5555-4555-8555-555555555509', '22222222-2222-4222-8222-222222222228', 'Tirupati Pure Veg Temple Meals', '28% off Ghee Idli Vada & Satvik Full Veg Meals.', 'percent', 28, 9900, 7000, '28% OFF VEG', TRUE),
  ('55555555-5555-4555-8555-555555555510', '22222222-2222-4222-8222-222222222223', 'Vizag Bamboo Biryani Deal', 'Save 27% on Bamboo Chicken Biryani & Fry-Piece Bowls.', 'percent', 27, 9900, 8000, '27% OFF VIZAG', TRUE),
  ('55555555-5555-4555-8555-555555555511', '22222222-2222-4222-8222-222222222247', 'Warangal Kakatiya Kodi Deal', 'Up to 28% off Warangal Kodi Pulao & Telangana Veg Thali.', 'percent', 28, 9900, 8000, '28% OFF WARANGAL', TRUE),
  ('55555555-5555-4555-8555-555555555512', '22222222-2222-4222-8222-222222222234', 'Kakinada Grand Banana-Leaf Deal', '27% off Legend Banana-Leaf Thali & Madatha Kaja Box.', 'percent', 27, 9900, 7000, '27% OFF THALI', TRUE),
  ('55555555-5555-4555-8555-555555555513', '22222222-2222-4222-8222-222222222203', 'South Indian Mini Meal Value', 'Tiffins starting under ₹99 with up to 31% off!', 'percent', 31, 6900, 5000, 'UP TO 31% OFF', TRUE),
  ('55555555-5555-4555-8555-555555555514', '22222222-2222-4222-8222-222222222204', 'Pizza, Burger & Sundae Treat', 'Flat 30% off Belgian Choco Sundaes & Stone-Baked Pizzas.', 'percent', 30, 11900, 9000, '30% OFF TREATS', TRUE),
  ('55555555-5555-4555-8555-555555555515', '22222222-2222-4222-8222-222222222222', 'Dessert & Cool Drinks Happy Hour', 'Up to 29% off Rasmalai, Mango Lassi, Sundaes & Cakes.', 'percent', 29, 7500, 6000, '29% OFF SWEETS', TRUE)
ON CONFLICT (id) DO NOTHING;
