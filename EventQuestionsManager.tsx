import { apiFetch } from '@/lib/api'
import { useState, useEffect } from 'react'
import {
  HelpCircle,
  MessageCircle,
  Send,
  CheckCircle2,
  Share2,
  RefreshCw,
  Search,
  Filter,
  Eye,
  User
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'

export function EventQuestionsManager() {
  const { user } = useAuth()
  const [questions, setQuestions] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedQ, setSelectedQ] = useState<any | null>(null)
  const [answerText, setAnswerText] = useState('')
  const [isPublicFaq, setIsPublicFaq] = useState(true)
  const [answering, setAnswering] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const loadQuestions = async () => {
    setLoading(true)
    try {
      const res = await apiFetch('/api/admin/events/questions')
      const data = await res.json()
      if (Array.isArray(data)) {
        setQuestions(data)
        if (selectedQ) {
          const updated = data.find((q: any) => q.id === selectedQ.id)
          if (updated) setSelectedQ(updated)
        }
      }
    } catch (err: any) {
      toast.error('خطا در دریافت سوالات رویدادها: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadQuestions()
  }, [])

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedQ || !answerText.trim()) return

    setAnswering(true)
    try {
      const res = await apiFetch(`/api/admin/events/questions/${selectedQ.id}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answer: answerText.trim(),
          isPublicFaq,
          answeredBy: user?.name || 'کمیته علمی بایونوا'
        })
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'خطا در ثبت پاسخ')

      toast.success('پاسخ ثبت گردید و برای دانش‌پژوه ارسال شد.')
      setSelectedQ(data.question)
      setAnswerText('')
      loadQuestions()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setAnswering(false)
    }
  }

  const filteredQuestions = questions.filter(
    (q) =>
      q.question?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.eventTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.userName?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-black text-navy dark:text-white flex items-center gap-2">
            <HelpCircle className="h-6 w-6 text-primary" />
            پرسش‌های ارسالی دانش‌پژوهان پیرامون رویدادهای زنده
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            بررسی سوالات ثبت‌شده در صفحه دوره‌ها، پاسخ‌گویی استادها و انتشار در قالب پرسش‌وپاسخ متداول (FAQ)
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={loadQuestions}
          disabled={loading}
          className="text-xs"
        >
          <RefreshCw className={`h-3.5 w-3.5 ml-1.5 ${loading ? 'animate-spin' : ''}`} />
          به‌روزرسانی
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Questions list */}
        <div className="lg:col-span-5 space-y-3">
          <div className="relative">
            <Search className="absolute right-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="جستجو در سوالات و دوره‌ها..."
              className="h-9 pr-8 text-xs bg-white dark:bg-slate-900"
            />
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {filteredQuestions.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs border border-dashed rounded-xl p-6">
                هیچ سوالی یافت نشد.
              </div>
            ) : (
              filteredQuestions.map((q) => {
                const isSelected = selectedQ?.id === q.id
                return (
                  <div
                    key={q.id}
                    onClick={() => {
                      setSelectedQ(q)
                      setAnswerText(q.answer || '')
                      setIsPublicFaq(q.isPublicFaq ?? true)
                    }}
                    className={`p-3.5 rounded-xl border text-right cursor-pointer transition-all ${
                      isSelected
                        ? 'border-primary bg-primary/5 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] text-primary font-bold">{q.eventTitle}</span>
                      <span
                        className={`text-[9px] px-2 py-0.5 rounded font-bold ${
                          q.status === 'answered'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                        }`}
                      >
                        {q.status === 'answered' ? 'پاسخ داده شده ✓' : 'در انتظار پاسخ'}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-navy dark:text-white line-clamp-2 my-1">
                      {q.question}
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>پرسنده: {q.userName}</span>
                      <span className="font-mono">{new Date(q.createdAt).toLocaleDateString('fa-IR')}</span>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Question Details & Answer Composer */}
        <div className="lg:col-span-7">
          {selectedQ ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <span className="text-xs text-primary font-bold">دوره: {selectedQ.eventTitle}</span>
                <div className="text-sm font-bold text-navy dark:text-white mt-1 leading-relaxed bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  «{selectedQ.question}»
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500 mt-2">
                  <span>نام دانش‌پژوه: {selectedQ.userName}</span>
                  {selectedQ.userEmail && <span>ایمیل: {selectedQ.userEmail}</span>}
                </div>
              </div>

              {selectedQ.answer && (
                <div className="bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 p-3.5 rounded-xl text-xs space-y-1">
                  <div className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center justify-between">
                    <span>پاسخ فعلی ثبت‌شده:</span>
                    <span className="text-[10px] opacity-75 font-normal">
                      توسط {selectedQ.answeredBy}
                    </span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                    {selectedQ.answer}
                  </p>
                </div>
              )}

              {/* Form to submit or update reply */}
              <form onSubmit={handleReply} className="space-y-3 pt-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {selectedQ.answer ? 'ویرایش یا به‌روزرسانی پاسخ استادها:' : 'پاسخ تخصصی استاد / پشتیبان:'}
                </label>
                <Textarea
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  placeholder="پاسخ کامل، علمی و شفاف خود را درج کنید..."
                  rows={4}
                  className="text-xs bg-slate-50 dark:bg-slate-950"
                />

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={isPublicFaq}
                      onChange={(e) => setIsPublicFaq(e.target.checked)}
                      className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4"
                    />
                    <span>انتشار به عنوان سوال متداول عمومی (FAQ) در صفحه رویداد</span>
                  </label>

                  <Button
                    type="submit"
                    disabled={answering || !answerText.trim()}
                    className="text-xs bg-primary text-white hover:bg-primary/90"
                  >
                    <Send className={`h-3.5 w-3.5 ml-1.5 ${answering ? 'animate-spin' : ''}`} />
                    {answering ? 'در حال ثبت...' : 'ثبت و ارسال پاسخ'}
                  </Button>
                </div>
              </form>
            </div>
          ) : (
            <div className="h-full min-h-[300px] flex flex-col items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 text-xs p-8 text-center">
              <HelpCircle className="h-10 w-10 mb-2 text-slate-300 dark:text-slate-600" />
              برای مشاهده جزئیات سوال و ارسال پاسخ، یکی از پرسش‌ها را انتخاب کنید.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
