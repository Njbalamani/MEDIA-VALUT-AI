import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { clearToken, getUser } from './api'
const links = [
  ['Overview','/app'],['Assets','/app/assets'],['Licenses','/app/licenses'],['Templates','/app/templates'],
  ['Royalties','/app/royalties'],['Usage Monitor','/app/usage'],['Incidents','/app/incidents'],
  ['Copyright / IP','/app/copyrights'],['Projects','/app/projects'],['Audit Trail','/app/audit']
]
export default function Layout(){
  const nav = useNavigate(); const user = getUser()
  return (
    <div className="appShell">
      <aside className="side">
        <div className="brandMark"><div className="brandIcon">MV</div><div><div className="brandName">MediaVault <span>AI</span></div><div className="brandSub">Rights & Licensing Intelligence</div></div></div>
        <nav className="sideNav">{links.map(([label,to]) => (<NavLink key={to} to={to} end={to==='/app'} className={({isActive})=> 'navItem'+(isActive?' active':'')}><span className="navDot"/>{label}</NavLink>))}</nav>
        <div className="sideFoot">
          <div className="userCard"><div className="avatar">{(user?.fullName||'U').slice(0,1)}</div><div><div className="userName">{user?.fullName||'User'}</div><div className="userRole">{user?.role||'MEMBER'}</div></div></div>
          <button className="ghostBtn full" onClick={()=>{clearToken(); nav('/login')}}>Sign out</button>
        </div>
      </aside>
      <main className="main">
        <header className="topbar"><div><div className="topTitle">Creative Rights Command Center</div><div className="topSub">Assets, rights, licensing, royalties, compliance, and IP intelligence in one workspace.</div></div><div className="topRight"><div className="envPill"><span className="pulse"/> System live</div></div></header>
        <div className="content"><Outlet/></div>
      </main>
    </div>
  )
}
