/**
 * ของตกแต่งธีมคริสต์มาส (เฉพาะหน้าลูกค้า)
 * แสดงเองอัตโนมัติช่วง 1 ธ.ค. – 7 ม.ค. หลังจากนั้นหายไปเอง ไม่ต้องลบโค้ด
 * ทุกชิ้นเป็นภาพประกอบ: กดทะลุได้ (pointer-events: none) และ screen reader ข้าม (aria-hidden)
 */

/** ช่วงคริสต์มาส: ธันวาคมทั้งเดือน ถึง 7 มกราคม */
export function isXmasSeason(now = new Date()) {
  const m = now.getMonth(); // 0 = ม.ค.
  return m === 11 || (m === 0 && now.getDate() <= 7);
}

const IMG = (name) => `/xmas/${name}.png`;

// หิมะ: ตำแหน่ง/ขนาด/ความเร็วคงที่ (ไม่สุ่มทุกครั้งที่ render)
const FLAKES = [
  { left: 3, size: 18, dur: 16, delay: -2, sway: 3.6 },
  { left: 11, size: 12, dur: 19, delay: -11, sway: 4.2 },
  { left: 19, size: 22, dur: 14, delay: -6, sway: 3.1 },
  { left: 27, size: 14, dur: 21, delay: -15, sway: 4.8 },
  { left: 36, size: 10, dur: 17, delay: -4, sway: 3.4 },
  { left: 44, size: 20, dur: 15, delay: -9, sway: 4.0 },
  { left: 52, size: 13, dur: 22, delay: -18, sway: 3.8 },
  { left: 60, size: 24, dur: 13, delay: -1, sway: 4.4 },
  { left: 68, size: 11, dur: 20, delay: -13, sway: 3.2 },
  { left: 76, size: 17, dur: 16, delay: -7, sway: 4.6 },
  { left: 84, size: 13, dur: 18, delay: -16, sway: 3.5 },
  { left: 92, size: 21, dur: 15, delay: -3, sway: 4.1 },
  { left: 97, size: 12, dur: 19, delay: -10, sway: 3.9 },
  { left: 7, size: 15, dur: 23, delay: -20, sway: 4.3 },
  { left: 48, size: 16, dur: 24, delay: -22, sway: 3.7 },
  { left: 81, size: 10, dur: 21, delay: -5, sway: 4.9 },
];

/** โคมไฟห้อยใต้แถบบน + ลูกบอลห้อยมุมขวา (วางใน .topbar) */
export function XmasTopbar() {
  return (
    <>
      <span className="xmas-lights" aria-hidden="true" />
      <img src={IMG('ornaments')} alt="" aria-hidden="true" className="xmas-ornaments" width="440" height="370" decoding="async" />
    </>
  );
}

/** หิมะตก (อยู่หลังการ์ด ไม่บังข้อความ) + ของตกแต่งขอบจอ (เฉพาะจอกว้าง) */
export function XmasBackdrop() {
  return (
    <>
      <div className="xmas-snow" aria-hidden="true">
        {FLAKES.map((f, i) => (
          <span
            key={i}
            className={`xmas-flake${i >= 10 ? ' xmas-flake-extra' : ''}`}
            style={{ left: `${f.left}%`, '--size': `${f.size}px`, '--dur': `${f.dur}s`, '--delay': `${f.delay}s`, '--sway': `${f.sway}s` }}
          >
            <img src={IMG('snowflake')} alt="" decoding="async" />
          </span>
        ))}
      </div>
      <div className="xmas-side" aria-hidden="true">
        <img src={IMG('bauble')} alt="" className="xmas-side-bauble" decoding="async" />
        <img src={IMG('star')} alt="" className="xmas-side-star" decoding="async" />
        <img src={IMG('gingerbread')} alt="" className="xmas-side-gingerbread" loading="lazy" decoding="async" />
        <img src={IMG('candy')} alt="" className="xmas-side-candy" loading="lazy" decoding="async" />
      </div>
    </>
  );
}

/** น้องหมาใส่หมวกซานต้าเดินบนขอบ footer */
export function XmasDog() {
  return (
    <div className="xmas-dog-track" aria-hidden="true">
      <div className="xmas-dog-walker">
        <img src={IMG('dog')} alt="" className="xmas-dog" width="360" height="209" loading="lazy" decoding="async" />
      </div>
    </div>
  );
}
