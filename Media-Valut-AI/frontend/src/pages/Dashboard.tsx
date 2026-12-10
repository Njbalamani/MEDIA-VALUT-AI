import { useEffect, useState } from 'react'
import { api } from '../api'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { Link } from 'react-router-dom'

export default function Dashboard(){
  const [d,setD]=useState<any>(null); const [err,setErr]=useState('')
  useEffect(()=>{ api.dashboard().then(setD).catch(e=>setErr(e.message)) },[])
  const chart = [{name:'Mon',v:12},{name:'Tue',v:19},{name:'Wed',v:15},{name:'Thu',v:28},{name:'Fri',v:24},{name:'Sat',v:36},{name:'Sun',v:32}]
  return (
    <div className="page">
      <div className="pageHead"><div><h1>Overview</h1><p className="muted">Live snapshot of your media rights operation.</p></div><Link to="/app/assets" className="primaryBtn">+ Upload asset</Link></div>
      {err && <div className="alert err">{err}</div>}
      <div className="kpis">
        <div className="kpi"><div className="kpiLabel">Total Assets</div><div className="kpiValue">{d?.totalAssets ?? '—'}</div><div className="kpiNote">In your vault</div></div>
        <div className="kpi"><div className="kpiLabel">Active Licenses</div><div className="kpiValue">{d?.activeLicenses ?? '—'}</div><div className="kpiNote">Currently valid</div></div>
        <div className="kpi warn"><div className="kpiLabel">Expiring (30d)</div><div className="kpiValue">{d?.expiringSoon ?? '—'}</div><div className="kpiNote">Needs attention</div></div>
        <div className="kpi accent"><div className="kpiLabel">Royalty Due</div><div className="kpiValue">${Number(d?.totalRoyaltyDue||0).toLocaleString()}</div><div className="kpiNote">Pending statements</div></div>
        <div className="kpi"><div className="kpiLabel">Usage Events</div><div className="kpiValue">{d?.usageEvents ?? '—'}</div><div className="kpiNote">Recorded</div></div>
        <div className="kpi warn"><div className="kpiLabel">Unauthorized</div><div className="kpiValue">{d?.unauthorizedUsage ?? '—'}</div><div className="kpiNote">Flagged usage</div></div>
        <div className="kpi warn"><div className="kpiLabel">Open Incidents</div><div className="kpiValue">{d?.openIncidents ?? '—'}</div><div className="kpiNote">Compliance queue</div></div>
      </div>
      <div className="grid2">
        <div className="panel"><div className="panelHead"><h3>Usage activity</h3><span className="pill">7 days</span></div>
          <div style={{width:'100%', height:260}}><ResponsiveContainer><AreaChart data={chart} margin={{left:0,right:10,top:10,bottom:0}}>
            <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f0a36b" stopOpacity={0.7}/><stop offset="100%" stopColor="#f0a36b" stopOpacity={0}/></linearGradient></defs>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false}/><XAxis dataKey="name" stroke="#8a8f98" fontSize={12}/><YAxis stroke="#8a8f98" fontSize={12}/><Tooltip contentStyle={{background:'#14171c', border:'1px solid #2a2f38', borderRadius:10}}/>
            <Area type="monotone" dataKey="v" stroke="#f0a36b" fill="url(#g1)" strokeWidth={2}/></AreaChart></ResponsiveContainer></div>
        </div>
        <div className="panel"><div className="panelHead"><h3>Expiring license alerts</h3><Link to="/app/licenses" className="linkMuted">View all</Link></div>
          <div className="list">{(d?.alerts||[]).length===0 && <div className="empty">No expiring licenses in the next 30 days.</div>}
            {(d?.alerts||[]).map((l:any)=>(<div className="listRow" key={l.id}><div><div className="listTitle">{l.assetTitle}</div><div className="muted small">{l.licenseeName} · ends {l.endDate||'—'}</div></div><span className="badge warn">EXPIRING</span></div>))}
          </div>
        </div>
      </div>
      <div className="panel"><div className="panelHead"><h3>Recent assets</h3><Link to="/app/assets" className="linkMuted">Open vault</Link></div>
        <div className="tableWrap"><table className="table"><thead><tr><th>Title</th><th>Type</th><th>Owner</th><th>Size</th><th>Created</th></tr></thead><tbody>
          {(d?.recentAssets||[]).map((a:any)=>(<tr key={a.id}><td><Link to={`/app/assets/${a.id}`} className="link">{a.title}</Link></td><td><span className="pill">{a.mediaType}</span></td><td>{a.ownerName}</td><td>{fmtBytes(a.sizeBytes)}</td><td className="muted">{new Date(a.createdAt).toLocaleDateString()}</td></tr>))}
          {(d?.recentAssets||[]).length===0 && <tr><td colSpan={5} className="empty">No assets yet.</td></tr>}
        </tbody></table></div></div>
    </div>
  )
}
function fmtBytes(b:number){ if(!b && b!==0) return '—'; const u=['B','KB','MB','GB']; let i=0,n=b; while(n>=1024&&i<u.length-1){n/=1024;i++;} return `${n.toFixed(n>=10||i===0?0:1)} ${u[i]}` }
