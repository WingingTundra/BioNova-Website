import {AutomaticSmsPanel} from './AutomaticSmsPanel'
import {ArchiveButton} from './ArchiveControls'
import {apiJson} from '@/lib/api'
import {useRef} from 'react'
import { apiFetch } from '@/lib/api'
import { useState, useEffect } from 'react'
import {
  Smartphone,
  Send,
  Users,
  AlertTriangle,
  History,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  Info,
  Layers,
  FileText
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useContent } from '@/context/ContentContext'
import { analyzeSmsMessage, type SmsAnalysis } from '@/lib/smsEncoding'
import { toast } from 'sonner'

export function SmsMessagingManager() {
  const { content } = useContent()
  const courses = content.courses || []

  const [recipientType, setRecipientType] = useState<'all' | 'course' | 'custom'>('course')
  const [selectedCourseId, setSelectedCourseId] = useState<string>(courses[0]?.id || '')
  const [customPhone, setCustomPhone] = useState('')
  const [channel, setChannel] = useState<'sms' | 'notification' | 'both'>('sms')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [history, setHistory] = useState<any[]>([])
  const [loadingHistory, setLoadingHistory] = useState(false)

  const requestRef=useRef({signature:'',id:''})
  const [automatic,setAutomatic]=useState(false)
  const [gateway,setGateway]=useState<any>(null)
  useEffect(()=>{apiJson('/api/admin/messages/status').then(setGateway).catch(()=>setGateway({enabled:false}))},[])
  const analysis: SmsAnalysis = analyzeSmsMessage(message)

  const loadHistory = async () => {
    setLoadingHistory(true)
    try {
      const res = await apiFetch('/api/admin/messages/history')
      const data = await res.json()
      if (Array.isArray(data)) setHistory(data)
    } catch (err: any) {
      console.error(err)
    } finally {
      setLoadingHistory(false)
    }
  }

  useEffect(() => {
    loadHistory()
  }, [])

  const handleTemplate = (tmplText: string) => {
    setMessage(tmplText)
  }

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim()) {
      toast.error('متن پیام الزامی است.')
      return
    }

    if (channel !== 'notification' && analysis.segmentCount>5) {
      toast.error('پیامک باید حداکثر پنج بخش باشد.')
      return
    }

    if((channel!=='notification'||automatic)&&!confirm('ارسال پیامک از اعتبار ملی‌پیامک هزینه دارد. مخاطبان انتخاب‌شده و متن را بررسی کرده‌اید و ارسال شود؟'))return
    const signature=JSON.stringify({recipientType,selectedCourseId,customPhone,channel,message:message.trim()})
    if(requestRef.current.signature!==signature)requestRef.current={signature,id:crypto.randomUUID()}
    setSending(true)
    try {
      const res = await apiFetch('/api/admin/messages/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId:requestRef.current.id,confirmSms:channel!=='notification'||automatic,
          recipientType,
          courseId: recipientType === 'course' ? selectedCourseId : undefined,
          recipientPhone: recipientType === 'custom' ? customPhone : undefined,
          channel,
          content: message.trim(),
          dispatchedBy: 'مدیریت ارتباطات و اطلاع‌رسانی'
        })
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'خطا در ارسال پیام')

      if(['pending','unknown'].includes(data.record?.status))toast.warning(data.message);else toast.success(data.message || 'درخواست ثبت شد.')
      setMessage('');requestRef.current={signature:'',id:''}
      loadHistory()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-6 text-right" dir="rtl"><div className="border rounded-xl p-4 text-xs leading-7"><strong>ملی‌پیامک · کنسول جدید</strong><p>{gateway?.enabled?(gateway.mode==='shared'?`تنظیمات ارسال با خط اشتراکی کامل است · الگوی ${Number(gateway.bodyId).toLocaleString('fa-IR')} · ${Number(gateway.argsCount).toLocaleString('fa-IR')} متغیر · حداکثر ۱۰۰ مخاطب`:`تنظیمات پیامک کامل است · خط فرستنده ${gateway.from} · حداکثر ۱۰۰ شماره در هر ارسال`):`ارسال پیامک هنوز فعال نیست. ${gateway?.configurationError||'تنظیمات پیامک را در سرور تکمیل کنید.'} اعلان داخل سایت بدون سرویس پیامک کار می‌کند.`}</p><a href="https://console.melipayamak.com/" target="_blank" rel="noreferrer" className="text-primary underline">کنسول ملی‌پیامک</a></div>
      <AutomaticSmsPanel onEnabled={setAutomatic}/>
      {automatic&&<p className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/20 p-4 text-xs leading-7">ارسال خودکار فعال است؛ انتخاب «اعلان سایت» هم می‌تواند پیامک و هزینه ایجاد کند. انتخاب «پیامک + اعلان» فقط یک‌بار پیامک ارسال می‌کند.</p>}
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-black text-navy dark:text-white flex items-center gap-2">
            <Smartphone className="h-6 w-6 text-primary" />
            سامانه پیام‌رسانی و ارسال پیامک (SMS Gateway)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            اطلاع‌رسانی به دانشجویان دوره‌ها و پیگیری نتیجهٔ درخواست‌های پیامک
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={loadHistory}
          disabled={loadingHistory}
          className="text-xs"
        >
          <RefreshCw className={`h-3.5 w-3.5 ml-1.5 ${loadingHistory ? 'animate-spin' : ''}`} />
          به‌روزرسانی تاریخچه
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Composer Form */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <form onSubmit={handleSend} className="space-y-4">
            {/* Target Audience */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  گروه مخاطبان پیام:
                </label>
                <select
                  value={recipientType}
                  onChange={(e) => setRecipientType(e.target.value as any)}
                  className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-navy dark:text-white focus:ring-2 focus:ring-primary"
                >
                  <option value="course">دانشجویان یک رویداد خاص</option>
                  <option value="all">تمام کاربران ثبت‌نام شده در سایت</option>
                  <option value="custom">شماره موبایل یا مخاطب خاص</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  کانال ارسال پیام:
                </label>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as any)}
                  className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-navy dark:text-white focus:ring-2 focus:ring-primary"
                >
                  <option value="sms">پیامک مخابراتی (SMS)</option>
                  <option value="notification">اعلان درون‌پلتفرمی (In-App)</option>
                  <option value="both">هردو (پیامک + اعلان سایت)</option>
                </select>
              </div>
            </div>

            {recipientType === 'course' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  انتخاب رویداد / دوره آموزشی مقصد:
                </label>
                <select
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-navy dark:text-white focus:ring-2 focus:ring-primary"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {recipientType === 'custom' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  شماره موبایل گیرنده:
                </label>
                <Input
                  value={customPhone}
                  onChange={(e) => setCustomPhone(e.target.value)}
                  placeholder="۰۹۱۵۰۰۰۰۰۰۰"
                  className="h-10 text-xs bg-white dark:bg-slate-950 font-mono"
                  dir="ltr"
                />
              </div>
            )}

            {/* Quick Templates */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  قالب‌های آماده و استاندارد پیامک:
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    handleTemplate(
                      'دانش‌پژوه گرامی، جلسه جدید دوره تا ۳۰ دقیقه دیگر آغاز می‌شود. لینک ورود در داشبورد شما فعال شد: bionova.ir'
                    )
                  }
                  className="px-2.5 py-1 text-[11px] bg-slate-100 dark:bg-slate-800 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
                >
                  شروع وبینار
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleTemplate(
                      'اسلایدهای آموزشی و فایل ضبط شده جلسه در پنل کاربری شما بارگذاری گردید: bionova.ir'
                    )
                  }
                  className="px-2.5 py-1 text-[11px] bg-slate-100 dark:bg-slate-800 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
                >
                  بارگذاری فایل‌ها
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleTemplate(
                      'گواهی‌نامه رسمی پایان دوره صادر گردید. جهت دریافت مدرک خود به بخش مدارک داشبورد بایونوا مراجعه فرمایید.'
                    )
                  }
                  className="px-2.5 py-1 text-[11px] bg-slate-100 dark:bg-slate-800 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
                >
                  صدور گواهی‌نامه
                </button>
              </div>
            </div>

            {/* Message Area */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                متن پیام:
              </label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="متن پیامک یا اطلاعیه خود را بنویسید..."
                rows={4}
                className="text-xs bg-slate-50 dark:bg-slate-950 font-sans"
              />
            </div>

            {gateway?.mode==='shared'&&<p className="text-xs text-muted-foreground leading-7">پیام با متن ثابتِ الگوی تأییدشده ارسال می‌شود و متن بالا در متغیر تنظیم‌شده قرار می‌گیرد. ترتیب متغیرها از تنظیمات سرور خوانده می‌شود. شمارش زیر فقط مربوط به متن واردشده است؛ هزینه و تعداد بخش نهایی شامل متن ثابت الگو و بقیهٔ متغیرها هم می‌شود.</p>}
            {/* Live UCS-2 / GSM-7 Meter */}
            <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-primary" />
                  {gateway?.mode==='shared'?'اندازهٔ متن متغیر اعلان:':'تحلیل مخابراتی پیام:'}
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  {analysis.encoding} ({analysis.isUnicode ? 'یونیکد فارسی' : 'لاتین استاندارد'})
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] text-slate-400">تعداد کاراکتر</div>
                  <div className="font-mono font-bold text-navy dark:text-white mt-0.5">{analysis.charCount}</div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] text-slate-400">تعداد بخش (پارت)</div>
                  <div
                    className={`font-mono font-bold mt-0.5 ${
                      analysis.segmentCount > 3 ? 'text-amber-500' : 'text-primary'
                    }`}
                  >
                    {analysis.segmentCount} پارت
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] text-slate-400">باقیمانده در این پارت</div>
                  <div className="font-mono font-bold text-emerald-600 mt-0.5">
                    {analysis.charsLeftInCurrentSegment}
                  </div>
                </div>
              </div>

              {analysis.warning && (
                <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-[11px]">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                  <span>{analysis.warning}</span>
                </div>
              )}
            </div>

            <Button
              type="submit"
              disabled={sending || !message.trim() || (channel !== 'notification' && (!gateway?.enabled||analysis.segmentCount>5))}
              className="w-full text-xs bg-primary text-white hover:bg-primary/90 h-10"
            >
              <Send className={`h-3.5 w-3.5 ml-1.5 ${sending ? 'animate-spin' : ''}`} />
              {sending ? 'در حال ارسال پیام...' : 'تایید و ارسال نهایی پیام'}
            </Button>
          </form>
        </div>

        {/* History Column */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <span className="font-bold text-xs text-navy dark:text-white flex items-center gap-1.5">
              <History className="h-4 w-4 text-slate-400" />
              تاریخچه پیام‌های ارسالی اخیر
            </span>
            <span className="text-[10px] text-slate-400 font-mono">{history.length} رکورد</span>
          </div>

          <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
            {history.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                هنوز پیامی ارسال نشده است.
              </div>
            ) : (
              history.map((h) => (
                <div
                  key={h.id}
                  className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span className="font-semibold text-primary">
                      {h.channel === 'sms' ? '📱 پیامک' : h.channel === 'both' ? '📲 پیامک + اعلان' : '🔔 اعلان سایت'}
                    </span>
                    <span className="font-mono">{new Date(h.createdAt || h.sentAt).toLocaleDateString('fa-IR')}</span>
                  </div>

                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-[11px]">{h.content}</p><ArchiveButton kind="messages" id={h.id} onDone={loadHistory} label="حذف سابقه"/>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-800 text-[10px] text-slate-500">
                    <span>مخاطب: {h.recipientName || h.target || '—'}</span>
                    <span className="text-emerald-600 flex items-center gap-1 font-semibold">
                      <CheckCircle2 className="h-3 w-3" />
                      {h.status==='simulated'?'ثبت آزمایشی؛ بدون ارسال واقعی':h.status==='pending'?'در انتظار نتیجه؛ کنسول را بررسی کنید':h.status==='unknown'?'نتیجه نامشخص؛ کنسول را بررسی کنید':h.status==='accepted'?`پذیرفته‌شده برای ${h.acceptedCount} شماره`:`اعلان ثبت‌شده برای ${h.deliveredCount??0} عضو`}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
