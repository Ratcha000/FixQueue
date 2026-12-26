import { useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { refreshLineUrl } from './lineUrl.js';
import Announcements from './components/Announcements.jsx';
import Footer from './components/Footer.jsx';
import DemoBanner from './components/DemoBanner.jsx';
import { BRAND } from './brand.js';
import { isXmasSeason, XmasTopbar, XmasBackdrop } from './components/Christmas.jsx';
import Home from './pages/Home.jsx';
import BookForm from './pages/BookForm.jsx';
import BookSuccess from './pages/BookSuccess.jsx';
import CheckQueue from './pages/CheckQueue.jsx';
import Contact from './pages/Contact.jsx';
import Admin from './pages/Admin.jsx';

export default function App() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');
  // หน้าฟอร์มลงคิวไม่แสดงประกาศ ให้ลูกค้าโฟกัสที่การกรอก
  const showAnnouncements = !isAdmin && pathname !== '/book';
  // ตกแต่งคริสต์มาสเฉพาะหน้าลูกค้า (1 ธ.ค. – 7 ม.ค.)
  const xmas = !isAdmin && isXmasSeason();

  // จำลิงก์ LINE ไว้ ปุ่มติดต่อจะใช้ได้แม้เซิร์ฟเวอร์ล่มภายหลัง
  useEffect(() => { refreshLineUrl(); }, []);

  return (
    <div className={`app${xmas ? ' is-xmas' : ''}`}>
      <DemoBanner />
      {xmas && <XmasBackdrop />}
      {!isAdmin && (
        <header className="topbar">
          <Link to="/" className="brand">
            <span className="brand-mark" aria-hidden="true">{BRAND.initial}</span>
            <span className="brand-text">
              <strong>{BRAND.name}</strong>
              <small>{BRAND.tagline}</small>
            </span>
          </Link>
          {xmas && <XmasTopbar />}
        </header>
      )}
      <main className="container">
        {showAnnouncements && <Announcements />}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/book" element={<BookForm />} />
          <Route path="/success" element={<BookSuccess />} />
          <Route path="/check" element={<CheckQueue />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isAdmin && <Footer xmas={xmas} />}
    </div>
  );
}

function NotFound() {
  return (
    <div className="card center">
      <h2>ไม่พบหน้านี้</h2>
      <Link to="/" className="btn btn-primary">กลับหน้าหลัก</Link>
    </div>
  );
}
