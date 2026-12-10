import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../api'

export default function AssetDetail(){
  const {id} = useParams()
  const [d,setD]=useState<any>(null)
  const [err,setErr]=useState('')
  const [msg,setMsg]=useState('')
  const [own,setOwn]=useState({rightsHolderName:'',rightsHolderEmail:'',ownershipPercent:'100',proofReference:''})
  const load = ()=>{ api.asset(Number(id)).then(setD).catch(e=>setErr(e.message)) }
  useEffect(()=>{ load() },[id])

  async function addOwnership(e:React.FormEvent){
    e.preventDefault(); setErr(''); setMsg('')
    try{ await api.addOwnership(Number(id), {...own, ownershipPercent: Number(own.ownershipPercent)}); setMsg('Ownership record added.'); setOwn({rightsHolderName:'',rightsHolderEmail:'',ownershipPercent:'100',proofReference:''}); load() }
    catch(e:any){ setErr(e.message) }
  }

  if(err) return <div className="page"><div className="alert err">{err}</div></div>
  if(!d) return <div className="page"><div className="muted">Loading asset...</div></div>
  const a = d.asset
  const ai = d.aiAnalysis || {}
  return (
    <div className="page">
      <div className="pageHead">
        <div><div className="eyebrow">ASSET DETAIL</div><h1>{a.title}</h1><p className="muted">{a.description || 'No description'}</p></div>
        <a className="ghostBtn" href={api.downloadUrl(a.id)} target="_blank" rel="noreferrer">Open / Download</a>
      </div>
      {msg && <div className="alert ok">{msg}</div>}
      <div className="grid2">
        <div className="panel">
          <div className="panelHead"><h3>Preview & metadata</h3><span className="pill">{a.mediaType}</span></div>
          <div className="previewBox">
            {a.mediaType==='IMAGE' ? <img src={api.downloadUrl(a.id)} alt={a.title} className="previewImg"/> : <div className="docPreview"><div className="docIcon"/><div>{a.originalFilename}</div><div className="muted small">{a.contentType}</div></div>}
          </div>
          <div className="metaGrid">
            <div><span className="metaLabel">Owner</span><div>{a.ownerName}</div></div>
            <div><span className="metaLabel">Size</span><div>{fmtBytes(a.sizeBytes)}</div></div>
            <div><span className="metaLabel">Version</span><div>v{a.versionNumber}</div></div>
            <div><span className="metaLabel">Created</span><div>{new Date(a.createdAt).toLocaleString()}</div></div>
            <div className="span2"><span className="metaLabel">SHA-256</span><div className="mono small">{a.sha256}</div></div>
            <div className="span2"><span className="metaLabel">Tags</span><div>{a.tags || '—'}</div></div>
          </div>
        </div>

        <div className="panel">
          <div className="panelHead"><h3>AI media intelligence</h3><span className={`badge ${ai.status==='ok'?'ok':'warn'}`}>{ai.status||'unknown'}</span></div>
          <p className="muted small mb">Signal for discovery/metadata only. <strong>Not legal proof of infringement or ownership.</strong></p>
          <div className="metaGrid">
            <div><span className="metaLabel">Detected kind</span><div>{ai.mediaKind || '—'}</div></div>
            <div><span className="metaLabel">Format</span><div>{ai.format || '—'}</div></div>
            {ai.width && <div><span className="metaLabel">Dimensions</span><div>{ai.width} × {ai.height}</div></div>}
            {ai.perceptualHash && <div className="span2"><span className="metaLabel">Perceptual hash (discovery)</span><div className="mono small">{ai.perceptualHash}</div></div>}
            {ai.suggestedTags && <div className="span2"><span className="metaLabel">Suggested tags</span><div className="tags">{ai.suggestedTags.map((t:string)=><span className="pill" key={t}>{t}</span>)}</div></div>}
            {ai.message && <div className="span2"><span className="metaLabel">Note</span><div className="muted">{ai.message}</div></div>}
            {ai.similarityNote && <div className="span2"><span className="metaLabel">Similarity note</span><div className="muted small">{ai.similarityNote}</div></div>}
          </div>
        </div>
      </div>

      <div className="grid2">
        <div className="panel">
          <div className="panelHead"><h3>Ownership registry</h3></div>
          <div className="list mb">
            {d.ownerships?.length===0 && <div className="empty">No ownership records yet.</div>}
            {d.ownerships?.map((o:any)=>(
              <div className="listRow" key={o.id}>
                <div><div className="listTitle">{o.rightsHolderName}</div><div className="muted small">{o.rightsHolderEmail || '—'} · {o.proofReference || 'No proof ref'}</div></div>
                <span className="pill">{o.ownershipPercent}%</span>
              </div>
            ))}
          </div>
          <form className="form" onSubmit={addOwnership}>
            <div className="formRow">
              <label>Rights holder name<input value={own.rightsHolderName} onChange={e=>setOwn({...own,rightsHolderName:e.target.value})} required/></label>
              <label>Email<input value={own.rightsHolderEmail} onChange={e=>setOwn({...own,rightsHolderEmail:e.target.value})}/></label>
            </div>
            <div className="formRow">
              <label>Ownership %<input type="number" min="0" max="100" value={own.ownershipPercent} onChange={e=>setOwn({...own,ownershipPercent:e.target.value})}/></label>
              <label>Proof reference<input value={own.proofReference} onChange={e=>setOwn({...own,proofReference:e.target.value})} placeholder="Contract / doc ref"/></label>
            </div>
            <button className="ghostBtn">Add ownership record</button>
          </form>
        </div>

        <div className="panel">
          <div className="panelHead"><h3>Licenses for this asset</h3></div>
          <div className="list">
            {d.licenses?.length===0 && <div className="empty">No licenses for this asset.</div>}
            {d.licenses?.map((l:any)=>(
              <div className="listRow" key={l.id}>
                <div>
                  <div className="listTitle">{l.licenseeName} <span className="muted">· {l.licenseType}</span></div>
                  <div className="muted small">{l.usageCategory} · {l.territory} · {l.commercialAllowed?'Commercial':'Non-commercial'} · {l.startDate||'—'} to {l.endDate||'—'}</div>
                </div>
                <span className={`badge ${l.status==='ACTIVE'?'ok':l.status==='EXPIRED'?'warn':'muted'}`}>{l.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
function fmtBytes(b:number){ if(!b && b!==0) return '—'; const u=['B','KB','MB','GB']; let i=0,n=b; while(n>=1024&&i<u.length-1){n/=1024;i++;} return `${n.toFixed(n>=10||i===0?0:1)} ${u[i]}` }
