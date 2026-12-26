import { Link } from 'react-router-dom';
import { DEMO_PIN, DEMO_ADMIN_PASSWORD } from '../brand.js';

/** แถบบอกว่าเป็นเว็บตัวอย่าง แสดงบนสุดทุกหน้า */
export default function DemoBanner() {
  return (
    <div className="demo-banner" role="note">
      <strong>เว็บตัวอย่าง (Demo)</strong>
      <span>ข้อมูลทั้งหมดเป็นข้อมูลสมมติ ลองกรอกได้เลย ระบบจะรีเซ็ตเอง</span>
      <span className="demo-banner-tips">
        <Link to={`/check`}>ลองเช็คคิวด้วย PIN {DEMO_PIN}</Link>
        {' · '}
        <Link to="/admin">ลองหน้าแอดมิน (รหัส {DEMO_ADMIN_PASSWORD})</Link>
        {' · '}
        <Link to="/contact">สนใจทำเว็บแบบนี้</Link>
      </span>
    </div>
  );
}
