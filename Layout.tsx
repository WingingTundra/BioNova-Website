import {AcademicNavigation} from '@/components/AcademicNavigation'
import '../academic.css'
import {apiFetch} from '@/lib/api'
import {useAuth} from '@/context/AuthContext'
import {Link} from 'react-router-dom'
import { useEffect, Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'
import { Toaster } from '@/components/ui/sonner'

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) { window.scrollTo(0,0); return }
    let frame=0, observer:MutationObserver|undefined
    const find=()=>{let id=hash.slice(1);try{id=decodeURIComponent(id)}catch{}const target=document.getElementById(id);if(!target)return false;observer?.disconnect();frame=requestAnimationFrame(()=>target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));return true}
    if(!find()){observer=new MutationObserver(find);observer.observe(document.body,{childList:true,subtree:true})}
    const timeout=setTimeout(()=>observer?.disconnect(),10000)
    return()=>{cancelAnimationFrame(frame);observer?.disconnect();clearTimeout(timeout)}
  }, [pathname, hash])
  return null
}

export function Layout() {
  const {user}=useAuth();const {pathname}=useLocation();useEffect(()=>{if(user&&!pathname.startsWith('/attendance/'))apiFetch('/api/audit/page-view',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({route:pathname})}).catch(()=>{})},[pathname,user?.id])
  const academic = !/^\/(admin|superadmin|dashboard|account|checkout|service-order|attendance|forgot-password|login|register)(\/|$)/.test(pathname)
  return (
    <div className={`${pathname === '/' ? 'nova-layout ' : ''}${academic ? 'academic-site ' : ''}flex min-h-screen flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200`}>
      <ScrollToTop />
      <Header />
      {user?.mustChangePassword&&<div className="bg-amber-50 text-amber-950 p-3 text-center text-sm"><Link to="/account" className="font-bold underline">رمز اولیه حساب را تغییر دهید تا امکان ثبت و ویرایش فعال شود.</Link></div>}
      <a className="academic-skip" href="#main-content" onClick={event=>{event.preventDefault();document.getElementById("main-content")?.focus()}}>رفتن به محتوای اصلی</a>
      <main id="main-content" tabIndex={-1} className="flex-1 bg-white dark:bg-slate-950 transition-colors duration-200">
        <Suspense fallback={<div className="container-x py-24 text-center" role="status">در حال بارگذاری…</div>}><Outlet /></Suspense>
        {academic && pathname !== "/" && <AcademicNavigation/>}
      </main>
      <Footer />
      <Toaster position="bottom-left" dir="rtl" />
    </div>
  )
}
