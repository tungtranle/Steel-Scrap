-- =============================================
-- SSTMS Migration 001: Core tables + RLS
-- Sprint 1 (M10 Auth + M1 Master Data foundation)
-- Rules: R01 (NUMERIC), R02 (RLS), R05 (Audit)
-- =============================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- 1. User Profiles (extends Supabase auth.users)
-- =============================================
CREATE TABLE profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL,
  phone       TEXT UNIQUE,
  role        TEXT NOT NULL CHECK (role IN ('ncc','driver','dispatcher','gate_guard','accountant','director','viewer')),
  factory_id  UUID,                            -- gate_guard bound to specific factory
  status      TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','inactive')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- 2. Suppliers (NCC)
-- =============================================
CREATE TABLE suppliers (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                   TEXT NOT NULL,
  type                   TEXT NOT NULL CHECK (type IN ('xe_le','co','chu_bai')),
  phone                  TEXT NOT NULL UNIQUE,
  payment_terms_days     INTEGER NOT NULL DEFAULT 7,
  bank_accounts          JSONB NOT NULL DEFAULT '[]',
  status                 TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','inactive')),
  ncc_score              INTEGER,
  user_id                UUID REFERENCES auth.users(id),
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- 3. Vehicles
-- =============================================
CREATE TABLE vehicles (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plate_number    TEXT NOT NULL UNIQUE,
  capacity_tons   NUMERIC(10,3),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- 4. Vehicle ↔ Supplier (N-N)
-- =============================================
CREATE TABLE vehicle_supplier_links (
  vehicle_id   UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  supplier_id  UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  linked_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (vehicle_id, supplier_id)
);

-- =============================================
-- 5. Factories (seed 8 NM)
-- =============================================
CREATE TABLE factories (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                   TEXT NOT NULL,
  code                   TEXT NOT NULL UNIQUE,
  address                TEXT,
  result_delivery_type   TEXT CHECK (result_delivery_type IN ('realtime','batch_9am')),
  registration_channel   TEXT,
  registration_template  JSONB,
  parser_config          JSONB,
  payment_terms_days     INTEGER NOT NULL DEFAULT 30,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- 6. Scrap Grades
-- =============================================
CREATE TABLE scrap_grades (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  internal_code   TEXT NOT NULL UNIQUE,
  factory_names   JSONB NOT NULL DEFAULT '{}',
  description     TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- 7. Audit Logs (R05: bắt buộc)
-- =============================================
CREATE TABLE audit_logs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name    TEXT NOT NULL,
  record_id     UUID NOT NULL,
  action        TEXT NOT NULL,
  field_name    TEXT,
  old_value     TEXT,
  new_value     TEXT,
  performed_by  UUID NOT NULL,
  performed_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reason        TEXT
);

-- =============================================
-- INDEXES
-- =============================================
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_suppliers_phone ON suppliers(phone);
CREATE INDEX idx_suppliers_status ON suppliers(status);
CREATE INDEX idx_vehicles_plate ON vehicles(plate_number);
CREATE INDEX idx_audit_table_record ON audit_logs(table_name, record_id);

-- =============================================
-- ROW-LEVEL SECURITY (R02: NCC isolation at DB level)
-- =============================================

-- Profiles: users can only read their own profile
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own profile"
  ON profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Service role manages profiles"
  ON profiles FOR ALL
  USING (auth.role() = 'service_role');

-- Suppliers: NCC can only see their own record
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "NCC sees own supplier record"
  ON suppliers FOR SELECT
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('dispatcher','accountant','director','viewer')
    )
  );

CREATE POLICY "Internal roles manage suppliers"
  ON suppliers FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('dispatcher','accountant','director')
    )
  );

-- Vehicles: everyone can read (needed for lookup)
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users read vehicles"
  ON vehicles FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Internal roles manage vehicles"
  ON vehicles FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('dispatcher','director')
    )
  );

-- Factories: everyone can read
ALTER TABLE factories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users read factories"
  ON factories FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Director manages factories"
  ON factories FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'director'
    )
  );

-- Scrap grades: everyone can read
ALTER TABLE scrap_grades ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users read scrap_grades"
  ON scrap_grades FOR SELECT
  USING (auth.role() = 'authenticated');

-- Audit logs: only director can read
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Director reads audit logs"
  ON audit_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'director'
    )
  );

CREATE POLICY "System inserts audit logs"
  ON audit_logs FOR INSERT
  WITH CHECK (true);

-- =============================================
-- SEED DATA: 8 Nhà Máy
-- =============================================
INSERT INTO factories (name, code, result_delivery_type, registration_channel, payment_terms_days) VALUES
  ('Hòa Phát', 'HP', 'realtime', 'email', 30),
  ('Formosa', 'FM', 'batch_9am', 'excel', 45),
  ('VN Steel', 'VNS', 'batch_9am', 'email', 30),
  ('Pomina', 'PM', 'realtime', 'zalo', 30),
  ('Việt Ý', 'VY', 'batch_9am', 'email', 30),
  ('Thái Nguyên', 'TN', 'batch_9am', 'portal', 45),
  ('Minh Ngọc', 'MN', 'realtime', 'zalo', 30),
  ('Dana Ý', 'DY', 'batch_9am', 'email', 30);

-- SEED DATA: Loại phế
INSERT INTO scrap_grades (internal_code, factory_names, description) VALUES
  ('HMS1', '{"HP": "Sắt phế loại 1", "FM": "HMS Grade A", "VNS": "Phế 1"}', 'Heavy Melting Steel 1'),
  ('HMS2', '{"HP": "Sắt phế loại 2", "FM": "HMS Grade B", "VNS": "Phế 2"}', 'Heavy Melting Steel 2'),
  ('PIPE', '{"HP": "Ống thép phế", "FM": "Pipe Scrap"}', 'Pipe and Tube Scrap'),
  ('SHRED', '{"HP": "Phế nghiền", "FM": "Shredded Steel"}', 'Shredded Steel Scrap'),
  ('CAST', '{"HP": "Gang phế", "FM": "Cast Iron Scrap"}', 'Cast Iron Scrap');
