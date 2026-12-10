import { useEffect, useState } from 'react'
import { api } from '../api'
export default function Projects(){
  const [items,setItems]=useState<any[]>([]); const [err,setErr]=useState(''); const [msg,setMsg]=useState('')
  const [f,setF]=useState({name:'',description:''})
  const load=()=>api.projects().then(setItems).catch(e=>setErr(e.message))
  useEffect(()=>{ load() },[])
  async function submit(e:React.FormEvent){ e.preventDefault(); setErr(''); setMsg(''); try{ await api.createProject(f); setMsg('Project created.'); setF({name:'',description:''}); load()}catch(e:any){setErr(e.message)} }
  return (<div className="page">
    <div className="pageHead"><div><h1>Projects & Collections</h1><p className="muted">Group assets into creative projects/campaigns for organized rights management.</p></div></div>
    {err && <div className="alert err">{err}</div>} {msg && <div className="alert ok">{msg}</div>}
    <div className="grid2">
      <div className="panel"><div className="panelHead"><h3>New project</h3></div>
        <form className="form" onSubmit={submit}>
          <label>Name<input value={f.name} onChange={e=>setF({...f,name:e.target.value})} required/></label>
          <label>Description<textarea value={f.description} onChange={e=>setF({...f,description:e.target.value})}/></label>
          <button className="primaryBtn">Create project</button>
        </form>
      </div>
      <div className="panel"><div className="panelHead"><h3>Projects</h3></div>
        <div className="list">{items.map((p:any)=>(<div className="listRow" key={p.id}><div><div className="listTitle">{p.name}</div><div className="muted small">{p.description||'—'}</div><div className="muted small">Owner: {p.ownerName||'—'}</div></div><span className="pill">{new Date(p.createdAt).toLocaleDateString()}</span></div>))}{items.length===0 && <div className="empty">No projects yet.</div>}</div>
      </div>
    </div>
  </div>)
}
