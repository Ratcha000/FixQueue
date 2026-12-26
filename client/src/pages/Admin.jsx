import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { STATUS_LABEL, thaiDate } from '../format.js';
import QueueCard from '../components/QueueCard.jsx';
import QueueRow, { QueueRowsHead } from '../components/QueueRow.jsx';
import { openNotifyEmail } from '../notifyEmail.js';
import SettingsPanel from '../components/SettingsPanel.jsx';
import ErrorAlert from '../components/ErrorAlert.jsx';
import Loader, { LoadingOverlay } from '../components/Loader.jsx';
import ThaiDateInput from '../components/ThaiDateInput.jsx';
import { DEMO_ADMIN_PASSWORD } from '../brand.js';

const STATUS_TABS = ['waiting', 'in_progress', 'done'];

function useNoIndex() {
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    const prevTitle = document.title;
    document.title = 'ระบบหลังบ้าน';
    return () => { meta.remove(); document.title = prevTitle; };
  }, []);
}

export default function Admin() {
  useNoIndex();
  const [auth, setAuth] = useState(null); // null = กำลังตรวจ
  const [today, setToday] = useState('');
  const logout = useCallback(() => setAuth(false), []);

  useEffect(() => {
    api.get('/api/admin/me')
      .then((d) => { setToday(d.today); setAuth(true); })
      .catch(() => setAuth(false));
  }, []);

  if (auth === null) return <Loader />;
  if (!auth) {
    return (
      <AdminLogin
        onSuccess={() => api.get('/api/admin/me').then((d) => { setToday(d.today); setAuth(true); })}
      />
    );
  }
  return <Dashboard today={today} onLogout={logout} />;
}

function AdminLogin({ onSuccess }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api.post('/api/admin/login', { password });
      await onSuccess();
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card form-card login-card">
      <LoadingOverlay show={loading} label="กำลังตรวจสอบ…" />
      <h1>เข้าสู่ระบบ</h1>
      <p className="alert alert-warn login-demo-hint">
        เว็บตัวอย่าง: รหัสผ่านคือ <strong>{DEMO_ADMIN_PASSWORD}</strong> กดได้ทุกปุ่ม ข้อมูลเป็นข้อมูลสมมติ
      </p>
      <form onSubmit={submit} className="form">
        <label className="field">
          <span>รหัสผ่าน</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required autoFocus />
        </label>
        <ErrorAlert error={error} />
        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? 'กำลังตรวจสอบ…' : 'เข้าสู่ระบบ'}
        </button>
      </form>
    </div>
  );
}

