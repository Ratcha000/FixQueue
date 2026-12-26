// ข้อมูลตัวอย่างสำหรับเว็บ Demo (สมมติทั้งหมด) — สร้างใหม่ทุกครั้งที่เซิร์ฟเวอร์เริ่มทำงาน
import { todayStr, addDays, thaiDateCode } from './time.js';

const FAMILY = ['family.home01', 'family.home02', 'family.home03', 'family.home04'];
const NAMES = ['somchai', 'malee', 'nattapong', 'pimchanok', 'kittisak', 'wanida', 'anucha', 'supaporn'];

// [สถานะ, PIN] ของคิววันนี้ (PIN 1111 ใช้ลองเช็คคิวได้ ตามที่บอกไว้ในแถบ Demo)
const TODAY = [
  ['done', '4821'], ['done', '7310'], ['done', '2954'],
  ['in_progress', '6047'], ['in_progress', '1111'],
  ['waiting', '3398'], ['waiting', '8562'], ['waiting', '5179'],
];

function queue(date, seq, status, pin, handled = '') {
  const n = String(seq).padStart(2, '0');
  const at = `${date} ${String(8 + seq).padStart(2, '0')}:${String((seq * 7) % 60).padStart(2, '0')}:00`;
  return {
    code: `A${n}-${thaiDateCode(date)}-${pin}`,
    pin,
    seq: String(seq),
    date,
    problem_email: `${NAMES[(seq + Number(date.slice(8))) % NAMES.length]}.demo${n}@gmail.com`,
    family_name: `${FAMILY[seq % FAMILY.length]}@gmail.com`,
    bill_due: addDays(date, 10 + seq * 3),
    status,
    created_at: at,
    updated_at: at,
    handled,
  };
}

export function demoQueues() {
  const today = todayStr();
  const list = TODAY.map(([status, pin], i) => queue(today, i + 1, status, pin, status === 'done' && i === 0 ? '1' : ''));
  // คิวล่วงหน้า ให้ปฏิทินมีตัวเลข
  [[1, ['2045', '9183', '6620']], [2, ['3871', '1502']], [4, ['7734']]].forEach(([d, pins]) => {
    const date = addDays(today, d);
    pins.forEach((pin, i) => list.push(queue(date, i + 1, 'waiting', pin)));
  });
  return list;
}

export function demoSettings() {
  const today = todayStr();
  return [
    { key: 'default_capacity', value: '20' },
    { key: 'max_days_ahead', value: '30' },
    { key: 'line_url', value: process.env.DEMO_LINE_URL || process.env.VITE_LINE_URL || '' },
    { key: 'closed_dates', value: addDays(today, 6) },
    { key: 'announce_heading', value: JSON.stringify({ title: 'ระบบจองคิวร้านตัวอย่าง', subtitle: 'ประกาศและเวลาทำการแอดมินแก้ไข' }) },
    {
      key: 'announce_pink',
      value: JSON.stringify([
        { badge: 'เว็บตัวอย่าง', title: 'ข้อมูลทั้งหมดในเว็บนี้เป็นข้อมูลสมมติ', desc: 'ลองลงคิว เช็คคิว และเข้าหน้าแอดมินได้เลย', rows: [] },
        { badge: 'ประกาศ', title: 'ปิดรับคิวบางวัน', desc: 'ดูวันที่เปิดรับได้ในปฏิทินตอนลงคิว', rows: [{ label: 'คิวต่อวัน', value: '20 คิว' }] },
      ]),
    },
    {
      key: 'announce_time',
      value: JSON.stringify({ show: true, badge: 'เวลาเริ่มแก้ไข', time: '16.00 น.', desc: 'แอดมินเริ่มแก้ไขตามลำดับคิว', rows: [] }),
    },
  ];
}
