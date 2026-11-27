import { apiFetch } from '@/lib/api'
import React, { useState } from 'react'
import {
  Calendar,
  MapPin,
  Link as LinkIcon,
  Bell,
  Clock,
  Radio,
  ExternalLink,
  ShieldAlert,
  Send,
  CheckCircle2,
  Users,
  Sparkles,
  Edit,
  Save,
  X,
  Layers,
  Monitor
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import type { ManagedCourse } from '@/lib/content'

interface EventManagerProps {
  courses: ManagedCourse[]
  onRefresh: () => void
  onSelectEventForFiles?: (courseId: string) => void
}

export function EventManager({ courses, onRefresh, onSelectEventForFiles }: EventManagerProps) {
  const [selectedEvent, setSelectedEvent] = useState<ManagedCourse | null>(null)
  const [isReleasingLink, setIsReleasingLink] = useState(false)
  const [isSendingReminder, setIsSendingReminder] = useState(false)
  const [isSavingLocation, setIsSavingLocation] = useState(false)

  // Link release modal / form
  const [releaseUrl, setReleaseUrl] = useState('')
  const [releaseNotes, setReleaseNotes] = useState('لینک ورود اختصاصی به جلسه آنلاین ۳ ساعت قبل از وبینار فعال شد.')

  // Location edit modal / form
  const [addressInput, setAddressInput] = useState('')
  const [locationNotesInput, setLocationNotesInput] = useState('')
  const [platformInput, setPlatformInput] = useState('')

  // Today reminder modal / form
  const [reminderHour, setReminderHour] = useState('۱۷:۰۰')
  const [customReminderMsg, setCustomReminderMsg] = useState('')

  const handleOpenReleaseModal = (course: ManagedCourse) => {
    setSelectedEvent(course)
    setReleaseUrl(course.onlineAccessUrl || '')
    setReleaseNotes(course.releaseTimingNotes || 'لینک ورود اختصاصی به جلسه آنلاین ۳ ساعت قبل از وبینار فعال شد.')
  }

  const handleOpenLocationModal = (course: ManagedCourse) => {
    setSelectedEvent(course)
    setAddressInput(course.physicalAddress || '')
    setLocationNotesInput(course.locationNotes || '')
    setPlatformInput(course.onlinePlatform || 'اسکای‌روم (Skyroom)')
  }

  const handleOpenReminderModal = (course: ManagedCourse) => {
    setSelectedEvent(course)
    setReminderHour('۱۷:۰۰')
    setCustomReminderMsg(
      `کاربر گرامی، رویداد «${course.title}» امروز برگزار می‌شود. لطفاً برنامه زمانی، پلتفرم و فایل‌های تکمیلی را در پنل کاربری بررسی فرمایید.`
    )
  }

  // Submit Link Release
  const handleConfirmReleaseLink = async () => {
    if (!selectedEvent) return
    if (!releaseUrl.trim()) {
      toast.error('لطفاً آدرس اینترنتی جلسه (URL) را وارد کنید.')
      return
    }

    setIsReleasingLink(true)
    try {
      const res = await apiFetch(`/api/admin/events/${selectedEvent.id}/release-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          onlineAccessUrl: releaseUrl.trim(),
          notes: releaseNotes.trim()
        })
      })

      const data = await res.json()
      if (res.ok) {
        toast.success('لینک جلسه آنلاین با موفقیت منتشر و به اطلاع تمامی کاربران رسید!')
        setSelectedEvent(null)
        onRefresh()
      } else {
        toast.error(data.error || 'خطا در انتشار لینک جلسه')
      }
    } catch {
      toast.error('خطای شبکه در ارسال درخواست')
    } finally {
      setIsReleasingLink(false)
    }
  }

  // Submit Location Update
  const handleConfirmLocationUpdate = async () => {
    if (!selectedEvent) return
    setIsSavingLocation(true)
    try {
      const res = await apiFetch(`/api/admin/events/${selectedEvent.id}/location`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          physicalAddress: addressInput.trim(),
          locationNotes: locationNotesInput.trim(),
          onlinePlatform: platformInput.trim()
        })
      })

      if (res.ok) {
        toast.success('مکان و آدرس برگزاری به‌روزرسانی شد و پیامک/نوتیفیکیشن برای کاربران ارسال گردید.')
        setSelectedEvent(null)
        onRefresh()
      } else {
        toast.error('خطا در به‌روزرسانی مکان')
      }
    } catch {
      toast.error('خطای شبکه')
    } finally {
      setIsSavingLocation(false)
    }
  }

  // Submit Today's Reminder
  const handleConfirmReminder = async () => {
    if (!selectedEvent) return
    setIsSendingReminder(true)
    try {
      const res = await apiFetch(`/api/admin/events/${selectedEvent.id}/send-reminder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventHour: reminderHour,
          customMessage: customReminderMsg
        })
      })

      if (res.ok) {
        toast.success('یادآوری رویداد امروز با موفقیت برای شرکت‌کنندگان ثبت‌نام‌شده ارسال شد.')
        setSelectedEvent(null)
      } else {
        toast.error('خطا در ارسال یادآوری')
      }
    } catch {
      toast.error('خطای شبکه')
    } finally {
      setIsSendingReminder(false)
    }
  }

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 text-white shadow-md">
              <Radio className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-navy dark:text-white">
                مدیریت برگزاری رویدادها، لینک جلسات و یادآوری‌ها
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                کنترل اختصاصی فرمت‌های آنلاین، حضوری و هیبرید، انتشار لینک جلسه ۳ ساعت قبل از رویداد، به‌روزرسانی آدرس و ارسال یادآوری امروز
              </p>
            </div>
          </div>

          <Button variant="outline" size="sm" onClick={onRefresh} className="gap-1.5 text-xs font-bold">
            به‌روزرسانی
          </Button>
        </div>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {courses.map((course) => {
          const isOnline = course.deliveryFormat === 'online' || !course.deliveryFormat
          const isPhysical = course.deliveryFormat === 'physical'
          const isHybrid = course.deliveryFormat === 'hybrid'
          const filesCount = course.sessionFiles?.length || 0

          return (
            <div
              key={course.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                {/* Format Badges */}
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <span
                    className={`rounded-md px-2.5 py-0.5 text-xs font-bold ${
                      isOnline
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                        : isPhysical
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
                    }`}
                  >
                    {isOnline ? '🌐 آنلاین' : isPhysical ? '🏢 حضوری' : '⚡ هیبرید (حضوری + آنلاین)'}
                  </span>

                  <span className="text-[11px] font-mono text-slate-400">شناسه: {course.id}</span>
                </div>

                <h3 className="mt-3 text-base font-extrabold text-navy dark:text-white leading-7">
                  {course.title}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{course.description}</p>

                {/* Details Section */}
                <div className="mt-4 space-y-2.5 rounded-xl bg-slate-50 p-3.5 text-xs dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                  {/* Online Platform & Link Status */}
                  {(isOnline || isHybrid) && (
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-slate-500 flex items-center gap-1">
                        <Monitor className="h-3.5 w-3.5 text-primary" />
                        پلتفرم جلسه:
                      </span>
                      <span className="font-bold text-navy dark:text-white">
                        {course.onlinePlatform || 'اسکای‌روم (Skyroom)'}
                      </span>
                    </div>
                  )}

                  {(isOnline || isHybrid) && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 flex items-center gap-1">
                        <LinkIcon className="h-3.5 w-3.5 text-primary" />
                        وضعیت لینک ورود:
                      </span>
                      {course.onlineLinkReleased ? (
                        <span className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          منتشر شده برای شرکت‌کنندگان
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                          <Clock className="h-3.5 w-3.5" />
                          در انتظار انتشار (۳ ساعت قبل)
                        </span>
                      )}
                    </div>
                  )}

                  {/* Physical Location */}
                  {(isPhysical || isHybrid) && (
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-slate-500 flex items-center gap-1 shrink-0">
                        <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                        مکان برگزاری:
                      </span>
                      <span className="text-left font-medium text-slate-700 dark:text-slate-300 text-[11px] leading-5">
                        {course.physicalAddress || 'هنوز آدرس نهایی تعیین نشده است (در حال نهایی‌سازی)'}
                      </span>
                    </div>
                  )}

                  {/* Files / Pamphlets Count */}
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                    <span className="text-slate-500">فایل‌ها و کتابچه‌های جلسات:</span>
                    <span className="font-mono font-bold text-primary">
                      {filesCount > 0 ? `${filesCount} فایل ضمیمه شده` : 'هنوز فایلی ثبت نشده'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {/* Link Release Button (For Online / Hybrid) */}
                  {(isOnline || isHybrid) && (
                    <Button
                      size="sm"
                      onClick={() => handleOpenReleaseModal(course)}
                      className={`gap-1.5 text-xs font-bold ${
                        course.onlineLinkReleased
                          ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
                          : 'bg-primary text-white hover:bg-primary/90 shadow'
                      }`}
                    >
                      <LinkIcon className="h-3.5 w-3.5" />
                      {course.onlineLinkReleased ? 'ویرایش لینک جلسه' : '🔓 انتشار لینک ورود'}
                    </Button>
                  )}

                  {/* Location Update Button (For Physical / Hybrid) */}
                  {(isPhysical || isHybrid) && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleOpenLocationModal(course)}
                      className="gap-1.5 text-xs font-bold"
                    >
                      <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                      به‌روزرسانی مکان
                    </Button>
                  )}

                  {/* Today's Reminder */}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleOpenReminderModal(course)}
                    className="gap-1.5 text-xs font-bold text-amber-700 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/20"
                  >
                    <Bell className="h-3.5 w-3.5" />
                    یادآوری امروز
                  </Button>
                </div>

                {onSelectEventForFiles && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onSelectEventForFiles(course.id)}
                    className="text-xs font-bold text-primary hover:text-primary/90"
                  >
                    مدیریت جزوات جلسات →
                  </Button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* MODAL 1: Release Online Meeting Link */}
      {selectedEvent && releaseUrl !== undefined && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 border dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-navy dark:text-white flex items-center gap-2">
                <LinkIcon className="h-5 w-5 text-primary" />
                انتشار لینک ورود به کلاس آنلاین
              </h3>
              <button
                onClick={() => setSelectedEvent(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <p className="text-muted-foreground leading-6">
                شما در حال انتشار لینک ورود برای رویداد{' '}
                <b className="text-navy dark:text-white">«{selectedEvent.title}»</b> هستید. این اقدام بلافاصله
                نوتیفیکیشن پرسرعت و پیام در پنل کاربری برای تمام افراد ثبت‌نام‌شده ارسال خواهد کرد.
              </p>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  آدرس جلسه آنلاین (Skyroom / Adobe Connect / Google Meet):
                </label>
                <Input
                  dir="ltr"
                  value={releaseUrl}
                  onChange={(e) => setReleaseUrl(e.target.value)}
                  placeholder="https://www.skyroom.online/ch/bionova/workshop"
                  className="font-mono text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  پیام و راهنمای ورود به شرکت‌کنندگان:
                </label>
                <Textarea
                  value={releaseNotes}
                  onChange={(e) => setReleaseNotes(e.target.value)}
                  rows={3}
                  className="text-xs"
                />
              </div>

              <div className="rounded-xl bg-amber-50 p-3 text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                <p className="font-bold flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  قاعده ۳ ساعت قبل از رویداد:
                </p>
                <p className="mt-1 text-[11px] leading-5">
                  معمولاً لینک ورود ۳ ساعت پیش از شروع وبینار منتشر می‌گردد تا از اشتراک‌گذاری عمومی و غیرمجاز
                  جلوگیری شود.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
              <Button variant="outline" size="sm" onClick={() => setSelectedEvent(null)}>
                انصراف
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmReleaseLink}
                disabled={isReleasingLink}
                className="gap-2 bg-emerald-600 font-extrabold text-white hover:bg-emerald-700"
              >
                {isReleasingLink ? 'در حال ارسال و انتشار...' : 'تأیید و انتشار عمومی برای دانشجویان'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Location & Venue Update */}
      {selectedEvent && addressInput !== undefined && addressInput !== '' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 border dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-navy dark:text-white flex items-center gap-2">
                <MapPin className="h-5 w-5 text-emerald-600" />
                به‌روزرسانی نشانی سالن و مکان برگزاری
              </h3>
              <button
                onClick={() => setSelectedEvent(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <p className="text-muted-foreground leading-6">
                به‌روزرسانی نشانی دقیق برای رویداد{' '}
                <b className="text-navy dark:text-white">«{selectedEvent.title}»</b>. ثبت این فرم به‌طور خودکار
                پیامک و اطلاعیه تغییر مکان را برای دانشجویان ثبت‌نام‌شده ارسال می‌کند.
              </p>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  آدرس کامل محل برگزاری (شهر، دانشگاه، سالن همایش):
                </label>
                <Textarea
                  value={addressInput}
                  onChange={(e) => setAddressInput(e.target.value)}
                  placeholder="نام شهر و نشانی محل برگزاری..."
                  rows={3}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  نکات ورود به سالن (مدارک شناسایی، پارکینگ، درب ورودی):
                </label>
                <Input
                  value={locationNotesInput}
                  onChange={(e) => setLocationNotesInput(e.target.value)}
                  placeholder="همراه داشتن کارت دانشجویی الزامی است..."
                  className="text-xs"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
              <Button variant="outline" size="sm" onClick={() => setSelectedEvent(null)}>
                انصراف
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmLocationUpdate}
                disabled={isSavingLocation}
                className="gap-2 bg-navy font-extrabold text-white hover:bg-navy/90"
              >
                {isSavingLocation ? 'در حال ذخیره...' : 'ذخیره و اطلاع‌رسانی به ثبت‌نام‌کنندگان'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Send Today's Reminder */}
      {selectedEvent && customReminderMsg !== '' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 border dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-navy dark:text-white flex items-center gap-2">
                <Bell className="h-5 w-5 text-amber-500" />
                ارسال یادآوری روز برگزاری رویداد (Today's Reminder)
              </h3>
              <button
                onClick={() => setSelectedEvent(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <p className="text-muted-foreground leading-6">
                این پیام به عنوان هشدار فوری برای یادآوری شروع جلسه به تمامی شرکت‌کنندگان رویداد{' '}
                <b className="text-navy dark:text-white">«{selectedEvent.title}»</b> ارسال می‌گردد.
              </p>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  ساعت شروع جلسه امروز:
                </label>
                <Input
                  value={reminderHour}
                  onChange={(e) => setReminderHour(e.target.value)}
                  placeholder="۱۷:۰۰"
                  className="font-mono text-xs w-36"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">متن پیام یادآوری:</label>
                <Textarea
                  value={customReminderMsg}
                  onChange={(e) => setCustomReminderMsg(e.target.value)}
                  rows={4}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
              <Button variant="outline" size="sm" onClick={() => setSelectedEvent(null)}>
                انصراف
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmReminder}
                disabled={isSendingReminder}
                className="gap-2 bg-amber-600 font-extrabold text-white hover:bg-amber-700 shadow"
              >
                {isSendingReminder ? 'در حال ارسال پیام...' : 'ارسال فوری یادآوری به شرکت‌کنندگان'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
