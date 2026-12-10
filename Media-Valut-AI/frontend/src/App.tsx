import { Navigate, Route, Routes } from 'react-router-dom'
import { getToken } from './api'
import Layout from './Layout'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Assets from './pages/Assets'
import AssetDetail from './pages/AssetDetail'
import Licenses from './pages/Licenses'
import Royalties from './pages/Royalties'
import Usage from './pages/Usage'
import Incidents from './pages/Incidents'
import Copyrights from './pages/Copyrights'
import Templates from './pages/Templates'
import Projects from './pages/Projects'
import Audit from './pages/Audit'

function Private({children}:{children:JSX.Element}) { return getToken() ? children : <Navigate to="/login" replace /> }
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing/>} />
      <Route path="/login" element={<Login/>} />
      <Route path="/app" element={<Private><Layout/></Private>}>
        <Route index element={<Dashboard/>} />
        <Route path="assets" element={<Assets/>} />
        <Route path="assets/:id" element={<AssetDetail/>} />
        <Route path="licenses" element={<Licenses/>} />
        <Route path="templates" element={<Templates/>} />
        <Route path="royalties" element={<Royalties/>} />
        <Route path="usage" element={<Usage/>} />
        <Route path="incidents" element={<Incidents/>} />
        <Route path="copyrights" element={<Copyrights/>} />
        <Route path="projects" element={<Projects/>} />
        <Route path="audit" element={<Audit/>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
