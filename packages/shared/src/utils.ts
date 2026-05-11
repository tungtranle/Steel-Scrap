// ==========================================
// SSTMS Shared Utils — Format + Validation
// ==========================================
// Rule R01: NUMERIC(15,2) — these formatters work with number type
// Rule: Intl.NumberFormat('vi-VN') — KHÔNG format thủ công

/**
 * Format số tiền VNĐ với separator. LUÔN dùng helper này.
 * @example formatVND(50000000) → "50.000.000 ₫"
 */
export function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format số tiền VNĐ ngắn gọn cho dashboard.
 * @example formatVNDShort(50000000) → "50 triệu"
 */
export function formatVNDShort(amount: number): string {
  if (Math.abs(amount) >= 1_000_000_000) {
    return `${(amount / 1_000_000_000).toFixed(1)} tỷ`;
  }
  if (Math.abs(amount) >= 1_000_000) {
    return `${Math.round(amount / 1_000_000)} triệu`;
  }
  return formatVND(amount);
}

/**
 * Format trọng lượng tấn (3 decimals).
 * @example formatTons(25.500) → "25,500 tấn"
 */
export function formatTons(tons: number): string {
  return `${new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  }).format(tons)} tấn`;
}

/**
 * Chuẩn hóa biển số xe: uppercase, bỏ dấu cách thừa.
 * @example normalizePlate("51a 123.45") → "51A-123.45"
 */
export function normalizePlate(plate: string): string {
  return plate
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '-');
}

/**
 * Validate SĐT Việt Nam (E.164 or local).
 * @example isValidVNPhone("0912345678") → true
 */
export function isValidVNPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  return /^(0|\+84)[3-9]\d{8}$/.test(cleaned);
}

/**
 * Chuẩn hóa SĐT sang format E.164.
 * @example normalizePhone("0912345678") → "+84912345678"
 */
export function normalizePhone(phone: string): string {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+84')) return cleaned;
  if (cleaned.startsWith('0')) return `+84${cleaned.slice(1)}`;
  return cleaned;
}

/**
 * Map LGH status sang label tiếng Việt.
 */
export const LGH_STATUS_LABELS: Record<string, string> = {
  pending_confirm: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  registered_nm: 'Đã đăng ký NM',
  nm_accepted: 'NM chấp nhận',
  in_transit: 'Đang vận chuyển',
  at_gate: 'Tại cổng NM',
  weighed: 'Đã cân',
  nm_confirmed: 'NM xác nhận ✓',
  settled: 'Đã quyết toán',
  rejected: 'Bị từ chối',
  cancelled: 'Đã huỷ',
};

/**
 * Map LGH status sang color token.
 */
export const LGH_STATUS_COLORS: Record<string, string> = {
  pending_confirm: '#8B95A2',
  confirmed: '#2A72B8',
  registered_nm: '#7B61FF',
  nm_accepted: '#1E7A4E',
  in_transit: '#D4820A',
  at_gate: '#C06C06',
  weighed: '#5AA3D9',
  nm_confirmed: '#1E7A4E',
  settled: '#0D4A2D',
  rejected: '#C0392B',
  cancelled: '#5A6674',
};

/**
 * Valid state transitions for LGH state machine.
 * Used for client-side validation before API call.
 */
export const VALID_LGH_TRANSITIONS: Record<string, string[]> = {
  pending_confirm: ['confirmed', 'cancelled'],
  confirmed: ['registered_nm', 'cancelled'],
  registered_nm: ['nm_accepted', 'cancelled'],
  nm_accepted: ['in_transit', 'cancelled'],
  in_transit: ['at_gate', 'cancelled'],
  at_gate: ['weighed', 'cancelled'],
  weighed: ['nm_confirmed', 'rejected', 'cancelled'],
  nm_confirmed: ['settled', 'cancelled'],
  settled: [],
  rejected: ['cancelled'],
  cancelled: [],
};
