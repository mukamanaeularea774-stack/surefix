import { Routes, Route, useLocation } from 'react-router-dom'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import BookAppointment from './pages/BookAppointment'
import Profile from './pages/Profile'
import FindCentres from './pages/FindCentres'
import MyDevices from './pages/MyDevices'
import SureFix from './components/SureFix'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import './App.css'

function App() {
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  return (
    <div className="app">
      {!isLandingPage && <Navbar />}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/book-appointment" element={<BookAppointment />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/find-centres" element={<FindCentres />} />
        <Route path="/my-devices" element={<MyDevices />} />
        <Route path="/surefix" element={<SureFix />} />
      </Routes>
      <Footer />
    </div>
  )
}

export default App
