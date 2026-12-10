import { useEffect, useState } from 'react'
import { api } from '../api'

export default function Audit(){
  const [items,setItems]=useState<any[]>([])
  const [err,setErr]=useState('')
  useEffect(()=>{ api.audit().then(setItems).catch(e=>setErr(e.message)) },[])
  return (
    <div className="page">
      <div className="pageHead"><div><h1>Audit Trail</h1><p className="muted">Traceable record of critical actions across the platform.</p></div></div>
      {err && <div className="alert err">{err}</div>}
      <div className="panel">
        <div className="tableWrap">
          <table className="table">
            <thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Details</th></tr></thead>
            <tbody>
              {items.map((a:any)=>(<tr key={a.id}><td className="muted small">{new Date(a.at).toLocaleString()}</td><td>{a.actorEmail}</td><td><span className="pill">{a.action}</span></td><td>{a.details}</td></tr>))}
              {items.length===0 && <tr><td colSpan={4} className="empty">No audit events yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