function Dashboard({ today, onLogout }) {
  const [date, setDate] = useState(today);
  const [queues, setQueues] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(''); // code ที่กำลังอัปเดต
  const [tab, setTab] = useState('waiting'); // สถานะที่กำลังแสดง
  const [showSettings, setShowSettings] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [results, setResults] = useState(null); // null = ไม่ได้ค้นหา
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);

  // นับทุกครั้งที่โหลดหรือแก้ข้อมูล: ผลโหลดที่เริ่มก่อนการแก้ไขล่าสุด (หรือของวันเก่า) จะถูกทิ้ง
  // กันกรณีกดเปลี่ยนสถานะเร็วๆ แล้วรายการเด้งกลับเป็นสถานะเดิม
  const stamp = useRef(0);
  const handledReq = useRef({}); // code -> เลขคำขอล่าสุดของช่อง "ทำแล้ว"

  const load = useCallback(async () => {
    const mine = ++stamp.current;
    try {
      const list = await api.get(`/api/admin/queues?date=${date}`);
      if (mine !== stamp.current) return;
      setQueues(list);
      setError(null);
    } catch (err) {
      if (err.status === 401) onLogout();
      else if (mine === stamp.current) setError(err);
    }
  }, [date, onLogout]);

  useEffect(() => {
    setQueues(null);
    load();
    const t = setInterval(load, 30_000);
    return () => clearInterval(t);
  }, [load]);

  const setStatus = async (code, status) => {
    setBusy(code);
    stamp.current++;
    try {
      const updated = await api.patch(`/api/admin/queues/${encodeURIComponent(code)}`, { status });
      const swap = (list) => list && list.map((q) => (q.code === code ? { ...q, ...updated } : q));
      setQueues(swap);
      setResults(swap);
    } catch (err) {
      if (err.status === 401) onLogout();
      else alert(err.message);
    } finally {
      setBusy('');
    }
  };

  /** อัปเดตหน้าจอก่อน แล้วบันทึกเบื้องหลัง ถ้าไม่สำเร็จค่อยย้อนค่า */
  const setHandled = async (code, handled) => {
    const apply = (value) => {
      const swap = (list) => list && list.map((q) => (q.code === code ? { ...q, handled: value } : q));
      setQueues(swap);
      setResults(swap);
    };
    apply(handled ? '1' : '');
    stamp.current++;
    const req = (handledReq.current[code] || 0) + 1;
    handledReq.current[code] = req;
    const latest = () => handledReq.current[code] === req; // ติ๊กรัวๆ: ใช้ผลของคำขอล่าสุดเท่านั้น
    try {
      const updated = await api.patch(`/api/admin/queues/${encodeURIComponent(code)}/handled`, { handled });
      if (latest()) apply(updated.handled);
    } catch (err) {
      if (latest()) apply(handled ? '' : '1');
      if (err.status === 401) onLogout();
      else alert(err.message);
    }
  };

  /** ส่ง error ต่อให้แถวแสดงเอง ยกเว้น session หมดอายุ */
  const saveDetails = async (code, details) => {
    stamp.current++;
    try {
      const updated = await api.patch(`/api/admin/queues/${encodeURIComponent(code)}/details`, details);
      const swap = (list) => list && list.map((q) => (q.code === code ? { ...q, ...updated } : q));
      setQueues(swap);
      setResults(swap);
    } catch (err) {
      if (err.status === 401) onLogout();
      throw err;
    }
  };

  const remove = async (q) => {
    if (!window.confirm(`ลบคิว ${q.code} (${q.line_name || q.problem_email}) ใช่ไหม?\nลบแล้วกู้คืนจากหน้าเว็บไม่ได้`)) return;
    setBusy(q.code);
    stamp.current++;
    try {
      await api.del(`/api/admin/queues/${encodeURIComponent(q.code)}`);
      const drop = (list) => list && list.filter((x) => x.archived || x.code !== q.code);
      setQueues(drop);
      setResults(drop);
    } catch (err) {
      if (err.status === 401) onLogout();
      else alert(err.message);
    } finally {
      setBusy('');
    }
  };

  const search = async (e) => {
    e.preventDefault();
    setSearchError(null);
    setSearching(true);
    try {
      setResults(await api.get(`/api/admin/search?email=${encodeURIComponent(searchText.trim())}`));
    } catch (err) {
      if (err.status === 401) onLogout();
      else setSearchError(err);
    } finally {
      setSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchText('');
    setResults(null);
    setSearchError(null);
  };

  const logout = async () => {
    await api.post('/api/admin/logout').catch(() => {});
    onLogout();
  };

  const grouped = Object.fromEntries(STATUS_TABS.map((s) => [s, (queues || []).filter((q) => q.status === s)]));

  return (
    <div className="admin">
      <LoadingOverlay show={!!busy} label="กำลังอัปเดตสถานะ…" />
      <LoadingOverlay show={searching} label="กำลังค้นหา…" />
      <header className="admin-head">
        <div>
          <h1>จัดการคิว</h1>
          <p className="muted">{thaiDate(date, { weekday: true })}{date === today ? ' (วันนี้)' : ''}</p>
        </div>
        <div className="admin-tools">
          <ThaiDateInput value={date} onChange={setDate} aria-label="เลือกวันที่" />
          {date !== today && <button type="button" className="btn btn-ghost" onClick={() => setDate(today)}>วันนี้</button>}
          <button type="button" className="btn btn-ghost" onClick={load}>รีเฟรช</button>
          <button type="button" className="btn btn-ghost" onClick={() => setShowSettings((s) => !s)}>ตั้งค่า</button>
          <button type="button" className="btn btn-ghost" onClick={logout}>ออกจากระบบ</button>
        </div>
      </header>

      {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} onUnauthorized={onLogout} />}

      <form className="admin-search" onSubmit={search} role="search">
        <input
          type="search"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="ค้นหาอีเมลที่มีปัญหา หรือหัวแฟม (ค้นหาจากทั้งหมด ไม่จำกัดวันที่)"
          aria-label="ค้นหาอีเมลที่มีปัญหา หรือหัวแฟม"
          inputMode="email"
          autoCapitalize="off"
          minLength={3}
          required
        />
        <button type="submit" className="btn btn-primary">ค้นหา</button>
        {results !== null && <button type="button" className="btn btn-ghost" onClick={clearSearch}>ล้าง</button>}
      </form>
      <ErrorAlert error={searchError} />

      {results !== null ? (
        <section className="search-results">
          <h2>
            ผลการค้นหา “{searchText.trim()}” <span className="count">{results.length}</span>
          </h2>
          {results.length === 0 && <p className="muted empty">ไม่พบคิวที่มีอีเมลหรือหัวแฟมนี้</p>}
          <div className="results-grid">
            {results.map((q) => (
              <QueueCard
                key={`${q.archived ? 'a' : 'q'}-${q.code}`}
                queue={q}
                showDate
                busy={busy === q.code}
                onStart={() => setStatus(q.code, 'in_progress')}
                onFinish={() => setStatus(q.code, 'done')}
                onNotify={() => openNotifyEmail(q)}
                onHandled={(handled) => setHandled(q.code, handled)}
                onRevert={() => setStatus(q.code, 'waiting')}
                onDelete={() => remove(q)}
                onSave={(details) => saveDetails(q.code, details)}
              />
            ))}
          </div>
          {results.length >= 100 && <p className="muted small">แสดง 100 รายการแรก พิมพ์อีเมลให้ละเอียดขึ้นเพื่อกรองผล</p>}
        </section>
      ) : (<>
      <ErrorAlert error={error} />

      <div className="admin-tabs" role="tablist">
        {STATUS_TABS.map((s) => (
          <button
            key={s}
            type="button"
            role="tab"
            aria-selected={tab === s}
            className={`tab tab-${s}${tab === s ? ' is-active' : ''}`}
            onClick={() => setTab(s)}
          >
            {STATUS_LABEL[s]} {queues && <b>{grouped[s].length}</b>}
          </button>
        ))}
      </div>

      {queues === null ? (
        <Loader label="กำลังโหลดรายการคิว…" />
      ) : grouped[tab].length === 0 ? (
        <p className="muted empty">ไม่มีรายการ</p>
      ) : tab === 'in_progress' ? (
        <div className="qrows">
          <QueueRowsHead />
          {grouped.in_progress.map((q) => (
            <QueueRow
              key={q.code}
              queue={q}
              busy={busy === q.code}
              onFinish={() => setStatus(q.code, 'done')}
              onRevert={() => setStatus(q.code, 'waiting')}
              onSave={(details) => saveDetails(q.code, details)}
              onDelete={() => remove(q)}
            />
          ))}
        </div>
      ) : (
        <div className="results-grid">
          {grouped[tab].map((q) => (
            <QueueCard
              key={q.code}
              queue={q}
              busy={busy === q.code}
              onStart={() => setStatus(q.code, 'in_progress')}
              onNotify={() => openNotifyEmail(q)}
              onHandled={(handled) => setHandled(q.code, handled)}
              onDelete={() => remove(q)}
              onSave={(details) => saveDetails(q.code, details)}
            />
          ))}
        </div>
      )}
      </>)}
    </div>
  );
}
