-- ==============================================================================
-- DubaiFragrance.my — Idempotent Initial Seed Data (001_initial_seed.sql)
-- Safe to re-run (uses INSERT IGNORE). Does NOT create hardcoded admin passwords;
-- the first Super Admin is created securely through /install/index.php.
-- ==============================================================================

SET NAMES utf8mb4;

-- 1. RBAC Roles
INSERT IGNORE INTO roles (id, name, slug, description) VALUES
(1, 'Super Admin', 'super_admin', 'Full unrestricted access to all store, financial, and security settings'),
(2, 'Store Manager', 'store_manager', 'Manages products, orders, customers, coupons, and homepage content'),
(3, 'Order Fulfillment', 'order_fulfillment', 'Manages orders, shipping tracking, and inventory dispatch'),
(4, 'Catalogue Editor', 'catalogue_editor', 'Manages products, brands, categories, and photography');

-- 2. RBAC Permissions
INSERT IGNORE INTO permissions (name, slug, module) VALUES
('View Analytics Dashboard', 'dashboard.view', 'dashboard'),
('Manage Products & Inventory', 'products.manage', 'catalogue'),
('Import Authorized Catalogue', 'catalogue.import', 'catalogue'),
('Manage Brands & Categories', 'taxonomy.manage', 'catalogue'),
('Manage Orders & Fulfillment', 'orders.manage', 'orders'),
('Process Refunds & Cancellations', 'orders.refund', 'orders'),
('View & Manage Customers', 'customers.manage', 'customers'),
('Manage Coupons & Discounts', 'coupons.manage', 'marketing'),
('Manage Shipping Zones', 'shipping.manage', 'shipping'),
('View Payment Transactions', 'payments.view', 'payments'),
('Manage Homepage Banners', 'banners.manage', 'content'),
('Manage Newsletter Subscribers', 'newsletter.manage', 'marketing'),
('View Sales & Inventory Reports', 'reports.view', 'reports'),
('Manage Admin Users & Roles', 'admins.manage', 'security'),
('Manage Store Settings', 'settings.manage', 'settings'),
('View Audit & Security Logs', 'audit.view', 'security');

-- Grant Store Manager broad non-security permissions
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 2, id FROM permissions WHERE slug NOT IN ('admins.manage', 'audit.view');

-- Grant Order Fulfillment order & shipping permissions
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 3, id FROM permissions WHERE slug IN ('dashboard.view', 'orders.manage', 'shipping.manage', 'payments.view');

-- Grant Catalogue Editor catalogue & banner permissions
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 4, id FROM permissions WHERE slug IN ('dashboard.view', 'products.manage', 'taxonomy.manage', 'banners.manage');

-- 3. Luxury Arabian Perfume Brands
INSERT IGNORE INTO brands (id, name, slug, origin_country, description, is_featured, sort_order) VALUES
(1, 'Lattafa', 'lattafa', 'Dubai, UAE', 'Iconic Dubai fragrance house celebrated for opulent amber, gourmand, and oud compositions.', 1, 1),
(2, 'Afnan', 'afnan', 'Dubai, UAE', 'Contemporary Emirati perfumery crafting bold evening elixirs and refined modern classics.', 1, 2),
(3, 'Armaf', 'armaf', 'Dubai, UAE', 'Globally acclaimed UAE parfum atelier known for signature longevity and sculptural flacons.', 1, 3),
(4, 'Rasasi', 'rasasi', 'Dubai, UAE', 'Heritage family perfume house founded in Dubai in 1979 blending Oriental and Western artistry.', 1, 4),
(5, 'Ahmed Al Maghribi', 'ahmed-al-maghribi', 'UAE', 'Artisanal Gulf perfumer specializing in high-oil-concentration oud, musk, and rose extraits.', 1, 5),
(6, 'French Avenue', 'french-avenue', 'Dubai, UAE', 'Niche-inspired Dubai collection uniting Parisian refinement with Arabian warmth.', 1, 6),
(7, 'Swiss Arabian', 'swiss-arabian', 'Sharjah, UAE', 'The UAE pioneer house marrying Swiss precision with royal Arabian perfumery traditions.', 1, 7),
(8, 'Zimaya', 'zimaya', 'Dubai, UAE', 'Modern luxury house offering expressive signature scents in sculptural presentation.', 1, 8);

