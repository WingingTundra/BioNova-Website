import {TeamManager} from './TeamManager'
import {ArchiveButton} from './ArchiveControls'
import { apiFetch } from '@/lib/api'
import { useState, useEffect } from 'react'
import {
  Globe,
  Save,
  Users,
  Plus,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Clock,
  Sparkles,
  RefreshCw,
  Image as ImageIcon
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'

export function SiteContentManager() {
  const [activeTab, setActiveTab] = useState<'general' | 'team' | 'messages'>('general')
  const [loading, setLoading] = useState(false)
  const [savingSettings, setSavingSettings] = useState(false)

  // Settings
  const [settings, setSettings] = useState<any>({
    name: 'بایونوا',
    nameEn: 'Bionova Platform',
    tagline: 'خدمات تخصصی آموزش، پژوهش و توسعه زیست‌فناوری و سلامت',
    description: 'شرکت زیست اندیشان پرتو فردا ارائه‌دهنده خدمات تخصصی آموزشی، پژوهشی و منتورینگ در علوم زیستی و پزشکی است.',
    contact: {
      email: 'info@bionova.ir',
      phone: '۰۹۱۵۴۴۸۰۱۴۲',
      address: 'مشهد',
      hours: 'شنبه تا پنجشنبه، ۹ تا ۲۱'
    },
    about: {
      storyLead: 'بایونوا مجموعه‌ای تخصصی در حیطه‌ی خدمات آموزشی و پژوهشی علوم پزشکی است.',
      mission: 'ارتقای سطح علمی و توانمندی پژوهشی دانشجویان علوم پزشکی با متدهای روز بین‌المللی.',
      vision: 'تبدیل شدن به معتبرترین آکادمی تخصصی زیست‌پزشکی و بیوتکنولوژی در منطقه.'
    }
  })

  // Team
  const [teamMembers, setTeamMembers] = useState<any[]>([])
  // Contact messages
  const [messages, setMessages] = useState<any[]>([])

  const loadData = async () => {
    setLoading(true)
    try {
      const [setRes, teamRes, msgRes] = await Promise.all([
        apiFetch('/api/site/settings'),
        apiFetch('/api/cms/team'),
        apiFetch('/api/admin/contact/messages')
      ])

      const setData = await setRes.json()
      const teamData = await teamRes.json()
      const msgData = await msgRes.json()

      if (setData && !setData.error) setSettings(setData)
      if (Array.isArray(teamData)) setTeamMembers(teamData)
      if (Array.isArray(msgData)) setMessages(msgData)
    } catch (err: any) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingSettings(true)
    try {
      const res = await apiFetch('/api/site/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'خطا در ذخیره تنظیمات')

      toast.success('تنظیمات عمومی و اطلاعات تماس سایت با موفقیت به‌روزرسانی شد.')
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSavingSettings(false)
    }
  }

  const handleToggleMessageRead = async (id: string, current: boolean) => {
    try {
      const res = await apiFetch(`/api/admin/contact/messages/${id}/read`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: !current })
      })
      const data = await res.json()
      if (data.success) {
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, isRead: !current } : m)))
      }
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-black text-navy dark:text-white flex items-center gap-2">
            <Globe className="h-6 w-6 text-primary" />
            سیستم مدیریت محتوای سایت (CMS)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            ویرایش متون عمومی، بیانیه‌ها، اطلاعات صفحه تماس با ما، و مدیریت اعضای تیم در صفحه درباره ما
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={loadData}
            disabled={loading}
            className="text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ml-1.5 ${loading ? 'animate-spin' : ''}`} />
            به‌روزرسانی
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('general')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'general'
              ? 'bg-primary text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          تنظیمات عمومی، برند و تماس با ما
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('team')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'team'
              ? 'bg-primary text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          مدیریت اعضای تیم و استادها ({teamMembers.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('messages')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'messages'
              ? 'bg-primary text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          پیام‌های فرم تماس با ما ({messages.length})
        </button>
      </div>

      {/* Tab: General Settings */}
      {activeTab === 'general' && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-navy dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Sparkles className="h-4 w-4 text-primary" />
              هویت برند و شعارهای صفحه نخست
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  نام فارسی مجموعه:
                </label>
                <Input
                  value={settings.name || ''}
                  onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                  className="h-10 text-xs bg-slate-50 dark:bg-slate-950"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  نام انگلیسی (English Brand):
                </label>
                <Input
                  value={settings.nameEn || ''}
                  onChange={(e) => setSettings({ ...settings, nameEn: e.target.value })}
                  className="h-10 text-xs bg-slate-50 dark:bg-slate-950 font-mono"
                  dir="ltr"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  شعار اصلی پلتفرم (Tagline):
                </label>
                <Input
                  value={settings.tagline || ''}
                  onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                  className="h-10 text-xs bg-slate-50 dark:bg-slate-950"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  توضیحات معرفی کوتاه:
                </label>
                <Textarea
                  value={settings.description || ''}
                  onChange={(e) => setSettings({ ...settings, description: e.target.value })}
                  rows={2}
                  className="text-xs bg-slate-50 dark:bg-slate-950"
                />
              </div>
            </div>
          </div>

          {/* Contact Details */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-navy dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Phone className="h-4 w-4 text-emerald-500" />
              اطلاعات تماس و نشانی رسمی (صفحه تماس با ما)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  شماره تماس / پشتیبانی تلفنی:
                </label>
                <Input
                  value={settings.contact?.phone || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, contact: { ...settings.contact, phone: e.target.value } })
                  }
                  className="h-10 text-xs bg-slate-50 dark:bg-slate-950 font-mono"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  ایمیل پشتیبانی:
                </label>
                <Input
                  value={settings.contact?.email || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, contact: { ...settings.contact, email: e.target.value } })
                  }
                  className="h-10 text-xs bg-slate-50 dark:bg-slate-950 font-mono"
                  dir="ltr"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  نشانی فیزیکی دفتر و پردیس سلامت:
                </label>
                <Input
                  value={settings.contact?.address || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, contact: { ...settings.contact, address: e.target.value } })
                  }
                  className="h-10 text-xs bg-slate-50 dark:bg-slate-950"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  ساعات کاری و پاسخ‌گویی:
                </label>
                <Input
                  value={settings.contact?.hours || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, contact: { ...settings.contact, hours: e.target.value } })
                  }
                  className="h-10 text-xs bg-slate-50 dark:bg-slate-950"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={savingSettings}
              className="bg-primary text-white hover:bg-primary/90 text-xs px-6 h-10"
            >
              <Save className={`h-4 w-4 ml-1.5 ${savingSettings ? 'animate-spin' : ''}`} />
              {savingSettings ? 'در حال ذخیره‌سازی...' : 'ذخیره و انتشار تغییرات'}
            </Button>
          </div>
        </form>
      )}

      {activeTab === 'team' && <TeamManager members={teamMembers} onChanged={setTeamMembers}/>}

      {/* Tab: Contact Form Messages */}
      {activeTab === 'messages' && (
        <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold">
                <tr>
                  <th className="py-3 px-4">فرستنده</th>
                  <th className="py-3 px-4">تماس / ایمیل</th>
                  <th className="py-3 px-4">موضوع پیام</th>
                  <th className="py-3 px-4">متن پیام ارسالی</th>
                  <th className="py-3 px-4">تاریخ ارسال</th>
                  <th className="py-3 px-4 text-center">وضعیت / حذف</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {messages.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      هیچ پیامی در این بخش ثبت نشده است.
                    </td>
                  </tr>
                ) : (
                  messages.map((msg) => (
                    <tr
                      key={msg.id}
                      className={msg.isRead ? 'bg-white dark:bg-slate-900' : 'bg-primary/5 font-semibold'}
                    >
                      <td className="py-3 px-4 font-bold text-navy dark:text-white">{msg.name}</td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                        <div>{msg.email}</div>
                        <div>{msg.phone || '—'}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{msg.subject}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400 max-w-sm whitespace-pre-wrap leading-relaxed">
                        {msg.message}
                      </td>
                      <td className="py-3 px-4 text-slate-400 font-mono text-[10px]">
                        {new Date(msg.createdAt).toLocaleDateString('fa-IR')}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleMessageRead(msg.id, msg.isRead)}
                          className="text-[11px] h-7"
                        >
                          {msg.isRead ? 'علامت به عنوان خوانده نشده' : 'خوانده شد ✓'}
                        </Button><ArchiveButton kind="contacts" id={msg.id} onDone={loadData}/>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
