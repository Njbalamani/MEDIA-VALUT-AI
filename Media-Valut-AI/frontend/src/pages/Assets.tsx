import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'

export default function Assets(){
  const [items,setItems]=useState<any[]>([])
  const [q,setQ]=useState('')
  const [err,setErr]=useState('')
  const [msg,setMsg]=useState('')
  const [loading,setLoading]=useState(false)
  const [file,setFile]=useState<File|null>(null)
  const [title,setTitle]=useState('')
  const [desc,setDesc]=useState('')
  const [tags,setTags]=useState('')

  async function load(query=''){ try{ setItems(await api.assets(query)) }catch(e:any){ setErr(e.message) } }
  useEffect(()=>{ load() },[])

  async function upload(e:React.FormEvent){
    e.preventDefault(); if(!file) return; setLoading(true); setErr(''); setMsg('')
    const fd = new FormData(); fd.append('file', file); fd.append('title', title||file.name); fd.append('description', desc); fd.append('tags', tags)
    try{ await api.upload(fd); setMsg('Asset uploaded successfully.'); setFile(null); setTitle(''); setDesc(''); setTags(''); (document.getElementById('fileInput') as HTMLInputElement).value=''; await load(q) }
    catch(e:any){ setErr(e.message) } finally{ setLoading(false) }
  }

  return (
    <div className="page">
      <div className="pageHead">
        <div><h1>Asset Vault</h1><p className="muted">Upload, preview, and manage creative assets with traceable metadata.</p></div>
      </div>
      {err && <div className="alert err">{err}</div>}
      {msg && <div className="alert ok">{msg}</div>}

      <div className="grid2">
        <div className="panel">
          <div className="panelHead"><h3>Upload new asset</h3></div>
          <form className="form" onSubmit={upload}>
            <label>File<input id="fileInput" type="file" onChange={e=>setFile(e.target.files?.[0]||null)} required /></label>
            <label>Title<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Asset title"/></label>
            <label>Description<textarea value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Short description"/></label>
            <label>Tags<input value={tags} onChange={e=>setTags(e.target.value)} placeholder="e.g. poster, campaign, 2026"/></label>
            <button className="primaryBtn" disabled={loading}>{loading?'Uploading…':'Upload to vault'}</button>
          </form>
          <p className="muted small mt">Files are stored securely on the server with SHA-256 integrity hash. AI analysis is a discovery signal, not legal proof.</p>
        </div>
        <div className="panel">
          <div className="panelHead"><h3>Library</h3>
            <div className="searchRow">
              <input className="search" placeholder="Search assets..." value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>{if(e.key==='Enter') load(q)}}/>
              <button className="ghostBtn" onClick={()=>load(q)}>Search</button>
            </div>
          </div>
          <div className="assetGrid">
            {items.map(a=>(
              <Link to={`/app/assets/${a.id}`} className="assetCard" key={a.id}>
                <div className="assetThumb">
                  {a.mediaType==='IMAGE' ? <img src={api.downloadUrl(a.id)} alt={a.title}/> : <div className="docThumb"><span>{a.mediaType}</span></div>}
                </div>
                <div className="assetMeta">
                  <div className="assetTitle">{a.title}</div>
                  <div className="muted small">{a.mediaType} · {fmtBytes(a.sizeBytes)}</div>
                </div>
              </Link>
            ))}
            {items.length===0 && <div className="empty">No assets found.</div>}
          </div>
        </div>
      </div>
    </div>
  )
}
function fmtBytes(b:number){ if(!b && b!==0) return '—'; const u=['B','KB','MB','GB']; let i=0,n=b; while(n>=1024&&i<u.length-1){n/=1024;i++;} return `${n.toFixed(n>=10||i===0?0:1)} ${u[i]}` }