-- 4. Categories
INSERT IGNORE INTO categories (id, name, slug, description, is_featured, sort_order) VALUES
(1, 'For Her', 'for-her', 'Luminous florals, Damascus rose, velvet vanilla, and radiant amber perfumes crafted for women.', 1, 1),
(2, 'For Him', 'for-him', 'Commanding smoked oud, spiced cardamom, leather, and crisp Mediterranean woods.', 1, 2),
(3, 'Unisex', 'unisex', 'Signature Arabian extraits designed to transcend convention with balanced spice, musk, and resin.', 1, 3),
(4, 'Travel Sets', 'travel-sets', 'Curated 15ml–30ml discovery atomizers and luxury presentation gift coffrets.', 1, 4),
(5, 'Oud & Attar', 'oud-attar', 'Concentrated agarwood blends, royal balsam extraits, and alcohol-free perfume oils.', 0, 5),
(6, 'Bukhoor', 'bukhoor', 'Artisanal UAE agarwood chips soaked in rose, saffron, and amber oils for home scenting.', 0, 6),
(7, 'Air Freshener', 'air-freshener', 'Fine-mist luxury Arabian room, curtain, and linen sprays crafted for lasting warmth.', 0, 7);

-- 5. Malaysia Shipping Zones & Methods (MYR)
INSERT IGNORE INTO shipping_zones (id, name, states_json) VALUES
(1, 'Peninsular Malaysia', '["Johor","Kedah","Kelantan","Melaka","Negeri Sembilan","Pahang","Perak","Perlis","Pulau Pinang","Selangor","Terengganu","W.P. Kuala Lumpur","W.P. Putrajaya"]'),
(2, 'Sabah, Sarawak & Labuan', '["Sabah","Sarawak","W.P. Labuan"]');

INSERT IGNORE INTO shipping_methods (id, zone_id, name, carrier, flat_rate, free_shipping_threshold, estimated_days, sort_order) VALUES
(1, 1, 'Standard Courier (Peninsular MY)', 'J&T / Ninjavan', 9.00, 250.00, '1–3 business days', 1),
(2, 1, 'Express Insured Delivery (Klang Valley)', 'Lalamove / DHL eCommerce', 16.00, 450.00, 'Same / Next business day', 2),
(3, 2, 'Standard Air Parcel (East Malaysia)', 'Pos Laju / DHL', 18.00, 350.00, '3–5 business days', 1);

-- 6. Sample Luxury Perfumes (MYR Pricing)
INSERT IGNORE INTO products
(id, brand_id, name, slug, sku, concentration, gender, short_description, description, top_notes, heart_notes, base_notes, ingredients, regular_price, sale_price, stock_quantity, is_featured, is_new_arrival, is_bestseller, status)
VALUES
(1, 1, 'Desert Rose Amber & Spice', 'desert-rose-amber-spice', 'DF-LAT-001', 'Eau de Parfum', 'unisex',
 'Spiced Ceylon cinnamon, Damascus rose petals, and warm golden amber resin inspired by Dubai dusk.',
 'An enveloping Arabian gourmand-floral signature opening with warm cinnamon bark and bright bergamot before blooming into crushed Damascus rose and caramelized amber.',
 'Cinnamon Bark, Bergamot, Pink Pepper', 'Damascus Rose, Praline, Date Nectar', 'Golden Amber, Bourbon Vanilla, Benzoin',
 'Alcohol Denat., Parfum (Fragrance), Aqua (Water), Linalool, Limonene, Coumarin, Cinnamal.', 189.00, 159.00, 42, 1, 1, 1, 'active'),

(2, 5, 'Al Oudh Al Malaki Royal Balsam', 'al-oudh-al-malaki-royal-balsam', 'DF-AAM-002', 'Eau de Parfum', 'for_him',
 'Resinous Cambodian agarwood wrapped in saffron threads, smoked balsam, and dark mahogany.',
 'A regal interpretation of classical Arabian oud crafted for evening wear in Malaysia’s warm climate, delivering effortless projection for over 10 hours.',
 'Kashmiri Saffron, Black Cardamom, Nutmeg', 'Aged Agarwood, Royal Balsam, Incense', 'Dark Patchouli, Leather, Labdanum',
 'Alcohol Denat., Parfum (Fragrance), Aqua (Water), Eugenol, Limonene, Alpha-Isomethyl Ionone.', 265.00, NULL, 18, 1, 0, 1, 'active'),

