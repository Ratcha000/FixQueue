export const MONTHS_FULL = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
const WEEKDAYS = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];

/** 2026-10-23 -> 23/10/69 (หรือ ศุกร์ 23/10/69 เมื่อ weekday) ปีเป็น พ.ศ. 2 หลัก */
export function thaiDate(dateStr, { weekday = false } = {}) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.slice(0, 10).split('-').map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const pad = (n) => String(n).padStart(2, '0');
  return `${weekday ? `${WEEKDAYS[wd]} ` : ''}${pad(d)}/${pad(m)}/${String(y + 543).slice(-2)}`;
}

/** 2027-01-19 -> 19 มกราคม 2570 */
export function thaiDateLong(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.slice(0, 10).split('-').map(Number);
  return `${d} ${MONTHS_FULL[m - 1]} ${y + 543}`;
}

/** ลูกค้ามักพิมพ์ปี พ.ศ. ลงช่องวันที่ (ซึ่งรับ ค.ศ.): 2570-01-19 -> 2027-01-19 */
export function toCEDate(s) {
  const m = /^(\d{4})(-\d{2}-\d{2})$/.exec(s || '');
  if (!m || Number(m[1]) < 2400) return s;
  return `${Number(m[1]) - 543}${m[2]}`;
}

/** 2026-10-23 14:05:00 -> 23/10/69 เวลา 14:05 น. */
export function thaiDateTime(s) {
  if (!s) return '';
  return `${thaiDate(s)} เวลา ${s.slice(11, 16)} น.`;
}

/** เลขคิวจากรหัส เช่น A01-101169-7769 → A01 */
export const queueNo = (code) => String(code || '').split('-')[0];

export const STATUS_LABEL = {
  waiting: 'รอแก้ไข',
  in_progress: 'กำลังแก้ไข',
  done: 'แก้ไขเสร็จแล้ว',
};

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // สำรองสำหรับเบราว์เซอร์ที่ไม่รองรับ clipboard API
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}
