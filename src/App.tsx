import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import MobileBottomNav from './components/MobileBottomNav'
import LoadingSpinner from './components/LoadingSpinner'
import PWAInstallPrompt from './components/PWAInstallPrompt'
const Home = lazy(() => import('./pages/Home'))
const RoleList = lazy(() => import('./pages/RoleList'))
const RoleDetail = lazy(() => import('./pages/RoleDetail'))
const CreateRole = lazy(() => import('./pages/CreateRole'))
const EditRole = lazy(() => import('./pages/EditRole'))
const Profile = lazy(() => import('./pages/Profile'))
import ToastProvider from './components/ui/ToastProvider'

function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <div className="min-h-screen text-brand-black">
          <Header />
          <PWAInstallPrompt />
          <main className="container mx-auto px-4 pt-6 pb-24 md:pb-6">
            <Suspense fallback={<div className="py-10 flex justify-center"><LoadingSpinner /></div>}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/roles" element={<RoleList />} />
                <Route path="/roles/create" element={<CreateRole />} />
                <Route path="/roles/:id" element={<RoleDetail />} />
                <Route path="/roles/:id/edit" element={<EditRole />} />
                <Route path="/profile" element={<Profile />} />
                <Route
                  path="*"
                  element={
                    <div className="text-center">
                      <h2 className="text-xl font-semibold">Página não encontrada</h2>
                      <Link to="/" className="text-brand-primary underline">
                        Voltar para Home
                      </Link>
                    </div>
                  }
                />
              </Routes>
            </Suspense>
          </main>
          <Footer />
          {/* Bottom navigation visible only on mobile */}
          <MobileBottomNav />
        </div>
      </BrowserRouter>
    </ToastProvider>
  )
}

export default App
