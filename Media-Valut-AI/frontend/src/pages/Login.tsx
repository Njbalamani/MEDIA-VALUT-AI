import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { api, setToken, setUser } from '../api'

export default function Login(){
  const [sp] = useSearchParams()
  const [mode, setMode] = useState<'login'|'register'>(sp.get('mode')==='register'?'register':'login')
  const [email,setEmail]=useState('admin@mediavault.ai')
  const [password,setPassword]=useState('Admin@123')
  const [fullName,setFullName]=useState('')
  const [err,setErr]=useState('')
  const [loading,setLoading]=useState(false)
  const nav = useNavigate()
  useEffect(()=>{ setErr('') },[mode])

  async function submit(e:React.FormEvent){
    e.preventDefault(); setErr(''); setLoading(true)
    try{
      const res = mode==='login'
        ? await api.login(email,password)
        : await api.register({email,password,fullName,role:'CREATOR'})
      setToken(res.token); setUser(res); nav('/app')
    }catch(ex:any){ setErr(ex.message||'Failed') } finally{ setLoading(false) }
  }

  return (
    <div className="authPage">
      <div className="authSide">
        <Link to="/" className="brandMark"><div className="brandIcon">MV</div><div className="brandName">MediaVault <span>AI</span></div></Link>
        <div className="authArtWrap">
          <img src="https://images.unsplash.com/photo-1549490349-8643362247b5?q=80&w=1200&auto=format&fit=crop" alt="art" className="authArt"/>
          <div className="authArtOverlay"/>
          <div className="authQuote">
            <div className="eyebrow">TRUSTED CREATIVE OPERATIONS</div>
            <h2>Your rights. Your royalties. <span className="grad">Your proof.</span></h2>
            <p>One place to manage who owns what, who can use it, and what it's worth.</p>
          </div>
        </div>
      </div>
      <div className="authMain">
        <div className="authCard">
          <div className="eyebrow">{mode==='login'?'WELCOME BACK':'GET STARTED'}</div>
          <h1>{mode==='login'?'Sign in to MediaVault':'Create your account'}</h1>
          <p className="muted">Access the rights & licensing command center.</p>
          {err && <div className="alert err">{err}</div>}
          <form onSubmit={submit} className="form">
            {mode==='register' && (
              <label>Full name<input value={fullName} onChange={e=>setFullName(e.target.value)} required placeholder="Your name"/></label>
            )}
            <label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="you@company.com"/></label>
            <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="••••••••"/></label>
            <button className="primaryBtn full big" disabled={loading}>{loading?'Please wait…':(mode==='login'?'Sign in':'Create account')}</button>
          </form>
          <div className="authSwitch">
            {mode==='login' ? <>New here? <button className="linkBtn" onClick={()=>setMode('register')}>Create an account</button></>
              : <>Have an account? <button className="linkBtn" onClick={()=>setMode('login')}>Sign in</button></>}
          </div>
          <div className="demoBox">
            <div className="demoTitle">Demo accounts</div>
            <div className="demoRow"><span>Admin</span><code>admin@mediavault.ai / Admin@123</code></div>
            <div className="demoRow"><span>Creator</span><code>creator@mediavault.ai / Creator@123</code></div>
          </div>
        </div>
      </div>
    </div>
  )
}
