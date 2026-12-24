-- Umar Furniture Manufacturing — Complete Store Seed Data
-- Safe to run on existing database: updates business_settings to furniture & seeds categories/products.

UPDATE business_settings
SET
  business_type = 'furniture',
  company_name = 'UMAR FURNITURE MANUFACTURING',
  company_address = '600069, Seven Hills Nagar, Thandalam, Kundrathur, Chennai, Tamil Nadu 600069',
  company_phone = '76959 84435 / 83445 55561 / 82206 06527',
  company_gstin = '33AGXPH5017M1Z0',
  invoice_prefix = 'UF'
WHERE id = 1;

-- Ensure Umar Furniture Categories exist
INSERT IGNORE INTO categories (business_type, name) VALUES
('furniture', 'Sofas'),
('furniture', 'Cots & Beds'),
('furniture', 'Wardrobes & Bero'),
('furniture', 'TV Showcase'),
('furniture', 'Tables & Dressing'),
('furniture', 'Pooja Room'),
('furniture', 'Customised Collection');

-- Seed Umar Furniture Catalogue Products
INSERT IGNORE INTO products (uuid, business_type, name, category_id, barcode, selling_price, mrp, retail_price, stock_qty, attributes)
SELECT UUID(), 'furniture', 'Wooden Sofa (5-Year Warranty Foam)', id, 'UF-SOFA-001', 22500.00, 28000.00, 22500.00, 10, '{"material":"wood","warranty":"3 Years Warranty"}' FROM categories WHERE business_type='furniture' AND name='Sofas' LIMIT 1;

INSERT IGNORE INTO products (uuid, business_type, name, category_id, barcode, selling_price, mrp, retail_price, stock_qty, attributes)
SELECT UUID(), 'furniture', 'L Corner Sofa', id, 'UF-SOFA-002', 10000.00, 15000.00, 10000.00, 8, '{"material":"fabric","warranty":"3 Years Warranty"}' FROM categories WHERE business_type='furniture' AND name='Sofas' LIMIT 1;

INSERT IGNORE INTO products (uuid, business_type, name, category_id, barcode, selling_price, mrp, retail_price, stock_qty, attributes)
SELECT UUID(), 'furniture', '3-Set Sofa', id, 'UF-SOFA-003', 9500.00, 12500.00, 9500.00, 12, '{"material":"fabric","warranty":"3 Years Warranty"}' FROM categories WHERE business_type='furniture' AND name='Sofas' LIMIT 1;

INSERT IGNORE INTO products (uuid, business_type, name, category_id, barcode, selling_price, mrp, retail_price, stock_qty, attributes)
SELECT UUID(), 'furniture', '3+1+1 Sofa Set', id, 'UF-SOFA-004', 16000.00, 20000.00, 16000.00, 6, '{"material":"fabric","warranty":"3 Years Warranty"}' FROM categories WHERE business_type='furniture' AND name='Sofas' LIMIT 1;

INSERT IGNORE INTO products (uuid, business_type, name, category_id, barcode, selling_price, mrp, retail_price, stock_qty, attributes)
SELECT UUID(), 'furniture', 'Sofa Cum Bed', id, 'UF-SOFA-005', 32000.00, 35000.00, 32000.00, 5, '{"material":"fabric","warranty":"3 Years Warranty"}' FROM categories WHERE business_type='furniture' AND name='Sofas' LIMIT 1;

INSERT IGNORE INTO products (uuid, business_type, name, category_id, barcode, selling_price, mrp, retail_price, stock_qty, attributes)
SELECT UUID(), 'furniture', 'Wood Sofa (Teak Wood)', id, 'UF-SOFA-006', 30000.00, 35000.00, 30000.00, 4, '{"material":"wood","warranty":"3 Years Warranty"}' FROM categories WHERE business_type='furniture' AND name='Sofas' LIMIT 1;

INSERT IGNORE INTO products (uuid, business_type, name, category_id, barcode, selling_price, mrp, retail_price, stock_qty, attributes)
SELECT UUID(), 'furniture', 'Low Price Sofa', id, 'UF-SOFA-007', 5500.00, 8500.00, 5500.00, 15, '{"material":"fabric","warranty":"3 Years Warranty"}' FROM categories WHERE business_type='furniture' AND name='Sofas' LIMIT 1;

