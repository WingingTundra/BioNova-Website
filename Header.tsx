import {apiJson} from '@/lib/api'
import {toast} from 'sonner'
import {siteCopy} from '@/lib/sitePresentation'
import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import {
  Menu,
  UserRound,
  Sun,
  Moon,
  Bell,
  Check,
  ExternalLink,
  X,
  History,
  Trash2,
  BookOpen,
  Headphones,
  FileText,
  Sparkles,
  Award,
  ShieldCheck,
  Home,
  Globe,
  Mail,
  Users,
  HeartPulse,
  ChevronDown,
  GraduationCap,
  Microscope
} from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/Logo'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import { useContent } from '@/context/ContentContext'
import {
  fetchNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  type SiteNotification,
} from '@/lib/auth'
import { getBrowsingHistory, clearBrowsingHistory, type HistoryItem } from '@/lib/history'

export function Header() {
  const [open, setOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [notifications, setNotifications] = useState<SiteNotification[]>([])
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([])
  const { user } = useAuth()
  const { content } = useContent()
  const navigate = useNavigate()
  const isHome = useLocation().pathname === "/"
  const notifRef = useRef<HTMLDivElement>(null)

  // Initialize theme from localStorage or default
  useEffect(() => {
    const saved = localStorage.getItem('bionova_theme') as 'light' | 'dark' | null
    if (saved === 'dark') {
      setTheme('dark')
      document.documentElement.classList.add('dark')
    } else {
      setTheme('light')
      document.documentElement.classList.remove('dark')
    }
  }, [])

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    localStorage.setItem('bionova_theme', next)
    if (next === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  // Load history when drawer opens
  useEffect(() => {
    if (open) {
      setHistoryItems(getBrowsingHistory())
    }
  }, [open])

  // Poll notifications
  const loadNotifs = () => {
    fetchNotifications(user?.id)
      .then((data) => {
        if (Array.isArray(data)) setNotifications(data)
      })
      .catch(() => {})
  }

  useEffect(() => {
    loadNotifs()
    const timer = setInterval(loadNotifs, 15000)
    return () => clearInterval(timer)
  }, [user?.id])

  // Close notif dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false)
      }
    }
    if (notifOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [notifOpen])

  const unreadCount = notifications.filter((n) => !n.read).length

  const handleRead = async (id: string, link?: string) => {
    await markNotificationAsRead(id)
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
    if (link) {
      setNotifOpen(false)
      navigate(link)
    }
  }

  const handleReadAll = async () => {
    await markAllNotificationsAsRead(user?.id)
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  const handleClearHistory = () => {
    clearBrowsingHistory()
    setHistoryItems([])
  }

  const navItems = [
    ...content.site.nav,
    ...(user?.role === 'admin' || user?.role === 'superadmin' || user?.isStaff
      ? [{ to:user.role==='superadmin'?'/superadmin':'/admin',label:user.role==='superadmin'?'پنل مدیر کل':'پنل ادمین' }]
      : []),
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 transition-colors">
      <div className="container-x flex h-[72px] items-center justify-between gap-4">

        {/* Brand logo */}
        <Link
          to="/"
          aria-label="بایونوا؛ صفحه اول"
          className="group flex shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Logo light={theme === 'dark'} className="h-11 w-auto sm:h-12" />
          <span dir="ltr" className="text-[10px] font-semibold leading-3 tracking-[0.12em] text-navy dark:text-slate-100">Bionova</span>
        </Link>

        {/* Desktop Navigation with Hub Dropdowns */}
        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-1 xl:flex">
          {navItems.map((item) => {
            const isResearchHub = item.to === '/research-education'
            const isDepartments = item.to === '/departments'

            if (isResearchHub) {
              return (
                <div key={item.to} className="relative group">
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      cn(
                        'relative flex items-center gap-1 shrink-0 whitespace-nowrap px-2.5 py-2 text-xs 2xl:px-3 2xl:text-sm font-semibold transition-all',
                        'text-slate-700 hover:text-primary dark:text-slate-300 dark:hover:text-primary',
                        isActive &&
                          'text-primary font-bold after:absolute after:inset-x-2 after:-bottom-[20px] after:h-[3px] after:bg-primary dark:after:bg-primary 2xl:after:inset-x-3'
                      )
                    }
                  >
                    <span>{siteCopy(item.label)}</span>
                    <ChevronDown className="h-3 w-3 text-slate-400 group-hover:text-primary transition-transform group-hover:rotate-180" />
                  </NavLink>
                  {/* Dropdown Menu for Research Hub Sub-branches */}
                  <div className="absolute top-full right-0 mt-2 hidden group-hover:block group-focus-within:block w-72 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xl dark:border-slate-800 dark:bg-slate-900 z-50 animate-in fade-in slide-in-from-top-1 duration-150" dir="rtl">
                    <div className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800 mb-1">
                      بخش‌های مرکز آموزش و خدمات پژوهش
                    </div>
                    <Link
                      to="/research-education#services"
                      className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 font-bold transition"
                    >
                      <Sparkles className="h-4 w-4 text-amber-600 shrink-0" />
                      <div>
                        <div className="font-bold">خدمات تخصصی پژوهش و پایان‌نامه</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">مشاوره پروپوزال، آمار و ویرایش مقاله</div>
                      </div>
                    </Link>
                    <Link
                      to="/courses"
                      className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium transition"
                    >
                      <BookOpen className="h-4 w-4 text-primary shrink-0" />
                      <div>
                        <div className="font-bold">دوره‌ها و کارگاه‌های آموزشی</div>
                        <div className="text-[10px] text-slate-400 font-normal">دوره‌های فشرده تخصصی و مهارتی</div>
                      </div>
                    </Link>
                    <Link
                      to="/research"
                      className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium transition"
                    >
                      <FileText className="h-4 w-4 text-blue-500 shrink-0" />
                      <div>
                        <div className="font-bold">ریسرچ الرت (Research Alert)</div>
                        <div className="text-[10px] text-slate-400 font-normal">تحلیل تازه‌های پژوهش و مقالات روز</div>
                      </div>
                    </Link>
                    <Link
                      to="/novanotes"
                      className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium transition"
                    >
                      <FileText className="h-4 w-4 text-emerald-500 shrink-0" />
                      <div>
                        <div className="font-bold">نوانوت‌ها (NanoNotes)</div>
                        <div className="text-[10px] text-slate-400 font-normal">جزوات و خلاصه رفرنس‌های آزمایشگاهی</div>
                      </div>
                    </Link>
                    <Link
                      to="/podcasts"
                      className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium transition"
                    >
                      <Headphones className="h-4 w-4 text-violet-500 shrink-0" />
                      <div>
                        <div className="font-bold">پادکست‌های علمی پژوهشی</div>
                        <div className="text-[10px] text-slate-400 font-normal">گفت‌وگو با دانشمندان و بررسی مقالات</div>
                      </div>
                    </Link>
                    <div className="border-t border-slate-100 dark:border-slate-800 mt-1 pt-1">
                      <Link
                        to="/research-education"
                        className="flex items-center justify-between rounded-xl px-2.5 py-1.5 text-[11px] font-bold text-primary hover:bg-primary/5 transition"
                      >
                        <span>ورود به صفحه جامع مرکز پژوهشی</span>
                        <span>←</span>
                      </Link>
                    </div>
                  </div>
                </div>
              )
            }

            if (isDepartments) {
              return (
                <div key={item.to} className="relative group">
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      cn(
                        'relative flex items-center gap-1 shrink-0 whitespace-nowrap px-2.5 py-2 text-xs 2xl:px-3 2xl:text-sm font-semibold transition-all',
                        'text-slate-700 hover:text-primary dark:text-slate-300 dark:hover:text-primary',
                        isActive &&
                          'text-primary font-bold after:absolute after:inset-x-2 after:-bottom-[20px] after:h-[3px] after:bg-primary dark:after:bg-primary 2xl:after:inset-x-3'
                      )
                    }
                  >
                    <span>{siteCopy(item.label)}</span>
                    <ChevronDown className="h-3 w-3 text-slate-400 group-hover:text-primary transition-transform group-hover:rotate-180" />
                  </NavLink>
                  {/* Dropdown for Departments */}
                  <div className="absolute top-full right-0 mt-2 hidden group-hover:block group-focus-within:block w-64 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xl dark:border-slate-800 dark:bg-slate-900 z-50 animate-in fade-in slide-in-from-top-1 duration-150" dir="rtl">
                    <div className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800 mb-1">
                      دپارتمان‌های بالینی و درمانی
                    </div>
                    <Link
                      to="/departments/nursing"
                      className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium transition"
                    >
                      <GraduationCap className="h-4 w-4 text-blue-600 shrink-0" />
                      <div>
                        <div className="font-bold">دپارتمان پرستاری (Brunner)</div>
                        <div className="text-[10px] text-slate-400 font-normal">۱۲ دستگاه فیزیولوژیک داخلی-جراحی</div>
                      </div>
                    </Link>
                    <Link
                      to="/departments/medicine"
                      className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium transition"
                    >
                      <Globe className="h-4 w-4 text-emerald-600 shrink-0" />
                      <div>
                        <div className="font-bold">دپارتمان پزشکی و بالینی</div>
                        <div className="text-[10px] text-slate-400 font-normal">۱۰ تخصص ماژور و اورژانس</div>
                      </div>
                    </Link>
                    <Link
                      to="/departments/exams"
                      className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium transition"
                    >
                      <Award className="h-4 w-4 text-amber-500 shrink-0" />
                      <div>
                        <div className="font-bold">آزمون‌های تخصصی دپارتمان‌ها</div>
                        <div className="text-[10px] text-slate-400 font-normal">سوالات چهارگزینه‌ای همراه پاسخ تشریحی</div>
                      </div>
                    </Link>
                    <div className="border-t border-slate-100 dark:border-slate-800 mt-1 pt-1">
                      <Link
                        to="/departments"
                        className="flex items-center justify-between rounded-xl px-2.5 py-1.5 text-[11px] font-bold text-primary hover:bg-primary/5 transition"
                      >
                        <span>مشاهده همه دپارتمان‌ها</span>
                        <span>←</span>
                      </Link>
                    </div>
                  </div>
                </div>
              )
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'relative shrink-0 whitespace-nowrap px-2.5 py-2 text-xs 2xl:px-3 2xl:text-sm font-semibold transition-all',
                    'text-slate-700 hover:text-primary dark:text-slate-300 dark:hover:text-primary',
                    isActive &&
                      'text-primary font-bold after:absolute after:inset-x-2 after:-bottom-[20px] after:h-[3px] after:bg-primary dark:after:bg-primary 2xl:after:inset-x-3'
                  )
                }
              >
                {siteCopy(item.label)}
              </NavLink>
            )
          })}
        </nav>

        {/* Action Controls & Utilities */}
        <div className="flex shrink-0 items-center gap-2">

          {/* Night Mode Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'حالت روز' : 'حالت شب'}
            title={theme === 'dark' ? 'تغییر به تم روشن' : 'تغییر به تم تاریک (Night Mode)'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-100 hover:text-navy dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 hover:scale-105 active:scale-95"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400 transition-transform rotate-0 hover:rotate-90 duration-300" />
            ) : (
              <Moon className="h-4 w-4 text-slate-600 transition-transform rotate-0 hover:-rotate-45 duration-300" />
            )}
          </button>

          {/* Interactive Notifications Alert Center (Bell Icon) */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen(!notifOpen)
                loadNotifs()
              }}
              aria-label="اعلان‌ها و رویدادها"
              title="اطلاعیه‌ها، وضعیت ثبت‌نام‌ها و رویدادهای جدید"
              className={cn(
                'relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 hover:scale-105 active:scale-95',
                unreadCount > 0 && 'border-primary/40 bg-primary/5 text-primary'
              )}
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <>
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white shadow font-mono">
                    {unreadCount > 9 ? '+9' : unreadCount}
                  </span>
                  <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary/40 animate-ping pointer-events-none" />
                </>
              )}
            </button>

            {/* Notification Dropdown Panel */}
            {notifOpen && (
              <div
                dir="rtl"
                className="absolute left-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200"
              >
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-navy dark:text-white">مرکز اعلان‌ها و رویدادها</span>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary dark:text-violet-300 font-mono">
                        {unreadCount} پیام تازه
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleReadAll}
                        className="text-[11px] font-semibold text-primary hover:underline dark:text-violet-400"
                      >
                        خواندن همه
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
                  {notifications.length > 0 ? (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => handleRead(notif.id, notif.link)}
                        className={cn(
                          'p-3.5 text-right transition-colors cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50',
                          !notif.read && 'bg-primary/5 dark:bg-primary/10'
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className={cn('text-xs font-bold text-navy dark:text-slate-100', !notif.read && 'text-primary dark:text-violet-300')}>
                            {notif.title}
                          </h4>
                          {user&&<button type="button" aria-label={`حذف اعلان ${notif.title}`} className="p-1 text-slate-400 hover:text-rose-600" onClick={async e=>{e.stopPropagation();try{await apiJson(`/api/user/notifications/${notif.id}`,{method:'DELETE'});setNotifications(prev=>prev.filter(n=>n.id!==notif.id))}catch(err:any){toast.error(err.message)}}}><Trash2 size={14}/></button>}
                          {!notif.read && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                          )}
                        </div>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-5">
                          {notif.message}
                        </p>
                        <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                          <span>{new Date(notif.createdAt).toLocaleDateString('fa-IR')}</span>
                          {notif.link && (
                            <span className="flex items-center gap-0.5 text-primary dark:text-violet-400 font-semibold">
                              مشاهده <ExternalLink className="h-2.5 w-2.5" />
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-10 text-center text-xs text-slate-400">
                      هیچ اعلان یا اطلاعیه جدیدی وجود ندارد.
                    </div>
                  )}
                </div>

                {user && (
                  <div className="border-t border-slate-100 dark:border-slate-800 p-2 text-center bg-slate-50/50 dark:bg-slate-950/30">
                    <Link
                      to="/dashboard"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] font-bold text-primary hover:underline dark:text-violet-300"
                    >
                      مشاهده تمام وضعیت‌های ثبت‌نام در پنل کاربری ←
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* User Portal Button (Desktop) */}
          <Button
            asChild
            variant="outline"
            className="hidden gap-2 whitespace-nowrap px-3 text-xs font-bold border-slate-300 dark:border-slate-700 dark:text-slate-200 xl:inline-flex hover:border-primary"
          >
            <Link to={user ? '/dashboard' : '/login'}>
              <UserRound className="h-4 w-4" />
              {user ? (user.name ? user.name.split(' ')[0] : 'پنل من') : 'ورود / ثبت‌نام'}
            </Link>
          </Button>

          {/* Mobile Drawer (Three Lines Hamburger Menu with History) */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="xl:hidden border-slate-300 dark:border-slate-800 dark:text-slate-200 hover:border-primary"
                aria-label="باز کردن منوی ۳ خط"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>

            <SheetContent
              side="right"
              className="w-[320px] sm:w-[360px] bg-white text-slate-900 border-slate-200 dark:bg-slate-950 dark:text-slate-100 dark:border-slate-800 p-6 flex flex-col justify-between overflow-y-auto transition-colors duration-200"
              dir="rtl"
            >
              <SheetTitle className="text-right pr-8 font-extrabold text-xl">بایونوا</SheetTitle>
              <p className="text-xs text-muted-foreground">آموزش سلامت و توانمندسازی پژوهشی</p>
              <nav className="mt-5 space-y-2" aria-label="منوی موبایل">
                {[
                  {to:'/',label:'صفحه اصلی'},
                  {to:'/patient-education',label:'آموزش به بیمار و خانواده'},
                  {to:'/departments',label:'دپارتمان‌های تخصصی و اطلس سؤال‌ها'},
                  {to:'/research-education',label:'آموزش و خدمات پژوهشی'},
                  {to:'/research',label:'ریسرچ الرت'},
                  {to:'/podcasts',label:'پادکست‌ها'},
                  {to:'/courses',label:'دوره‌ها و کارگاه‌ها'},
                  {to:'/about',label:'درباره ما'},
                  {to:'/contact',label:'تماس با ما'},
                ].map(item=><NavLink key={item.to} to={item.to} end={item.to==='/'} onClick={()=>setOpen(false)} className={({isActive})=>cn('block rounded-xl px-4 py-3.5 text-sm font-bold',item.to==='/patient-education'?'bg-emerald-600 text-white':isActive?'bg-primary/10 text-primary':'bg-slate-50 dark:bg-slate-900')}>{siteCopy(item.label)}</NavLink>)}
              </nav>
              <div className="mt-5 pt-4 border-t space-y-3">
                <Link to={user?'/dashboard':'/login'} onClick={()=>setOpen(false)} className="block rounded-xl bg-primary text-white p-3 text-sm font-bold text-center">{user?'حساب من':'ورود / ثبت‌نام'}</Link>
                {user&&<Link to="/account" onClick={()=>setOpen(false)} className="block text-sm text-primary">تنظیمات حساب و رمز عبور</Link>}
                {user&&['admin','superadmin'].includes(user.role)&&<Link onClick={()=>setOpen(false)} to={user.role==='superadmin'?'/superadmin':'/admin'} className="block rounded-xl border p-3 text-sm font-bold">{user.role==='superadmin'?'پنل مدیر کل':'پنل ادمین'}</Link>}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
