import { useEffect, useRef, useState } from 'react';
import { thaiDate, thaiDateTime } from '../format.js';
import CopyFormButton from './CopyFormButton.jsx';
import CopyIconButton from './CopyIconButton.jsx';
import EditIconButton from './EditIconButton.jsx';
import StatusBadge from './StatusBadge.jsx';

export default function QueueCard({ queue: q, busy, showDate, onStart, onFinish, onNotify, onHandled, onRevert, onDelete, onSave }) {
  const handled = q.handled === '1';
  // แก้อีเมล/หัวแฟม/หมดรอบบิลได้เฉพาะคิวที่รอแก้ไข (กำลังแก้ไขใช้ QueueRow)
  const canEdit = q.status === 'waiting' && !q.archived && !!onSave;

  const [draft, setDraft] = useState(null); // null = ไม่ได้แก้ไขอยู่
  const [focusField, setFocusField] = useState('problem_email');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const emailRef = useRef(null);
  const familyRef = useRef(null);
  const billRef = useRef(null);
  const editing = draft !== null;

  useEffect(() => {
    const refs = { problem_email: emailRef, family_name: familyRef, bill_due: billRef };
    if (editing) (refs[focusField] || emailRef).current?.focus();
    // โฟกัสแค่ตอนเปิดแก้ไข ไม่ใช่ทุกครั้งที่พิมพ์
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing]);

  const startEdit = (field) => {
    setFocusField(field);
    setError('');
    setDraft({ problem_email: q.problem_email, family_name: q.family_name || '', bill_due: q.bill_due || '' });
  };
  const cancel = () => { setDraft(null); setError(''); };
  const set = (key) => (e) => setDraft((d) => ({ ...d, [key]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    if (saving) return;
    const next = { problem_email: draft.problem_email.trim(), family_name: draft.family_name.trim(), bill_due: draft.bill_due };
    if (next.problem_email === q.problem_email && next.family_name === (q.family_name || '') && next.bill_due === (q.bill_due || '')) {
      cancel();
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(next);
      setDraft(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const edit = (field, label) => canEdit && <EditIconButton label={label} onClick={() => startEdit(field)} />;

  return (
    <article className={`qcard qcard-${q.status}${q.status === 'done' && handled ? ' is-handled' : ''}${editing ? ' is-editing' : ''}`}>
      <div className="qcard-head">
        <span className="mono qcode">{q.code}</span>
        <span className="qcard-badges">
          {q.archived && <span className="badge badge-archived">เก็บถาวร</span>}
          <StatusBadge status={q.status} />
        </span>
      </div>
      {q.status === 'done' && (
        <label className="qcard-handled">
          <input
            type="checkbox"
            checked={handled}
            disabled={!!q.archived}
            onChange={(e) => onHandled(e.target.checked)}
          />
          <span>ทำแล้ว</span>
        </label>
      )}
      {showDate && <p className="qcard-date">วันนัด {thaiDate(q.date, { weekday: true })}</p>}
      {(q.app || q.problem) && <p className="qcard-title"><b>{q.app}</b>{q.app && q.problem ? ' · ' : ''}{q.problem}</p>}
      {q.detail && <p className="qcard-detail pre">{q.detail}</p>}

      {editing ? (
        <form className="qcard-edit" onSubmit={save} onKeyDown={(e) => e.key === 'Escape' && cancel()}>
          <label>
            <span>อีเมลที่มีปัญหา</span>
            <input
              ref={emailRef}
              type="email"
              value={draft.problem_email}
              onChange={set('problem_email')}
              maxLength={200}
              required
              inputMode="email"
              autoCapitalize="off"
            />
          </label>
          <label>
            <span>หัวแฟม</span>
            <input
              ref={familyRef}
              value={draft.family_name}
              onChange={set('family_name')}
              maxLength={100}
              required
              autoCapitalize="off"
            />
          </label>
          <label>
            <span>หมดรอบบิล</span>
            <input ref={billRef} type="date" value={draft.bill_due} onChange={set('bill_due')} required />
          </label>
          {error && <p className="qrow-error" role="alert">{error}</p>}
          <div className="qcard-actions">
            <button type="submit" className="btn btn-sm btn-primary" disabled={saving}>
              {saving ? 'กำลังบันทึก…' : 'บันทึก'}
            </button>
            <button type="button" className="btn btn-sm btn-ghost" onClick={cancel} disabled={saving}>ยกเลิก</button>
          </div>
        </form>
      ) : (<>
        <dl className="qcard-meta">
          {q.line_name && (<><dt>ชื่อ LINE</dt><dd>{q.line_name}</dd></>)}
          <dt>อีเมลที่มีปัญหา</dt>
          <dd className="break">
            {q.problem_email}
            <span className="qrow-icons">
              <CopyIconButton text={q.problem_email} label="อีเมลที่มีปัญหา" />
              {edit('problem_email', 'อีเมลที่มีปัญหา')}
            </span>
          </dd>
          <dt>หัวแฟม</dt>
          <dd className="break">
            {q.family_name || '-'}
            <span className="qrow-icons">
              {q.family_name && <CopyIconButton text={q.family_name} label="หัวแฟม" />}
              {edit('family_name', 'หัวแฟม')}
            </span>
          </dd>
          {q.notify_email && (<>
            <dt>เมลลูกค้า</dt>
            <dd className="break">{q.notify_email}<CopyIconButton text={q.notify_email} label="เมลลูกค้า" /></dd>
          </>)}
          <dt>หมดรอบบิล</dt>
          <dd>
            {q.bill_due ? thaiDate(q.bill_due) : '-'}{q.billing_cycle ? ` · ${q.billing_cycle}` : ''}
            <span className="qrow-icons">{edit('bill_due', 'วันหมดรอบบิล')}</span>
          </dd>
          <dt>ลงคิว</dt><dd>{thaiDateTime(q.created_at)}</dd>
        </dl>
        <div className="qcard-actions">
          {q.status === 'done' && <CopyFormButton queue={q} />}
          {q.status === 'waiting' && !q.archived && (
            <button type="button" className="btn btn-sm btn-progress" onClick={onStart} disabled={busy}>เริ่มแก้ไข</button>
          )}
          {q.status === 'in_progress' && (
            <button type="button" className="btn btn-sm btn-done" onClick={onFinish} disabled={busy}>แก้ไขเสร็จแล้ว</button>
          )}
          {q.status === 'done' && (
            <button type="button" className="btn btn-sm btn-ghost" onClick={onNotify} disabled={busy}>ส่งอีเมลแจ้งลูกค้า</button>
          )}
          {q.status === 'in_progress' && !q.archived && (
            <button type="button" className="btn btn-sm btn-ghost" onClick={onRevert} disabled={busy}>↩ ย้อนสถานะ</button>
          )}
          {q.status === 'waiting' && !q.archived && (
            <button type="button" className="btn btn-sm btn-danger" onClick={onDelete} disabled={busy}>ลบ</button>
          )}
        </div>
      </>)}
    </article>
  );
}