INSERT IGNORE INTO products (uuid, business_type, name, category_id, barcode, selling_price, mrp, retail_price, stock_qty, attributes)
SELECT UUID(), 'furniture', 'Teak Wood Cot', id, 'UF-COT-001', 16000.00, 20000.00, 16000.00, 10, '{"material":"wood","warranty":"3 Years Warranty"}' FROM categories WHERE business_type='furniture' AND name='Cots & Beds' LIMIT 1;

INSERT IGNORE INTO products (uuid, business_type, name, category_id, barcode, selling_price, mrp, retail_price, stock_qty, attributes)
SELECT UUID(), 'furniture', 'Cot Low Price', id, 'UF-COT-002', 13000.00, 18000.00, 13000.00, 12, '{"material":"wood","warranty":"3 Years Warranty"}' FROM categories WHERE business_type='furniture' AND name='Cots & Beds' LIMIT 1;

INSERT IGNORE INTO products (uuid, business_type, name, category_id, barcode, selling_price, mrp, retail_price, stock_qty, attributes)
SELECT UUID(), 'furniture', 'Diwan', id, 'UF-COT-003', 30000.00, 35000.00, 30000.00, 5, '{"material":"wood","warranty":"3 Years Warranty"}' FROM categories WHERE business_type='furniture' AND name='Cots & Beds' LIMIT 1;

INSERT IGNORE INTO products (uuid, business_type, name, category_id, barcode, selling_price, mrp, retail_price, stock_qty, attributes)
SELECT UUID(), 'furniture', 'Hero Top Foam Mattress / Bed', id, 'UF-BED-001', 15000.00, 25000.00, 15000.00, 10, '{"material":"fabric","warranty":"3 Years Warranty"}' FROM categories WHERE business_type='furniture' AND name='Cots & Beds' LIMIT 1;

INSERT IGNORE INTO products (uuid, business_type, name, category_id, barcode, selling_price, mrp, retail_price, stock_qty, attributes)
SELECT UUID(), 'furniture', 'Wardrobe Single Door Box', id, 'UF-WARD-001', 8500.00, 11000.00, 8500.00, 8, '{"material":"wood","warranty":"3 Years Warranty"}' FROM categories WHERE business_type='furniture' AND name='Wardrobes & Bero' LIMIT 1;

INSERT IGNORE INTO products (uuid, business_type, name, category_id, barcode, selling_price, mrp, retail_price, stock_qty, attributes)
SELECT UUID(), 'furniture', 'Bero (Steel / Wooden)', id, 'UF-WARD-002', 12000.00, 15000.00, 12000.00, 10, '{"material":"metal","warranty":"3 Years Warranty"}' FROM categories WHERE business_type='furniture' AND name='Wardrobes & Bero' LIMIT 1;

INSERT IGNORE INTO products (uuid, business_type, name, category_id, barcode, selling_price, mrp, retail_price, stock_qty, attributes)
SELECT UUID(), 'furniture', 'TV Showcase', id, 'UF-TV-001', 9500.00, 13000.00, 9500.00, 7, '{"material":"wood","warranty":"3 Years Warranty"}' FROM categories WHERE business_type='furniture' AND name='TV Showcase' LIMIT 1;

INSERT IGNORE INTO products (uuid, business_type, name, category_id, barcode, selling_price, mrp, retail_price, stock_qty, attributes)
SELECT UUID(), 'furniture', 'Dressing Table', id, 'UF-TBL-001', 7500.00, 9500.00, 7500.00, 9, '{"material":"wood","warranty":"3 Years Warranty"}' FROM categories WHERE business_type='furniture' AND name='Tables & Dressing' LIMIT 1;

INSERT IGNORE INTO products (uuid, business_type, name, category_id, barcode, selling_price, mrp, retail_price, stock_qty, attributes)
SELECT UUID(), 'furniture', 'Office Workstation / Table', id, 'UF-TBL-002', 8500.00, 11000.00, 8500.00, 10, '{"material":"wood","warranty":"3 Years Warranty"}' FROM categories WHERE business_type='furniture' AND name='Tables & Dressing' LIMIT 1;

INSERT IGNORE INTO products (uuid, business_type, name, category_id, barcode, selling_price, mrp, retail_price, stock_qty, attributes)
SELECT UUID(), 'furniture', 'Pooja Room Wooden Stand / Bero', id, 'UF-POOJA-001', 6500.00, 8500.00, 6500.00, 10, '{"material":"wood","warranty":"3 Years Warranty"}' FROM categories WHERE business_type='furniture' AND name='Pooja Room' LIMIT 1;
