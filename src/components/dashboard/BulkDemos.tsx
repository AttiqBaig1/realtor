import React, { useMemo, useRef, useState } from 'react';
import { buildSimpleLink, cityLabel, H1_OPTIONS, MORTGAGE_H1_OPTIONS, type SiteType } from '../../utils/cleanLink';
import { saveShort } from '../../utils/demoStore';

/**
 * Bulk demo links from a CSV or a pasted sheet.
 * Columns (any order, header row needed): Name, Address, Phone, Type, H1, City, State.
 * Type: realtor / mortgage (also "mortgage broker", "loan officer", "lender", "mb").
 * Rows without a Type use the batch default chosen above the sheet.
 */

export interface BulkSaved { id: string; name: string; address: string; phone: string; h1: string; link: string; slug?: string; at: number; type?: SiteType }

interface Row { name: string; address: string; phone: string; type: SiteType; h1: string; err?: string }
type Status = { state: 'wait' | 'busy' | 'ok' | 'bad'; link?: string; slug?: string; msg?: string };

const SAMPLE = `Name,Address,Phone,Type,H1
Tania Ariosa,"1420 Lee Blvd, Lehigh Acres, FL 33936",(786) 786-5837,Realtor,5-Star Realtor
Central Valley Prime Realty,"7110 N Fresno St, Fresno, CA 93720",(559) 438-2200,Realtor,
Summit Home Loans,"2100 McKinney Ave, Dallas, TX 75201",(214) 555-0147,Mortgage,Top-Rated Mortgage Broker
Apex Mortgage Group,"100 King St W, Toronto, ON M5X 1A9",(416) 555-0100,Mortgage,5-Star Mortgage Broker
Northshore Realty,"250 Howe St, Vancouver, BC V6C 3R8",(604) 555-0199,Realtor,Best Real Estate Agent
`;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const ALIASES: Record<string, string[]> = {
  name: ['name', 'businessname', 'business', 'company', 'companyname', 'brokerage', 'agentname', 'agent', 'realtor', 'fullname'],
  address: ['address', 'fulladdress', 'streetaddress', 'street', 'location', 'officeaddress'],
  phone: ['phone', 'phonenumber', 'mobile', 'cell', 'tel', 'telephone', 'contact', 'number'],
  type: ['type', 'websitetype', 'sitetype', 'niche', 'category', 'role', 'profession'],
  h1: ['h1', 'headline', 'h1style', 'heading', 'title', 'seokeyword', 'keyword'],
  city: ['city', 'town'],
  state: ['state', 'province', 'st', 'region'],
};

/** Splits CSV / TSV / pasted Excel text into rows, keeping quoted commas. */
function splitRows(text: string): string[][] {
  const lines = text.replace(/\r/g, '').split('\n').filter(l => l.trim());
  if (!lines.length) return [];
  const first = lines[0];
  const delim = first.includes('\t') ? '\t' : (first.split('|').length > first.split(',').length ? '|' : ',');
  return lines.map(line => {
    const out: string[] = []; let cur = ''; let q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
      else if (ch === delim && !q) { out.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
    out.push(cur.trim());
    return out;
  });
}

export function typeFrom(v: string, fallback: SiteType): SiteType {
  const t = v.toLowerCase();
  if (!t.trim()) return fallback;
  if (/mortgage|broker|loan|lend|\bmb\b|finance/.test(t) && !/real\s*estate\s*broker/.test(t)) return 'mortgage';
  if (/realtor|real\s*estate|agent|realty|homes/.test(t)) return 'realtor';
  return fallback;
}

function h1For(v: string, type: SiteType, fallbackLabel: string): string {
  const list = type === 'mortgage' ? MORTGAGE_H1_OPTIONS : H1_OPTIONS;
  const n = norm(v);
  if (!n) return list.some(o => o.label === fallbackLabel) ? fallbackLabel : list[0].label;
  const hit = list.find(o => norm(o.label) === n || n.includes(norm(o.label)) || (o.slug && norm(o.slug) === n));
  return (hit || list[0]).label;
}

export function parseBulk(text: string, defType: SiteType, defH1: { realtor: string; mortgage: string }): Row[] {
  const rows = splitRows(text);
  if (rows.length < 2) return [];
  const head = rows[0].map(norm);
  const col = (k: string) => head.findIndex(h => ALIASES[k].includes(h));
  const ix = { name: col('name'), address: col('address'), phone: col('phone'), type: col('type'), h1: col('h1'), city: col('city'), state: col('state') };
  return rows.slice(1).map(r => {
    const get = (i: number) => (i >= 0 ? (r[i] || '').trim() : '');
    let address = get(ix.address);
    const city = get(ix.city), state = get(ix.state);
    if (city && !address.toLowerCase().includes(city.toLowerCase())) address = [address, city, state].filter(Boolean).join(', ');
    else if (state && address && !new RegExp(`\\b${state}\\b`, 'i').test(address)) address = `${address}, ${state}`;
    const type = typeFrom(get(ix.type), defType);
    const row: Row = { name: get(ix.name), address, phone: get(ix.phone), type, h1: h1For(get(ix.h1), type, type === 'mortgage' ? defH1.mortgage : defH1.realtor) };
    if (!row.name) row.err = 'Name missing';
    else if (!row.address) row.err = 'Address missing';
    return row;
  }).filter(r => r.name || r.address || r.phone);
}

const csvCell = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const download = (name: string, text: string) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};

