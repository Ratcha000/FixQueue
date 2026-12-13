/** ปุ่มไอคอนดินสอ ใช้เปิดโหมดแก้ไขข้อมูลคิว */
export default function EditIconButton({ label, onClick }) {
  return (
    <button type="button" className="row-icon-btn" aria-label={`แก้ไข${label}`} title={`แก้ไข${label}`} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z" />
        <path d="M14 8l3 3" />
      </svg>
    </button>
  );
}
