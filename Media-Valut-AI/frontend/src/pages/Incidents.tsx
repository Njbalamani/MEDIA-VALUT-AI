import { useEffect, useState } from 'react'
import { api } from '../api'
export default function Incidents(){
  const [items,setItems]=useState<any[]>([]); const [err,setErr]=useState(''); const [msg,setMsg]=useState('')
  const load=()=>api.incidents().then(setItems).catch(e=>setErr(e.message))
  useEffect(()=>{ load() },[])
  async function resolve(id:number){ const notes=prompt('Resolution notes:','Reviewed and resolved')||''; try{ await api.resolveIncident(id,{status:'RESOLVED',resolutionNotes:notes}); setMsg('Incident resolved.'); load() }catch(e:any){ setErr(e.message) } }
  return (<div className="page">
    <div className="pageHead"><div><h1>Compliance Incidents</h1><p className="muted">Auto-created when usage is flagged. Track investigation and resolution.</p></div></div>
    {err && <div className="alert err">{err}</div>} {msg && <div className="alert ok">{msg}</div>}
    <div className="panel"><div className="tableWrap"><table className="table"><thead><tr><th>Asset</th><th>Severity</th><th>Status</th><th>Summary</th><th>Created</th><th></th></tr></thead><tbody>
      {items.map((i:any)=>(<tr key={i.id}><td>{i.assetTitle||'—'}</td><td><span className={`badge ${i.severity==='HIGH'?'warn':'muted'}`}>{i.severity}</span></td><td><span className={`badge ${i.status==='OPEN'?'warn':'ok'}`}>{i.status}</span></td><td className="muted small">{i.summary}</td><td className="muted small">{new Date(i.createdAt).toLocaleString()}</td><td>{i.status==='OPEN' && <button className="ghostBtn sm" onClick={()=>resolve(i.id)}>Resolve</button>}</td></tr>))}
      {items.length===0 && <tr><td colSpan={6} className="empty">No incidents. Flagged usage will appear here automatically.</td></tr>}
    </tbody></table></div></div>
  </div>)
}
