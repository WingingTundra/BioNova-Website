import { apiFetch } from '@/lib/api'
import { useState, useEffect } from 'react'
import {
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Save,
  Download,
  Plus,
  RefreshCw,
  Search,
  Filter,
  Award,
  AlertCircle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useContent } from '@/context/ContentContext'
import { toast } from 'sonner'

interface AttendeeRow {
  userId: string
  userName: string
  userEmail: string
  userPhone: string
  status: 'present' | 'absent' | 'excused'
  notes: string
}

export function AttendanceManager() {
  const { content } = useContent()
  const courses = content.courses || []

  const [selectedCourseId, setSelectedCourseId] = useState<string>(courses[0]?.id || '')
  const [selectedSession, setSelectedSession] = useState<number>(1)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const [attendees, setAttendees] = useState<AttendeeRow[]>([])
  const [summary, setSummary] = useState<any>(null)

  const selectedCourse = courses.find((c) => c.id === selectedCourseId)
  const totalSessions = selectedCourse?.seasons?.length || 5

  // Load attendance data and enrolled students
  const loadAttendance = async () => {
    if (!selectedCourseId) return
    setLoading(true)
    try {
      // 1. Fetch current attendance for this event & session
      const attRes = await apiFetch(`/api/admin/attendance?eventId=${selectedCourseId}&sessionNumber=${selectedSession}`)
      const attData = await attRes.json()

      // 2. Fetch all verified orders to find registered students for this course
      const ordersRes = await apiFetch('/api/orders')
      const ordersData = await ordersRes.json()
      const courseOrders = Array.isArray(ordersData)
        ? ordersData.filter((o: any) => o.serviceId === selectedCourseId && ['تأیید و پرداخت شد', 'تکمیل شده'].includes(o.status))
        : []

      // 3. Fetch summary stats
      const sumRes = await apiFetch(`/api/admin/attendance/summary?eventId=${selectedCourseId}`)
      const sumData = await sumRes.json()
      setSummary(sumData)

      // Map unique students
      const studentMap = new Map<string, AttendeeRow>()

      courseOrders.forEach((o: any) => {
        const uid = o.userId || `user-${o.userPhone || o.userEmail}`
        studentMap.set(uid, {
          userId: uid,
          userName: o.userName || 'دانش‌پژوه',
          userEmail: o.userEmail || '',
          userPhone: o.userPhone || '',
          status: 'absent',
          notes: ''
        })
      })

      // Overlay existing attendance records
      if (Array.isArray(attData)) {
        attData.forEach((rec: any) => {
          studentMap.set(rec.userId, {
            userId: rec.userId,
            userName: rec.userName,
            userEmail: rec.userEmail || '',
            userPhone: rec.userPhone || '',
            status: rec.status,
            notes: rec.notes || ''
          })
        })
      }

      setAttendees(Array.from(studentMap.values()))
    } catch (err: any) {
      toast.error('خطا در دریافت لیست حضور و غیاب: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAttendance()
  }, [selectedCourseId, selectedSession])

  const handleStatusChange = (userId: string, newStatus: 'present' | 'absent' | 'excused') => {
    setAttendees((prev) =>
      prev.map((a) => (a.userId === userId ? { ...a, status: newStatus } : a))
    )
  }

  const handleNotesChange = (userId: string, notes: string) => {
    setAttendees((prev) =>
      prev.map((a) => (a.userId === userId ? { ...a, notes } : a))
    )
  }

  const markAll = (status: 'present' | 'absent') => {
    setAttendees((prev) => prev.map((a) => ({ ...a, status })))
  }

  const handleSaveBatch = async () => {
    if (!selectedCourseId) return
    setSaving(true)
    try {
      const res = await apiFetch('/api/admin/attendance/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: selectedCourseId,
          sessionNumber: selectedSession,
          records: attendees.map((a) => ({
            userId: a.userId,
            userName: a.userName,
            userEmail: a.userEmail,
            userPhone: a.userPhone,
            status: a.status,
            notes: a.notes,
            markedBy: 'مدیریت آموزش بایونوا'
          }))
        })
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'خطا در ثبت اطلاعات')

      toast.success(`اطلاعات حضور و غیاب جلسه ${selectedSession} با موفقیت ثبت شد (${attendees.length} شرکت‌کننده).`)
      loadAttendance()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  // Export to CSV
  const handleExportCsv = () => {
    const headers = 'کد کاربر,نام و نام خانوادگی,ایمیل,شماره تماس,وضعیت جلسه ' + selectedSession + ',یادداشت\n'
    const rows = attendees
      .map(
        (a) =>
          `"${a.userId}","${a.userName}","${a.userEmail}","${a.userPhone}","${
            a.status === 'present' ? 'حاضر' : a.status === 'absent' ? 'غایب' : 'موجه'
          }","${a.notes}"`
      )
      .join('\n')

    const blob = new Blob(['\uFEFF' + headers + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `attendance-${selectedCourse?.id || 'event'}-session-${selectedSession}.csv`
    link.click()
    URL.revokeObjectURL(url)
    toast.success('خروجی اکسل/CSV آماده و بارگیری شد.')
  }

  const filteredAttendees = attendees.filter(
    (a) =>
      a.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.userPhone.includes(searchTerm)
  )

  const currentPresentCount = attendees.filter((a) => a.status === 'present').length
  const currentAbsentCount = attendees.filter((a) => a.status === 'absent').length
  const currentExcusedCount = attendees.filter((a) => a.status === 'excused').length
  const currentRate = attendees.length > 0 ? Math.round((currentPresentCount / attendees.length) * 100) : 0

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-black text-navy dark:text-white flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            سامانه ثبت حضور و غیاب و ارزیابی جلسات
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            مدیریت جلسات رویدادها، تایید استحقاق دریافت مدرک رسمی، و نظارت بر حضور دانش‌پژوهان
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={loadAttendance}
            disabled={loading}
            className="text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ml-1.5 ${loading ? 'animate-spin' : ''}`} />
            به‌روزرسانی
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            className="text-xs text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
          >
            <Download className="h-3.5 w-3.5 ml-1.5" />
            خروجی اکسل (CSV)
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleSaveBatch}
            disabled={saving || attendees.length === 0}
            className="text-xs bg-primary text-white hover:bg-primary/90"
          >
            <Save className={`h-3.5 w-3.5 ml-1.5 ${saving ? 'animate-spin' : ''}`} />
            {saving ? 'در حال ثبت...' : 'ذخیره حضور و غیاب جلسه'}
          </Button>
        </div>
      </div>

      {/* Course & Session Selector Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            انتخاب دوره / کارگاه آموزشی:
          </label>
          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-navy dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} ({c.format || 'کارگاه تخصصی'})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            شماره جلسه آموزشی:
          </label>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {Array.from({ length: totalSessions }, (_, i) => i + 1).map((sNum) => (
              <button
                key={sNum}
                type="button"
                onClick={() => setSelectedSession(sNum)}
                className={`px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                  selectedSession === sNum
                    ? 'bg-primary text-white shadow-sm ring-2 ring-primary/40'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                جلسه {sNum}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            جستجو در فهرست دانش‌پژوهان:
          </label>
          <div className="relative">
            <Search className="absolute right-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="جستجو با نام، ایمیل، شماره تماس..."
              className="pr-9 h-10 text-xs bg-white dark:bg-slate-950"
            />
          </div>
        </div>
      </div>

      {/* Metric Cards for this session */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 rounded-xl">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">کل شرکت‌کنندگان</div>
          <div className="text-xl font-black text-navy dark:text-white mt-1 font-mono">{attendees.length} نفر</div>
          <div className="text-[10px] text-slate-400 mt-0.5">جلسه {selectedSession} از {totalSessions}</div>
        </div>

        <div className="bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 p-3.5 rounded-xl">
          <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">حاضرین در کلاس</div>
          <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1 font-mono">{currentPresentCount} نفر</div>
          <div className="text-[10px] text-emerald-600/80 mt-0.5">{currentRate}٪ نرخ مشارکت</div>
        </div>

        <div className="bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/40 p-3.5 rounded-xl">
          <div className="text-[11px] text-rose-700 dark:text-rose-400 font-medium">غایبین جلسه</div>
          <div className="text-xl font-black text-rose-600 dark:text-rose-400 mt-1 font-mono">{currentAbsentCount} نفر</div>
          <div className="text-[10px] text-rose-600/80 mt-0.5">فاقد امتیاز حضور</div>
        </div>

        <div className="bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 p-3.5 rounded-xl">
          <div className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">غیبت موجه / معذور</div>
          <div className="text-xl font-black text-amber-600 dark:text-amber-400 mt-1 font-mono">{currentExcusedCount} نفر</div>
          <div className="text-[10px] text-amber-600/80 mt-0.5">با اطلاع قبلی</div>
        </div>
      </div>

      {/* Quick Action Bar for Bulk Marking */}
      <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800/60 p-2.5 rounded-lg text-xs">
        <span className="font-semibold text-slate-700 dark:text-slate-300">
          عملیات سریع برای تمام افراد این جلسه:
        </span>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => markAll('present')}
            className="text-[11px] h-7 bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50"
          >
            علامت‌گذاری همه به عنوان حاضر
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => markAll('absent')}
            className="text-[11px] h-7 bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-400 hover:bg-rose-50"
          >
            علامت‌گذاری همه به عنوان غایب
          </Button>
        </div>
      </div>

      {/* Attendees Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold">
              <tr>
                <th className="py-3 px-4">ردیف</th>
                <th className="py-3 px-4">مشخصات دانش‌پژوه</th>
                <th className="py-3 px-4">تماس / ایمیل</th>
                <th className="py-3 px-4 text-center">وضعیت در جلسه {selectedSession}</th>
                <th className="py-3 px-4">یادداشت مدیر یا مدرس</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
                    در حال بارگذاری لیست دانش‌پژوهان...
                  </td>
                </tr>
              ) : filteredAttendees.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    هیچ دانش‌پژوهی با این مشخصات یافت نشد.
                  </td>
                </tr>
              ) : (
                filteredAttendees.map((att, idx) => (
                  <tr key={att.userId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-mono text-slate-400 font-bold">{idx + 1}</td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-navy dark:text-white">{att.userName}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{att.userId}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-600 dark:text-slate-300 font-mono">{att.userPhone || '—'}</div>
                      <div className="text-[10px] text-slate-400">{att.userEmail || '—'}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(att.userId, 'present')}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition-all ${
                            att.status === 'present'
                              ? 'bg-emerald-500 text-white shadow-sm ring-1 ring-emerald-600'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-emerald-50 hover:text-emerald-700'
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          حاضر
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStatusChange(att.userId, 'absent')}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition-all ${
                            att.status === 'absent'
                              ? 'bg-rose-500 text-white shadow-sm ring-1 ring-rose-600'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-rose-50 hover:text-rose-700'
                          }`}
                        >
                          <XCircle className="h-3 w-3" />
                          غایب
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStatusChange(att.userId, 'excused')}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition-all ${
                            att.status === 'excused'
                              ? 'bg-amber-500 text-white shadow-sm ring-1 ring-amber-600'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-amber-50 hover:text-amber-700'
                          }`}
                        >
                          <Clock className="h-3 w-3" />
                          موجه
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Input
                        value={att.notes}
                        onChange={(e) => handleNotesChange(att.userId, e.target.value)}
                        placeholder="ثبت یادداشت یا ارزیابی..."
                        className="h-8 text-[11px] bg-slate-50 dark:bg-slate-950 max-w-xs"
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
