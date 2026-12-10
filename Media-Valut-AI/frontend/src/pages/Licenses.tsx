import { useEffect, useState } from 'react'
import { api } from '../api'
export default function Licenses(){
  const [items,setItems]=useState<any[]>([]); const [assets,setAssets]=useState<any[]>([])
  const [err,setErr]=useState(''); const [msg,setMsg]=useState('')
  const [f,setF]=useState({assetId:'', licenseeName:'', licenseType:'NON_EXCLUSIVE', usageCategory:'COMMERCIAL', territory:'GLOBAL', commercialAllowed:true, startDate:'', endDate:'', royaltyRate:'10', flatFee:'0'})
  const load=()=>{ api.licenses().then(setItems).catch(e=>setErr(e.message)); api.assets().then(setAssets).catch(()=>{}); }
  useEffect(()=>{ load() },[])
  async function submit(e:React.FormEvent){ e.preventDefault(); setErr(''); setMsg(''); try{ await api.createLicense({...f, assetId:Number(f.assetId), royaltyRate:Number(f.royaltyRate), flatFee:Number(f.flatFee), commercialAllowed: !!f.commercialAllowed, startDate:f.startDate||null, endDate:f.endDate||null}); setMsg('License created.'); setF({...f, licenseeName:'', startDate:'', endDate:''}); load() }catch(e:any){ setErr(e.message) } }
  async function act(id:number, action:string){ const newEndDate = action==='RENEW' ? prompt('New end date (YYYY-MM-DD):','2027-12-31') : null; if(action==='RENEW' && !newEndDate) return; try{ await api.licenseAction(id,{action, newEndDate}); setMsg(`License ${action.toLowerCase()}d.`); load() }catch(e:any){ setErr(e.message) } }
  return (<div className="page">
    <div className="pageHead"><div><h1>License Management</h1><p className="muted">Create, renew, revoke, and track usage rights with real rules.</p></div></div>
    {err && <div className="alert err">{err}</div>} {msg && <div className="alert ok">{msg}</div>}
    <div className="grid2">
      <div className="panel"><div className="panelHead"><h3>Create license</h3></div>
        <form className="form" onSubmit={submit}>
          <label>Asset<select value={f.assetId} onChange={e=>setF({...f,assetId:e.target.value})} required><option value="">Select an asset</option>{assets.map(a=><option key={a.id} value={a.id}>{a.title} (#{a.id})</option>)}</select></label>
          <label>Licensee name<input value={f.licenseeName} onChange={e=>setF({...f,licenseeName:e.target.value})} required placeholder="Company / person"/></label>
          <div className="formRow"><label>Type<select value={f.licenseType} onChange={e=>setF({...f,licenseType:e.target.value})}><option>NON_EXCLUSIVE</option><option>EXCLUSIVE</option></select></label><label>Usage<select value={f.usageCategory} onChange={e=>setF({...f,usageCategory:e.target.value})}><option>COMMERCIAL</option><option>EDITORIAL</option><option>PERSONAL</option></select></label></div>
          <div className="formRow"><label>Territory<input value={f.territory} onChange={e=>setF({...f,territory:e.target.value})}/></label><label className="check"><input type="checkbox" checked={f.commercialAllowed} onChange={e=>setF({...f,commercialAllowed:e.target.checked})}/> Commercial use allowed</label></div>
          <div className="formRow"><label>Start date<input type="date" value={f.startDate} onChange={e=>setF({...f,startDate:e.target.value})}/></label><label>End date<input type="date" value={f.endDate} onChange={e=>setF({...f,endDate:e.target.value})}/></label></div>
          <div className="formRow"><label>Royalty rate (%)<input type="number" step="0.1" value={f.royaltyRate} onChange={e=>setF({...f,royaltyRate:e.target.value})}/></label><label>Flat fee<input type="number" step="0.01" value={f.flatFee} onChange={e=>setF({...f,flatFee:e.target.value})}/></label></div>
          <button className="primaryBtn">Create license</button>
        </form>
      </div>
      <div className="panel"><div className="panelHead"><h3>All licenses</h3><span className="pill">{items.length} total</span></div>
        <div className="tableWrap"><table className="table"><thead><tr><th>Asset</th><th>Licensee</th><th>Terms</th><th>Period</th><th>Status</th><th>Actions</th></tr></thead><tbody>
          {items.map(l=>(<tr key={l.id}><td>{l.assetTitle}</td><td>{l.licenseeName}</td><td className="muted small">{l.licenseType} · {l.usageCategory} · {l.territory}{l.commercialAllowed?' · Commercial':''}</td><td className="muted small">{l.startDate||'—'} → {l.endDate||'—'}</td><td><span className={`badge ${l.status==='ACTIVE'?'ok':l.status==='EXPIRED'?'warn':'muted'}`}>{l.status}</span></td><td className="actions"><button className="ghostBtn sm" onClick={()=>act(l.id,'RENEW')}>Renew</button><button className="ghostBtn sm danger" onClick={()=>act(l.id,'REVOKE')}>Revoke</button></td></tr>))}
          {items.length===0 && <tr><td colSpan={6} className="empty">No licenses yet.</td></tr>}
        </tbody></table></div>
      </div>
    </div>
  </div>)
}