export const BulkDemos: React.FC<{ origin: string; onSaved: (items: BulkSaved[]) => void }> = ({ origin, onSaved }) => {
  const [text, setText] = useState('');
  const [file, setFile] = useState('');
  const [defType, setDefType] = useState<SiteType>('realtor');
  const [defH1, setDefH1] = useState({ realtor: H1_OPTIONS[0].label, mortgage: MORTGAGE_H1_OPTIONS[0].label });
  const [status, setStatus] = useState<Status[]>([]);
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const stop = useRef(false);

  const rows = useMemo(() => parseBulk(text, defType, defH1), [text, defType, defH1]);
  const valid = rows.filter(r => !r.err);
  const counts = { realtor: valid.filter(r => r.type === 'realtor').length, mortgage: valid.filter(r => r.type === 'mortgage').length };
  const done = status.filter(s => s.state === 'ok').length;
  const failed = status.filter(s => s.state === 'bad').length;
  const finished = !running && status.length > 0 && status.every(s => s.state !== 'wait' && s.state !== 'busy');

  const changeText = (t: string) => { setText(t); setStatus([]); };
  const onFile = (f?: File) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { changeText(String(r.result || '')); setFile(f.name); };
    r.readAsText(f);
  };

  const run = async () => {
    if (!valid.length || running) return;
    stop.current = false; setRunning(true);
    const st: Status[] = rows.map(r => (r.err ? { state: 'bad', msg: r.err } : { state: 'wait' }));
    setStatus([...st]);
    const saved: BulkSaved[] = [];
    for (let i = 0; i < rows.length; i++) {
      if (stop.current) break;
      const r = rows[i];
      if (r.err) continue;
      st[i] = { state: 'busy' }; setStatus([...st]);
      const long = buildSimpleLink({ name: r.name, address: r.address, phone: r.phone, h1: r.h1, type: r.type }, origin);
      let res = await saveShort(r.name, long);
      if (res.ok === false) { await new Promise(w => setTimeout(w, 1200)); res = await saveShort(r.name, long); }
      if (res.ok) {
        const link = `${origin}/${res.slug}`;
        st[i] = { state: 'ok', link, slug: res.slug };
        saved.push({ id: `${Date.now()}-${i}`, name: r.name, address: r.address, phone: r.phone, h1: r.h1, link, slug: res.slug, at: Date.now(), type: r.type });
      } else st[i] = { state: 'bad', msg: res.error };
      setStatus([...st]);
      await new Promise(w => setTimeout(w, 250));
    }
    setRunning(false);
    if (saved.length) onSaved(saved);
  };

  const resultCsv = () => {
    const head = 'Name,Type,City,Phone,H1,Website,Admin panel\n';
    const body = rows.map((r, i) => {
      const s = status[i];
      return [r.name, r.type === 'mortgage' ? 'Mortgage Broker' : 'Realtor', cityLabel(r.address), r.phone, `${r.h1} in ${cityLabel(r.address)}`, s?.link || (s?.msg ? `ERROR: ${s.msg}` : ''), s?.link ? `${s.link}#admin` : ''].map(csvCell).join(',');
    }).join('\n');
    return head + body + '\n';
  };
  const allLinks = rows.map((r, i) => (status[i]?.link ? `${r.name} — ${status[i].link}` : '')).filter(Boolean).join('\n');

  return (
    <section className="panel">
      <h2 style={{ margin: 0 }}>Bulk demo links (CSV)</h2>
      <p style={{ margin: 0, color: 'var(--muted)' }}>Ek CSV mein Realtor aur Mortgage Broker dono ho sakte hain. Har row ka apna chhota link banega.</p>

      <div>
        <div className="simple-label">Jin rows mein "Type" khali ho, wo kya banein?</div>
        <div className="type-opts" role="radiogroup" aria-label="Default website type">
          {([['realtor', '🏡', 'Realtor'], ['mortgage', '🏦', 'Mortgage Broker']] as const).map(([v, ic, l]) => (
            <button key={v} type="button" role="radio" aria-checked={defType === v} className={`type-opt ${defType === v ? 'on' : ''}`} onClick={() => { setDefType(v); setStatus([]); }}>
              <span className="ic" aria-hidden="true">{ic}</span><span><b>{l}</b><small>{v === 'mortgage' ? 'USA & Canada mortgage site' : 'Listings & home search site'}</small></span>
            </button>
          ))}
        </div>
      </div>

      <div className="bulk-h1">
        <label className="f">Realtor H1 (jab CSV mein H1 na ho)
          <select value={defH1.realtor} onChange={e => { setDefH1({ ...defH1, realtor: e.target.value }); setStatus([]); }}>{H1_OPTIONS.map(o => <option key={o.label}>{o.label}</option>)}</select>
        </label>
        <label className="f">Mortgage H1 (jab CSV mein H1 na ho)
          <select value={defH1.mortgage} onChange={e => { setDefH1({ ...defH1, mortgage: e.target.value }); setStatus([]); }}>{MORTGAGE_H1_OPTIONS.map(o => <option key={o.label}>{o.label}</option>)}</select>
        </label>
      </div>

      <div className="bar">
        <label className="btn primary" style={{ cursor: 'pointer' }}>📄 CSV file chunein
          <input type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" style={{ display: 'none' }} onChange={e => onFile(e.target.files?.[0])} />
        </label>
        <button className="btn ghost" type="button" onClick={() => download('realtor-mortgage-template.csv', SAMPLE)}>⬇ Template CSV</button>
        <button className="btn ghost" type="button" onClick={() => { changeText(SAMPLE); setFile(''); }}>Sample data daalein</button>
        {file && <span style={{ color: 'var(--muted)' }}>{file}</span>}
      </div>
      <label className="f">Ya yahan paste karein (Excel / Google Sheets se copy bhi chalega)
        <textarea rows={6} value={text} onChange={e => changeText(e.target.value)} placeholder={'Name,Address,Phone,Type,H1\nTania Ariosa,"1420 Lee Blvd, Lehigh Acres, FL",(786) 786-5837,Realtor,5-Star Realtor'} style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }} />
      </label>
      <p style={{ margin: 0, color: 'var(--muted)', fontSize: 13 }}>Columns: <b>Name</b>, <b>Address</b>, Phone, Type (Realtor / Mortgage), H1. Agar City aur State alag columns mein hon to wo bhi chalega.</p>

      {rows.length > 0 && <>
        <div className="bulk-sum">
          <span><b>{valid.length}</b> demos</span>
          <span>🏡 {counts.realtor} Realtor</span>
          <span>🏦 {counts.mortgage} Mortgage</span>
          {rows.length !== valid.length && <span className="bad-t">{rows.length - valid.length} row(s) mein ghalti</span>}
        </div>
        <div className="tbl"><table>
          <thead><tr><th>#</th><th>Name</th><th>Type</th><th>H1</th><th>Link</th></tr></thead>
          <tbody>{rows.map((r, i) => {
            const s = status[i];
            return (
              <tr key={i}>
                <td>{i + 1}</td>
                <td><strong>{r.name || '—'}</strong><br /><span style={{ color: 'var(--muted)' }}>{r.address || '—'}{r.phone ? ` · ${r.phone}` : ''}</span></td>
                <td><span className={`tag ${r.type === 'mortgage' ? 'mb' : ''}`}>{r.type === 'mortgage' ? 'Mortgage' : 'Realtor'}</span></td>
                <td style={{ minWidth: 180 }}>{r.err ? <span className="bad-t">{r.err}</span> : <>{r.h1} in <em>{cityLabel(r.address)}</em></>}</td>
                <td style={{ minWidth: 170 }}>
                  {s?.state === 'ok' && <a href={s.link} target="_blank" rel="noopener noreferrer" style={{ wordBreak: 'break-all' }}>{s.link!.replace(/^https?:\/\//, '')}</a>}
                  {s?.state === 'busy' && <span>⏳ ban raha hai…</span>}
                  {s?.state === 'wait' && <span style={{ color: 'var(--muted)' }}>intezar…</span>}
                  {s?.state === 'bad' && !r.err && <span className="bad-t">{s.msg}</span>}
                </td>
              </tr>
            );
          })}</tbody>
        </table></div>

        <div className="bar">
          {!running && !finished && <button className="btn primary big" type="button" disabled={!valid.length} onClick={run}>🔗 {valid.length} links banao</button>}
          {running && <>
            <span className="bulk-prog"><i style={{ width: `${Math.round(((done + failed) / Math.max(1, valid.length)) * 100)}%` }} /></span>
            <span>{done + failed} / {valid.length}</span>
            <button className="btn ghost" type="button" onClick={() => { stop.current = true; }}>Rok dein</button>
          </>}
          {finished && <>
            <span>✅ {done} links ban gaye{failed ? ` · ${failed} mein ghalti` : ''}</span>
            <button className="btn primary" type="button" onClick={() => download(`realtor-mortgage-demos-${new Date().toISOString().slice(0, 10)}.csv`, resultCsv())}>⬇ Links ki CSV download</button>
            <button className="btn ghost" type="button" onClick={() => { navigator.clipboard.writeText(allLinks).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1600); }}>{copied ? 'Copy ho gaye ✓' : '📋 Sab links copy'}</button>
            {failed > 0 && <button className="btn ghost" type="button" onClick={run}>Dobara try</button>}
          </>}
        </div>
      </>}
    </section>
  );
};
