import { thaiDate, toCEDate } from '../format.js';

/**
 * ช่องเลือกวันที่ที่แสดงเป็นแบบไทย (อา. 13/12/69) เหมือนส่วนอื่นของเว็บ
 * ข้างใต้ยังเป็น <input type="date"> ของเบราว์เซอร์ (โปร่งใส) กดแล้วเปิดปฏิทินเดิมของเครื่อง
 * value / onChange เป็น YYYY-MM-DD (ค.ศ.)
 */
export default function ThaiDateInput({ value, onChange, className = '', ...props }) {
  const openPicker = (e) => {
    try { e.currentTarget.showPicker?.(); } catch { /* เบราว์เซอร์เก่า: ใช้การกดปกติ */ }
  };
  return (
    <span className={`thai-date-input ${className}`}>
      <span className="thai-date-text" aria-hidden="true">
        {value ? thaiDate(value, { weekday: true }) : 'เลือกวันที่'}
      </span>
      <svg className="thai-date-icon" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3.5" y="5" width="17" height="15" rx="2" />
        <path d="M3.5 10h17M8 3v4M16 3v4" />
      </svg>
      <input
        type="date"
        value={value}
        onClick={openPicker}
        // ถ้าพิมพ์ปี พ.ศ. มา แปลงเป็น ค.ศ. ให้
        onChange={(e) => e.target.value && onChange(toCEDate(e.target.value))}
        {...props}
      />
    </span>
  );
}
