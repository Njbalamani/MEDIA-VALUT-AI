import { useEffect, useState } from 'react'
import { api } from '../api'
export default function Templates(){
  const [items,setItems]=useState<any[]>([]); const [err,setErr]=useState(''); const [msg,setMsg]=useState('')
  const [f,setF]=useState({name:'',licenseType:'NON_EXCLUSIVE',usageCategory:'COMMERCIAL',territory:'GLOBAL',commercialAllowed:true,defaultDurationDays:'365',defaultRoyaltyRate:'10',defaultFlatFee:'0',termsSummary:''})
  const load=()=>api.templates().then(setItems).catch(e=>setErr(e.message))
  useEffect(()=>{ load() },[])
  async function submit(e:React.FormEvent){ e.preventDefault(); setErr(''); setMsg(''); try{ await api.createTemplate({...f, defaultDurationDays:Number(f.defaultDurationDays), defaultRoyaltyRate:Number(f.defaultRoyaltyRate), defaultFlatFee:Number(f.defaultFlatFee)}); setMsg('Template created.'); setF({...f,name:'',termsSummary:''}); load()}catch(e:any){setErr(e.message)} }
  return (<div className="page">
    <div className="pageHead"><div><h1>License Templates</h1><p className="muted">Reusable license terms for faster, consistent licensing.</p></div></div>
    {err && <div className="alert err">{err}</div>} {msg && <div className="alert ok">{msg}</div>}
    <div className="grid2">
      <div className="panel"><div className="panelHead"><h3>Create template</h3></div>
        <form className="form" onSubmit={submit}>
          <label>Name<input value={f.name} onChange={e=>setF({...f,name:e.target.value})} required/></label>
          <div className="formRow"><label>Type<select value={f.licenseType} onChange={e=>setF({...f,licenseType:e.target.value})}><option>NON_EXCLUSIVE</option><option>EXCLUSIVE</option></select></label><label>Usage<select value={f.usageCategory} onChange={e=>setF({...f,usageCategory:e.target.value})}><option>COMMERCIAL</option><option>EDITORIAL</option><option>PERSONAL</option></select></label></div>
          <div className="formRow"><label>Territory<input value={f.territory} onChange={e=>setF({...f,territory:e.target.value})}/></label><label className="check"><input type="checkbox" checked={f.commercialAllowed} onChange={e=>setF({...f,commercialAllowed:e.target.checked})}/> Commercial allowed</label></div>
          <div className="formRow"><label>Duration (days)<input type="number" value={f.defaultDurationDays} onChange={e=>setF({...f,defaultDurationDays:e.target.value})}/></label><label>Royalty %<input type="number" step="0.1" value={f.defaultRoyaltyRate} onChange={e=>setF({...f,defaultRoyaltyRate:e.target.value})}/></label></div>
          <label>Flat fee<input type="number" step="0.01" value={f.defaultFlatFee} onChange={e=>setF({...f,defaultFlatFee:e.target.value})}/></label>
          <label>Terms summary<textarea value={f.termsSummary} onChange={e=>setF({...f,termsSummary:e.target.value})}/></label>
          <button className="primaryBtn">Create template</button>
        </form>
      </div>
      <div className="panel"><div className="panelHead"><h3>Templates</h3></div>
        <div className="list">{items.map((t:any)=>(<div className="listRow" key={t.id}><div><div className="listTitle">{t.name}</div><div className="muted small">{t.licenseType} · {t.usageCategory} · {t.territory} · {t.defaultRoyaltyRate}% · {t.defaultDurationDays||'—'} days</div><div className="muted small">{t.termsSummary}</div></div><span className="pill">{t.commercialAllowed?'Commercial':'Non-commercial'}</span></div>))}{items.length===0 && <div className="empty">No templates yet.</div>}</div>
      </div>
    </div>
  </div>)
}
