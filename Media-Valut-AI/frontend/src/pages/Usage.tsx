import { useEffect, useState } from 'react'
import { api } from '../api'
export default function Usage(){
  const [items,setItems]=useState<any[]>([]); const [assets,setAssets]=useState<any[]>([]); const [licenses,setLicenses]=useState<any[]>([])
  const [err,setErr]=useState(''); const [msg,setMsg]=useState('')
  const [f,setF]=useState({assetId:'', licenseId:'', usedBy:'', usageType:'PUBLISH', territory:'GLOBAL', notes:''})
  const load=()=>{ api.usage().then(setItems).catch(e=>setErr(e.message)); api.assets().then(setAssets).catch(()=>{}); api.licenses().then(setLicenses).catch(()=>{}); }
  useEffect(()=>{ load() },[])
  async function submit(e:React.FormEvent){ e.preventDefault(); setErr(''); setMsg(''); try{ const r=await api.recordUsage({...f, assetId:Number(f.assetId), licenseId:f.licenseId?Number(f.licenseId):null}); setMsg(r.authorized?`Usage recorded: ${r.authorizationNote}`:`Usage recorded but FLAGGED: ${r.authorizationNote}`); load() }catch(e:any){ setErr(e.message) } }
  return (<div className="page">
    <div className="pageHead"><div><h1>Usage & Compliance</h1><p className="muted">Record usage events and validate them against active license rules (territory, commercial terms, validity).</p></div></div>
    {err && <div className="alert err">{err}</div>} {msg && <div className="alert ok">{msg}</div>}
    <div className="grid2">
      <div className="panel"><div className="panelHead"><h3>Record usage event</h3></div>
        <form className="form" onSubmit={submit}>
          <label>Asset<select value={f.assetId} onChange={e=>setF({...f,assetId:e.target.value})} required><option value="">Select asset</option>{assets.map(a=><option key={a.id} value={a.id}>{a.title}</option>)}</select></label>
          <label>License (optional)<select value={f.licenseId} onChange={e=>setF({...f,licenseId:e.target.value})}><option value="">Auto-match active license</option>{licenses.map(l=><option key={l.id} value={l.id}>#{l.id} {l.assetTitle} — {l.licenseeName} ({l.status})</option>)}</select></label>
          <div className="formRow"><label>Used by<input value={f.usedBy} onChange={e=>setF({...f,usedBy:e.target.value})} placeholder="Publisher / channel" required/></label><label>Usage type<select value={f.usageType} onChange={e=>setF({...f,usageType:e.target.value})}><option>PUBLISH</option><option>DISTRIBUTION</option><option>COMMERCIAL</option><option>VIEW</option><option>DOWNLOAD</option></select></label></div>
          <label>Territory<input value={f.territory} onChange={e=>setF({...f,territory:e.target.value})} placeholder="GLOBAL / US / EU ..."/></label>
          <label>Notes<input value={f.notes} onChange={e=>setF({...f,notes:e.target.value})} placeholder="Context"/></label>
          <button className="primaryBtn">Record & validate usage</button>
        </form>
        <p className="muted small mt">Validation checks: active license exists, dates valid, territory allowed, commercial permission. Result is stored in the audit trail.</p>
      </div>
      <div className="panel"><div className="panelHead"><h3>Usage events</h3><span className="pill">{items.length} total</span></div>
        <div className="tableWrap"><table className="table"><thead><tr><th>Asset</th><th>Used by</th><th>Type</th><th>Territory</th><th>Auth</th><th>Note</th></tr></thead><tbody>
          {items.map(u=>(<tr key={u.id}><td>{u.assetTitle}</td><td>{u.usedBy}</td><td><span className="pill">{u.usageType}</span></td><td>{u.territory}</td><td><span className={`badge ${u.authorized?'ok':'warn'}`}>{u.authorized?'AUTHORIZED':'FLAGGED'}</span></td><td className="muted small">{u.authorizationNote}</td></tr>))}
          {items.length===0 && <tr><td colSpan={6} className="empty">No usage events yet.</td></tr>}
        </tbody></table></div>
      </div>
    </div>
  </div>)
}
