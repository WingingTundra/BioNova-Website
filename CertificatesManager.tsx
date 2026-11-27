import {AssetUpload} from '@/components/AssetUpload'
import { apiFetch } from '@/lib/api'
import { useState, useEffect } from 'react'
import {
  Award,
  FileCheck,
  Plus,
  Trash2,
  ExternalLink,
  Download,
  Search,
  Filter,
  CheckCircle,
  FileText,
  RefreshCw,
  Sparkles
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useContent } from '@/context/ContentContext'
import { toast } from 'sonner'

export function CertificatesManager() {
  const { content } = useContent()
  const courses = content.courses || []

  const [certificates, setCertificates] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [issuing, setIssuing] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  // Form State
  const [form, setForm] = useState({
    courseId: courses[0]?.id || '',
    userId: '',
    title: 'گواهی‌نامه پایان‌دوره و مهارت‌آموزی تخصصی',
    docType: 'certificate' as 'certificate' | 'transcript',
    fileUrl: '',
    fileName: 'BioNOVA_Certificate_Official.pdf',
    fileSize: '1.4 MB',
    issuedBy: 'شورای علمی و آموزشی بایونوا'
  })

  const loadData = async () => {
    setLoading(true)
    try {
      const [certsRes, usersRes] = await Promise.all([
        apiFetch('/api/admin/certificates'),
        apiFetch('/api/admin/users')
      ])
      const certsData = await certsRes.json()
      const usersData = await usersRes.json()

      if (Array.isArray(certsData)) setCertificates(certsData)
      if (Array.isArray(usersData)) {
        setUsers(usersData)
        if (usersData.length > 0 && !form.userId) {
          setForm((prev) => ({ ...prev, userId: usersData[0].id }))
        }
      }
    } catch (err: any) {
      toast.error('خطا در بارگذاری مدارک: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.courseId || !form.userId || !form.title || !form.fileUrl) {
      toast.error('لطفاً تمامی فیلدهای الزامی را تکمیل کنید.')
      return
    }

    setIssuing(true)
    try {
      const res = await apiFetch('/api/admin/certificates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'خطا در صدور مدرک')

      toast.success('مدرک رسمی صادر شد و به پنل کاربر ارسال گردید.')
      setCertificates((prev) => [data.certificate, ...prev])
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setIssuing(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('آیا از ابطال و حذف این مدرک اطمینان دارید؟')) return
    try {
      const res = await apiFetch(`/api/admin/certificates/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('خطا در حذف مدرک')
      setCertificates((prev) => prev.filter((c) => c.id !== id))
      toast.success('مدرک با موفقیت ابطال و از بایگانی حذف شد.')
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  const filteredCerts = certificates.filter(
    (c) =>
      c.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.courseTitle?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-black text-navy dark:text-white flex items-center gap-2">
            <Award className="h-6 w-6 text-primary" />
            مدیریت صدور گواهی‌نامه‌ها و کارنامه‌های رسمی
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            صدور خودکار مدارک پایان دوره، کارنامه‌های تحلیلی و دسترسی اختصاصی کاربران با کد رهگیری
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={loadData}
          disabled={loading}
          className="text-xs self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ml-1.5 ${loading ? 'animate-spin' : ''}`} />
          به‌روزرسانی فهرست
        </Button>
      </div>

      {/* Issue Form */}
      <div className="bg-slate-50 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-2 mb-4 font-bold text-sm text-navy dark:text-white">
          <Sparkles className="h-4 w-4 text-amber-500" />
          <span>صدور مدرک / کارنامه جدید برای دانش‌پژوه</span>
        </div>

        <form onSubmit={handleIssue} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              دوره آموزشی مربوطه:
            </label>
            <select
              value={form.courseId}
              onChange={(e) => setForm({ ...form, courseId: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-navy dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              کاربر دریافت‌کننده:
            </label>
            <select
              value={form.userId}
              onChange={(e) => setForm({ ...form, userId: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-navy dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email || u.phone})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              نوع سند:
            </label>
            <select
              value={form.docType}
              onChange={(e) => setForm({ ...form, docType: e.target.value as any })}
              className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-navy dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="certificate">گواهی‌نامه رسمی پایان دوره (Certificate)</option>
              <option value="transcript">کارنامه نمرات و ارزیابی تحلیلی (Transcript)</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              عنوان مدرک یا گواهی:
            </label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="مثال: گواهی‌نامه قبولی در دوره پیشرفته سرچ و سنتز مقالات"
              className="h-10 text-xs bg-white dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              صادرکننده رسمی / امضاکننده:
            </label>
            <Input
              value={form.issuedBy}
              onChange={(e) => setForm({ ...form, issuedBy: e.target.value })}
              placeholder="شورای علمی و آموزشی بایونوا"
              className="h-10 text-xs bg-white dark:bg-slate-950"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              فایل گواهی PDF روی سرور:
            </label>
            <AssetUpload accept=".pdf" onUploaded={file=>setForm({...form,fileUrl:file.url})}/><Input
              readOnly value={form.fileUrl}
              onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
              placeholder="ابتدا PDF را آپلود کنید"
              className="h-10 text-xs bg-white dark:bg-slate-950 font-mono"
            />
          </div>

          <div className="flex items-end">
            <Button
              type="submit"
              disabled={issuing}
              className="w-full h-10 text-xs bg-primary text-white hover:bg-primary/90"
            >
              <FileCheck className={`h-4 w-4 ml-1.5 ${issuing ? 'animate-spin' : ''}`} />
              {issuing ? 'در حال صدور...' : 'ثبت و صدور مدرک'}
            </Button>
          </div>
        </form>
      </div>

      {/* Search and List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="text-xs font-bold text-navy dark:text-white">
            مدارک و گواهی‌نامه‌های صادر شده ({certificates.length} سند)
          </div>
          <div className="relative w-64">
            <Search className="absolute right-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="جستجو در مدارک..."
              className="h-8 pr-8 text-xs bg-white dark:bg-slate-900"
            />
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold">
                <tr>
                  <th className="py-3 px-4">عنوان سند</th>
                  <th className="py-3 px-4">دانش‌پژوه دریافت‌کننده</th>
                  <th className="py-3 px-4">دوره آموزشی</th>
                  <th className="py-3 px-4 text-center">نوع سند</th>
                  <th className="py-3 px-4">تاریخ صدور</th>
                  <th className="py-3 px-4 text-center">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredCerts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      هیچ مدرکی در این بخش ثبت نشده است.
                    </td>
                  </tr>
                ) : (
                  filteredCerts.map((cert) => (
                    <tr key={cert.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4">
                        <div className="font-bold text-navy dark:text-white flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5 text-primary" />
                          {cert.title}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">{cert.fileName || 'document.pdf'}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">{cert.userName}</div>
                        <div className="text-[10px] text-slate-400">{cert.userEmail || cert.userId}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{cert.courseTitle}</td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                            cert.docType === 'transcript'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
                              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                          }`}
                        >
                          {cert.docType === 'transcript' ? 'کارنامه تحلیلی' : 'گواهی رسمی'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                        {new Date(cert.issuedAt).toLocaleDateString('fa-IR')}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <a
                            href={cert.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1 rounded text-slate-500 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="مشاهده و دانلود"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDelete(cert.id)}
                            className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                            title="ابطال و حذف مدرک"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
