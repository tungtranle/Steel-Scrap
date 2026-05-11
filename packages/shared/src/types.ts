// ==========================================
// SSTMS Shared Types — Business Domain Types
// ==========================================
// Rule: Tiền = NUMERIC(15,2) → number in TS
// Rule: Tấn = NUMERIC(10,3) → number in TS
// Không dùng float — DB enforces NUMERIC

// ---- Enums ----

export type SupplierType = 'xe_le' | 'co' | 'chu_bai';
export type SupplierStatus = 'active' | 'suspended' | 'inactive';

export type UserRole =
  | 'ncc'
  | 'driver'
  | 'dispatcher'
  | 'gate_guard'
  | 'accountant'
  | 'director'
  | 'viewer';

export type LghStatus =
  | 'pending_confirm'
  | 'confirmed'
  | 'registered_nm'
  | 'nm_accepted'
  | 'in_transit'
  | 'at_gate'
  | 'weighed'
  | 'nm_confirmed'
  | 'settled'
  | 'rejected'
  | 'cancelled';

export type GateResult = 'valid' | 'invalid' | 'unknown';

export type AdvanceStatus =
  | 'pending_approval'
  | 'approved'
  | 'rejected'
  | 'paid';

export type ParseMethod = 'template' | 'llm_fallback';

export type ImportStatus = 'pending_review' | 'confirmed' | 'rejected';

export type UploadType = 'tare' | 'gross';

// ---- Core Entities ----

export interface Supplier {
  id: string;
  name: string;
  type: SupplierType;
  phone: string;
  payment_terms_days: number;
  bank_accounts: BankAccount[];
  status: SupplierStatus;
  ncc_score: number | null;
  created_at: string;
  updated_at: string;
}

export interface BankAccount {
  bank_name: string;
  account_number: string;
  account_holder: string;
  is_default: boolean;
}

export interface Vehicle {
  id: string;
  plate_number: string;
  capacity_tons: number | null;
  created_at: string;
}

export interface VehicleSupplierLink {
  vehicle_id: string;
  supplier_id: string;
  linked_at: string;
}

export interface Factory {
  id: string;
  name: string;
  code: string;
  address: string | null;
  result_delivery_type: 'realtime' | 'batch_9am';
  registration_channel: string | null;
  registration_template: Record<string, unknown> | null;
  parser_config: Record<string, unknown> | null;
  payment_terms_days: number;
}

export interface ScrapGrade {
  id: string;
  internal_code: string;
  factory_names: Record<string, string>;
  description: string | null;
}

export interface DeliveryOrder {
  id: string;
  lgh_code: string;
  delivery_date: string;
  supplier_id: string;
  factory_id: string;
  vehicle_id: string;
  driver_name: string | null;
  driver_phone: string | null;
  scrap_grade_id: string;
  registered_tons: number | null;
  purchase_price: number; // NUMERIC(15,2)
  sell_price_nm: number;  // NUMERIC(15,2)
  payment_terms_days: number;
  status: LghStatus;
  price_locked: boolean;
  price_unlocked_by: string | null;
  price_unlock_reason: string | null;
  cancelled_by: string | null;
  cancel_reason: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface AdvancePayment {
  id: string;
  supplier_id: string;
  lgh_id: string | null;
  requested_amount: number; // NUMERIC(15,2)
  ai_suggested_amount: number | null;
  approved_amount: number | null;
  actual_paid_amount: number | null;
  status: AdvanceStatus;
  requested_by: string;
  approved_by: string | null;
  approval_note: string | null;
  payment_ref: string | null;
  paid_at: string | null;
  created_at: string;
}

export interface Settlement {
  id: string;
  lgh_id: string;
  supplier_id: string;
  confirmed_tons: number;   // NUMERIC(10,3)
  purchase_price: number;   // NUMERIC(15,2)
  gross_value: number;      // NUMERIC(15,2)
  total_advances: number;   // NUMERIC(15,2)
  settlement_amount: number; // NUMERIC(15,2)
  due_date: string;
  paid_amount: number;
  paid_at: string | null;
  payment_ref: string | null;
  created_at: string;
}

export interface FactoryResult {
  id: string;
  import_id: string;
  lgh_id: string | null;
  plate_number: string;
  confirmed_tons: number | null;
  rejected_tons: number;
  rejection_reason: string | null;
  tare_weight: number | null;
  gross_weight: number | null;
  weigh_timestamp: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  table_name: string;
  record_id: string;
  action: string;
  field_name: string | null;
  old_value: string | null;
  new_value: string | null;
  performed_by: string;
  performed_at: string;
  reason: string | null;
}
