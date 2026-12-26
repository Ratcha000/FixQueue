import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getLineUrl, refreshLineUrl } from '../lineUrl.js';
import { XmasDog } from './Christmas.jsx';
import { BRAND } from '../brand.js';

/** ส่วนท้ายของหน้าลูกค้า */
export default function Footer({ xmas = false }) {
  const [lineUrl, setLineUrl] = useState(getLineUrl);

  useEffect(() => {
    let alive = true;
    refreshLineUrl().then((url) => alive && setLineUrl(url));
    return () => { alive = false; };
  }, []);

  return (
    <footer className="footer">
      {xmas && <XmasDog />}
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="brand-mark" aria-hidden="true">{BRAND.initial}</span>
          <div>
            <strong>{BRAND.name}</strong>
            <p className="muted small">{BRAND.footerTagline}</p>
          </div>
        </div>

        {lineUrl && (
          <a href={lineUrl} target="_blank" rel="noopener noreferrer" className="footer-line">
            สนใจทำเว็บแบบนี้? ทัก LINE มาได้เลย
          </a>
        )}
      </div>
      <p className="footer-copy">© {new Date().getFullYear()} {BRAND.name} · เว็บตัวอย่าง</p>
    </footer>
  );
}
