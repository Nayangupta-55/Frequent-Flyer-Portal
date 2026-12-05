import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchMembers, removeMember, saveMember } from './api.js';
import { sanitize, TIERS, tierOf, track, validate } from './utils.js';

const EMPTY = { name: '', email: '', points: '' };
const fmt = (n) => Number(n).toLocaleString('en-IN');

export default function App() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [tier, setTier] = useState('All');
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      setMembers(await fetchMembers());
    } catch {
      setLoadError('We couldn’t load members. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter(
      (m) =>
        (tier === 'All' || tierOf(m.points) === tier) &&
        (!q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q))
    );
  }, [members, query, tier]);

  const totalPoints = members.reduce((s, m) => s + m.points, 0);

  function change(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  function reset() {
    setForm(EMPTY);
    setEditId(null);
    setErrors({});
  }

  async function submit(e) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      setStatus('Fix the highlighted fields to continue.');
      return;
    }
    setBusy(true);
    try {
      const saved = await saveMember({
        id: editId,
        name: sanitize(form.name),
        email: sanitize(form.email),
        points: Number(form.points),
      });
      setMembers((list) => (editId ? list.map((m) => (m.id === saved.id ? saved : m)) : [saved, ...list]));
      setStatus(`${saved.name} ${editId ? 'updated' : 'added'}.`);
      track(editId ? 'member updated' : 'member added');
      reset();
    } catch {
      setStatus('Save failed. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(m) {
    setBusy(true);
    try {
      await removeMember(m.id);
      setMembers((list) => list.filter((x) => x.id !== m.id));
      setStatus(`${m.name} removed.`);
      track('member removed');
      if (editId === m.id) reset();
    } catch {
      setStatus('Remove failed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  function edit(m) {
    setEditId(m.id);
    setErrors({});
    setForm({ name: m.name, email: m.email, points: String(m.points) });
    document.getElementById('name')?.focus();
  }

  const field = (id, label, props = {}) => (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={id}
        value={form[id]}
        onChange={change}
        aria-invalid={errors[id] ? 'true' : 'false'}
        aria-describedby={errors[id] ? `${id}-err` : undefined}
        {...props}
      />
      {errors[id] && (
        <p id={`${id}-err`} className="error" role="alert">
          {errors[id]}
        </p>
      )}
    </div>
  );

  return (
    <>
      <a className="skip" href="#main">Skip to members</a>
      <header className="top">
        <div className="wrap">
          <h1>Frequent Flyer Portal</h1>
          <p>Look up, add and update member accounts at the counter.</p>
        </div>
      </header>

      <main id="main" className="wrap">
        <section className="stats" aria-label="Summary">
          <div><span className="num">{loading ? '–' : members.length}</span><span>Members</span></div>
          <div><span className="num">{loading ? '–' : fmt(totalPoints)}</span><span>Points held</span></div>
          <div><span className="num">{loading ? '–' : members.filter((m) => tierOf(m.points) === 'Platinum').length}</span><span>Platinum</span></div>
        </section>

        <div className="grid">
          <section aria-labelledby="list-h">
            <h2 id="list-h">Members</h2>
            <div className="toolbar">
              <div className="field grow">
                <label htmlFor="search">Search by name or email</label>
                <input id="search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. Priya" />
              </div>
              <div className="field">
                <label htmlFor="tier">Tier</label>
                <select id="tier" value={tier} onChange={(e) => setTier(e.target.value)}>
                  {['All', ...TIERS].map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <div aria-live="polite" className="panel">
              {loading && (
                <p className="state" role="status"><span className="spinner" aria-hidden="true" />Loading members…</p>
              )}
              {!loading && loadError && (
                <div className="state" role="alert">
                  <p>{loadError}</p>
                  <button className="btn" onClick={load}>Retry</button>
                </div>
              )}
              {!loading && !loadError && visible.length === 0 && (
                <p className="state">No data found. Try a different search or add a new member.</p>
              )}
              {!loading && !loadError && visible.length > 0 && (
                <div className="scroll">
                  <table>
                    <caption className="sr">Frequent flyer members</caption>
                    <thead>
                      <tr><th scope="col">Member</th><th scope="col">Tier</th><th scope="col" className="r">Points</th><th scope="col"><span className="sr">Actions</span></th></tr>
                    </thead>
                    <tbody>
                      {visible.map((m) => (
                        <tr key={m.id}>
                          <th scope="row"><span className="who">{m.name}</span><span className="mail">{m.email}</span></th>
                          <td><span className="tag">{tierOf(m.points)}</span></td>
                          <td className="r">{fmt(m.points)}</td>
                          <td className="actions">
                            <button className="btn ghost" onClick={() => edit(m)} aria-label={`Edit ${m.name}`}>Edit</button>
                            <button className="btn ghost" onClick={() => remove(m)} disabled={busy} aria-label={`Remove ${m.name}`}>Remove</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          <section aria-labelledby="form-h">
            <h2 id="form-h">{editId ? 'Edit member' : 'Add member'}</h2>
            <form className="panel pad" onSubmit={submit} noValidate>
              {field('name', 'Full name', { autoComplete: 'off' })}
              {field('email', 'Email', { type: 'email', autoComplete: 'off' })}
              {field('points', 'Points balance', { inputMode: 'numeric' })}
              <div className="row">
                <button className="btn primary" type="submit" disabled={busy}>
                  {busy ? 'Saving…' : editId ? 'Save changes' : 'Add member'}
                </button>
                {editId && <button className="btn" type="button" onClick={reset}>Cancel</button>}
              </div>
            </form>
            <p className="status" role="status">{status}</p>
          </section>
        </div>
      </main>
    </>
  );
}