(3, 8, 'Eliza Blush Rose Crystal', 'eliza-blush-rose-crystal', 'DF-ZIM-003', 'Eau de Parfum', 'for_her',
 'Velvety peony, Turkish rosewater, lychee mist, and cashmere white musk in a faceted crystal flacon.',
 'Romantic yet poised, Eliza opens with sparkling lychee and Mandarin peel before settling into airy rosewater, pink peony, and clean skin musk.',
 'Lychee, Pink Grapefruit, Pear Blossom', 'Turkish Rose, Peony, Jasmine Sambac', 'Cashmere Musk, White Cedar, Soft Vanilla',
 'Alcohol Denat., Parfum (Fragrance), Aqua (Water), Citronellol, Geraniol, Linalool.', 210.00, 185.00, 31, 1, 1, 1, 'active'),

(4, 2, 'Aurora Nocturne Extrait', 'aurora-nocturne-extrait', 'DF-AFN-004', 'Extrait de Parfum', 'for_him',
 'High-concentration smoked ambergris, cardamom pod, roasted tonka, and charred cedarwood.',
 'Blended at 28% oil concentration for unforgettable night longevity, Aurora balances crisp aromatic spice with deep balsamic woods.',
 'Guatemalan Cardamom, Elemi, Grapefruit Zest', 'Smoked Amber, Lavender Absolute, Clary Sage', 'Roasted Tonka, Vetiver, Charred Cedar',
 'Alcohol Denat., Parfum (Fragrance), Aqua (Water), Coumarin, Limonene, Linalool.', 245.00, NULL, 9, 1, 0, 1, 'active'),

(5, 4, 'Majestic Musk Arabian Parfum', 'majestic-musk-arabian-parfum', 'DF-RAS-005', 'Eau de Parfum', 'unisex',
 'Pure white Tahara musk layered with orange blossom, iris butter, and warm sandalwood.',
 'Clean, luminous, and unmistakably refined. Majestic Musk pairs powdery iris and golden citrus with creamy Mysore sandalwood.',
 'Neroli, White Tea, Bergamot', 'Iris Butter, Orange Blossom, White Musk', 'Sandalwood, Ambrette Seed, Soft Amber',
 'Alcohol Denat., Parfum (Fragrance), Aqua (Water), Limonene, Citral, Linalool.', 229.00, 199.00, 26, 1, 1, 0, 'active');

INSERT IGNORE INTO product_categories (product_id, category_id) VALUES
(1, 3), (2, 2), (2, 5), (3, 1), (4, 2), (5, 3);

INSERT IGNORE INTO product_variants (product_id, sku, size_label, volume_ml, regular_price, sale_price, stock_quantity, is_default) VALUES
(1, 'DF-LAT-001-100', '100ml EDP', 100, 189.00, 159.00, 30, 1),
(1, 'DF-LAT-001-15', '15ml Travel Spray', 15, 59.00, NULL, 12, 0),
(2, 'DF-AAM-002-100', '100ml EDP', 100, 265.00, NULL, 14, 1),
(2, 'DF-AAM-002-50', '50ml EDP', 50, 165.00, NULL, 4, 0),
(3, 'DF-ZIM-003-75', '75ml EDP', 75, 210.00, 185.00, 31, 1),
(4, 'DF-AFN-004-50', '50ml Extrait', 50, 245.00, NULL, 9, 1),
(5, 'DF-RAS-005-100', '100ml EDP', 100, 229.00, 199.00, 26, 1);

-- 7. Promotional Coupons
INSERT IGNORE INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, is_active) VALUES
('WELCOME10', '10% off your first luxury fragrance order (min. RM150)', 'percentage', 10.00, 150.00, 60.00, 500, 1),
('DUBAI25', 'RM25 instant rebate on orders above RM300', 'fixed_myr', 25.00, 300.00, 25.00, 250, 1);

-- 8. Store Settings
INSERT IGNORE INTO settings (setting_group, setting_key, setting_value) VALUES
('general', 'store_name', 'DubaiFragrance.my'),
('general', 'store_tagline', 'Authentic Luxury Dubai & Arabian Perfumery in Malaysia'),
('general', 'currency_code', 'MYR'),
('general', 'currency_symbol', 'RM'),
('general', 'announcement_bar', 'Complimentary Insured Peninsular Delivery on Orders Above RM250 · 100% Authentic UAE Imports'),
('contact', 'support_email', 'concierge@dubaifragrance.my'),
('contact', 'support_phone', '+60 3-2789 4410'),
('contact', 'whatsapp_number', '60122894410'),
('contact', 'store_address', 'Suite 18-04, Menara Prestige, Jalan Pinang, 50450 Kuala Lumpur, Malaysia'),
('social', 'instagram_url', 'https://instagram.com/dubaifragrance.my'),
('social', 'tiktok_url', 'https://tiktok.com/@dubaifragrance.my'),
('social', 'facebook_url', 'https://facebook.com/dubaifragrance.my');
