import { useEffect, useState } from 'react'
import { api } from '../api'
export default function Royalties(){
  const [items,setItems]=useState<any[]>([]); const [licenses,setLicenses]=useState<any[]>([])
  const [err,setErr]=useState(''); const [msg,setMsg]=useState('')
  const [f,setF]=useState({licenseId:'', grossRevenue:'1000', periodLabel:'2026-Q2'})
  const load=()=>{ api.royalties().then(setItems).catch(e=>setErr(e.message)); api.licenses().then(setLicenses).catch(()=>{}); }
  useEffect(()=>{ load() },[])
  async function submit(e:React.FormEvent){ e.preventDefault(); setErr(''); setMsg(''); try{ await api.createRoyalty({licenseId:Number(f.licenseId), grossRevenue:Number(f.grossRevenue), periodLabel:f.periodLabel}); setMsg('Royalty statement generated.'); load() }catch(e:any){ setErr(e.message) } }
  async function pay(id:number){ try{ await api.payRoyalty(id); setMsg('Marked as paid.'); load() }catch(e:any){ setErr(e.message) } }
  const total = items.filter(i=>i.status==='PENDING').reduce((s,i)=>s+(i.amountDue||0),0)
  return (<div className="page">
    <div className="pageHead"><div><h1>Royalties</h1><p className="muted">Deterministic royalty calculations based on license terms.</p></div><div className="kpi mini"><div className="kpiLabel">Pending total</div><div className="kpiValue">${total.toLocaleString(undefined,{minimumFractionDigits:2, maximumFractionDigits:2})}</div></div></div>
    {err && <div className="alert err">{err}</div>} {msg && <div className="alert ok">{msg}</div>}
    <div className="grid2">
      <div className="panel"><div className="panelHead"><h3>Generate royalty statement</h3></div>
        <form className="form" onSubmit={submit}>
          <label>License<select value={f.licenseId} onChange={e=>setF({...f,licenseId:e.target.value})} required><option value="">Select license</option>{licenses.map(l=><option key={l.id} value={l.id}>#{l.id} — {l.assetTitle} ({l.licenseeName}, {l.royaltyRate}%)</option>)}</select></label>
          <label>Gross revenue<input type="number" step="0.01" value={f.grossRevenue} onChange={e=>setF({...f,grossRevenue:e.target.value})} required/></label>
          <label>Period<input value={f.periodLabel} onChange={e=>setF({...f,periodLabel:e.target.value})} placeholder="e.g. 2026-Q2"/></label>
          <button className="primaryBtn">Calculate & create statement</button>
        </form>
        <p className="muted small mt">Amount due = gross revenue × license royalty rate. Calculations are deterministic and stored for audit.</p>
      </div>
      <div className="panel"><div className="panelHead"><h3>Statements</h3></div>
        <div className="tableWrap"><table className="table"><thead><tr><th>Asset</th><th>Period</th><th>Gross</th><th>Rate</th><th>Amount due</th><th>Status</th><th></th></tr></thead><tbody>
          {items.map(r=>(<tr key={r.id}><td>{r.assetTitle}</td><td>{r.periodLabel}</td><td>${Number(r.grossRevenue||0).toLocaleString()}</td><td>{r.royaltyRate}%</td><td className="strong">${Number(r.amountDue||0).toLocaleString(undefined,{minimumFractionDigits:2})}</td><td><span className={`badge ${r.status==='PAID'?'ok':'warn'}`}>{r.status}</span></td><td>{r.status!=='PAID' && <button className="ghostBtn sm" onClick={()=>pay(r.id)}>Mark paid</button>}</td></tr>))}
          {items.length===0 && <tr><td colSpan={7} className="empty">No royalty statements yet.</td></tr>}
        </tbody></table></div>
      </div>
    </div>
  </div>)
}
