import { useEffect, useState } from 'react'
import { api } from '../api'
export default function Copyrights(){
  const [items,setItems]=useState<any[]>([]); const [assets,setAssets]=useState<any[]>([]); const [err,setErr]=useState(''); const [msg,setMsg]=useState('')
  const [f,setF]=useState({assetId:'',rightsHolderName:'',creatorName:'',registrationNumber:'',jurisdiction:'',registrationDate:'',documentationRef:'',notes:''})
  const load=()=>{ api.copyrights().then(setItems).catch(e=>setErr(e.message)); api.assets().then(setAssets).catch(()=>{}); }
  useEffect(()=>{ load() },[])
  async function submit(e:React.FormEvent){ e.preventDefault(); setErr(''); setMsg(''); try{ await api.addCopyright({...f, assetId:Number(f.assetId), registrationDate:f.registrationDate||null}); setMsg('Copyright record added.'); setF({...f,rightsHolderName:'',creatorName:'',registrationNumber:'',documentationRef:'',notes:''}); load()}catch(e:any){setErr(e.message)} }
  return (<div className="page">
    <div className="pageHead"><div><h1>Copyright & IP Registry</h1><p className="muted">Record rights holders, creators, registrations, and documentation references. (Records are informational; not legal verification.)</p></div></div>
    {err && <div className="alert err">{err}</div>} {msg && <div className="alert ok">{msg}</div>}
    <div className="grid2">
      <div className="panel"><div className="panelHead"><h3>Add copyright record</h3></div>
        <form className="form" onSubmit={submit}>
          <label>Asset<select value={f.assetId} onChange={e=>setF({...f,assetId:e.target.value})} required><option value="">Select asset</option>{assets.map((a:any)=><option key={a.id} value={a.id}>{a.title}</option>)}</select></label>
          <div className="formRow"><label>Rights holder<input value={f.rightsHolderName} onChange={e=>setF({...f,rightsHolderName:e.target.value})} required/></label><label>Creator<input value={f.creatorName} onChange={e=>setF({...f,creatorName:e.target.value})}/></label></div>
          <div className="formRow"><label>Registration #<input value={f.registrationNumber} onChange={e=>setF({...f,registrationNumber:e.target.value})}/></label><label>Jurisdiction<input value={f.jurisdiction} onChange={e=>setF({...f,jurisdiction:e.target.value})} placeholder="US / EU / ..."/></label></div>
          <div className="formRow"><label>Registration date<input type="date" value={f.registrationDate} onChange={e=>setF({...f,registrationDate:e.target.value})}/></label><label>Documentation ref<input value={f.documentationRef} onChange={e=>setF({...f,documentationRef:e.target.value})}/></label></div>
          <label>Notes<textarea value={f.notes} onChange={e=>setF({...f,notes:e.target.value})}/></label>
          <button className="primaryBtn">Save record</button>
        </form>
      </div>
      <div className="panel"><div className="panelHead"><h3>Records</h3><span className="pill">{items.length}</span></div>
        <div className="tableWrap"><table className="table"><thead><tr><th>Asset</th><th>Rights holder</th><th>Registration</th><th>Status</th></tr></thead><tbody>
          {items.map((c:any)=>(<tr key={c.id}><td>{c.assetTitle}</td><td>{c.rightsHolderName}<div className="muted small">{c.creatorName}</div></td><td className="muted small">{c.registrationNumber||'—'} · {c.jurisdiction||'—'}</td><td><span className="badge ok">{c.status}</span></td></tr>))}
          {items.length===0 && <tr><td colSpan={4} className="empty">No copyright records yet.</td></tr>}
        </tbody></table></div>
      </div>
    </div>
  </div>)
}
