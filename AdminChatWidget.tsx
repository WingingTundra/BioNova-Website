import {compressChatImage,uploadFile} from '@/lib/imageUpload'
import { apiFetch } from '@/lib/api'
import { useState, useEffect, useRef } from 'react'
import {
  ArrowDown,
  MessageCircle,
  Send,
  Trash2,
  Paperclip,
  Image as ImageIcon,
  X,
  RefreshCw,
  Clock,
  Shield,
  Download,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'sonner'

const EMOJIS = ['👍', '❤️', '🔬', '👏', '🚀', '✅']

export function AdminChatWidget() {
  const { user } = useAuth()
  const [messages, setMessages] = useState<any[]>([])
  const [inputText, setInputText] = useState('')
  const [replyTo,setReplyTo]=useState<string|null>(null)
  const [sending, setSending] = useState(false)
  const [attachment, setAttachment] = useState<{
    url: string
    name: string
    type: string
    size: number
  } | null>(null)
  const [showClearModal, setShowClearModal] = useState(false)
  const [clearing, setClearing] = useState(false)
  const [viewingImage, setViewingImage] = useState<string | null>(null)
  const [activeDays, setActiveDays] = useState<number>(15)

  const [uploading,setUploading]=useState(false)
  const imageInputRef=useRef<HTMLInputElement>(null)
  const streamRef=useRef<HTMLDivElement>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const loadChat = async () => {
    try {
      const res = await apiFetch('/api/admin/chat')
      const data = await res.json()
      if (Array.isArray(data)) {
        setMessages(data)
      }
    } catch (err: any) {
      console.error('Failed to load admin chat:', err)
    }
  }

  useEffect(() => {
    loadChat()
    const timer = setInterval(loadChat, 4000)
    return () => clearInterval(timer)
  }, [])

  // Scrolling is exclusively a user action; polling never moves the viewport.
  const handleFileSelect=async(e:React.ChangeEvent<HTMLInputElement>,asImage=false)=>{
    const input=e.target,file=input.files?.[0];if(!file)return
    if(file.size>50*1024*1024){toast.error(asImage?'برای پردازش، تصویر باید کمتر از ۵۰ مگابایت باشد.':'حداکثر حجم فایل اصلی ۵۰ مگابایت است.');input.value='';return}
    setUploading(true)
    try{const selected=asImage?await compressChatImage(file):file;if(selected.size>50*1024*1024)throw Error('حداکثر حجم فایل ارسالی ۵۰ مگابایت است.');const saved=await uploadFile(selected);setAttachment({url:saved.url,name:saved.fileName,type:asImage?'image':'file',size:saved.fileSize})}catch(e:any){toast.error(e.message||'فایل پردازش نشد؛ فرمت تصویر را بررسی کنید.')}finally{setUploading(false);input.value=''}
  }

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if ((!inputText.trim() && !attachment) || sending) return

    setSending(true)
    try {
      const res = await apiFetch('/api/admin/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: inputText.trim(),
          senderId: user?.id || 'admin',
          senderName: user?.name || 'مدیر بایونوا',
          senderRole: user?.role || 'admin',
          senderAvatar: user?.avatarUrl || '',
          attachmentUrl: attachment?.url || null,
          attachmentName: attachment?.name || null,
          attachmentType: attachment?.type || null, replyTo
        })
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'خطا در ارسال پیام')

      setInputText('');setReplyTo(null)
      setAttachment(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      setMessages((prev) => [...prev, data.message])
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSending(false)
    }
  }

  const handleReaction = async (messageId: string, emoji: string) => {
    try {
      const res = await apiFetch(`/api/admin/chat/${messageId}/react`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emoji,
          userId: user?.id || 'admin'
        })
      })
      const data = await res.json()
      if (data.success) {
        setMessages((prev) =>
          prev.map((m) => (m.id === messageId ? { ...m, reactions: data.reactions } : m))
        )
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleDeleteMessage = async (messageId: string) => {
    if(!confirm('این پیام حذف شود؟'))return
    try {
      const res = await apiFetch(`/api/admin/chat/${messageId}`, { method: 'DELETE' })
      if (res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== messageId))
        toast.success('پیام حذف شد.')
      } else {const data=await res.json();toast.error(data.error||'اجازه حذف این پیام را ندارید.')}
    } catch {
      toast.error('خطا در حذف پیام')
    }
  }

  // Clear chat (15 days retention or all)
  const handleClearHistory = async (mode: 'days' | 'all') => {
    setClearing(true)
    try {
      const url =
        mode === 'all'
          ? '/api/admin/chat?clearAll=true'
          : `/api/admin/chat?retentionDays=${activeDays}`

      const res = await apiFetch(url, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'خطا در پاکسازی')

      toast.success(data.message)
      setShowClearModal(false)
      loadChat()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setClearing(false)
    }
  }

  return (
    <div
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col h-[680px] text-right transition-colors"
      dir="rtl"
    >
      {/* Top Header Bar */}
      <div className="bg-slate-50 dark:bg-slate-800/90 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-xs sm:text-sm text-navy dark:text-white flex items-center gap-2">
              کانال ارتباطی و گفت‌وگوی پرسنل بایونوا
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 font-mono">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {messages.length} پیام
              </span>
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              هماهنگی رویدادها، فایل‌های ارسالی سازمانی (حداکثر ۵۰ مگابایت) و ارتباط پرسنل
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={user?.role!=='superadmin'} onClick={() => setShowClearModal(true)}
            className="text-xs text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/40 h-8 px-2.5"
            title="پاکسازی تاریخچه چت جهت کنترل حجم دیتابیس"
          >
            <Trash2 className="h-3.5 w-3.5 ml-1 text-rose-500" />
            <span className="hidden sm:inline">پاکسازی چت</span>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={loadChat}
            className="h-8 w-8 p-0 text-slate-500 hover:text-navy dark:hover:text-white"
            title="تازه‌سازی پیام‌ها"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {messages.some(m=>m.pinnedAt)&&<div className="border-b bg-violet-50 dark:bg-violet-950/30 p-3 space-y-2"><p className="text-xs font-bold">پیام‌های سنجاق‌شده</p>{messages.filter(m=>m.pinnedAt).map(m=><div key={m.id} className="flex gap-2 items-center text-xs"><p className="truncate flex-1">{m.senderName}: {m.message||m.attachmentName}</p><button className="underline min-h-8" onClick={async()=>{await apiFetch(`/api/admin/chat/${m.id}/pin`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pinned:false})});loadChat()}}>برداشتن سنجاق</button></div>)}</div>}
      {/* Messages Stream */}
      <div ref={streamRef} style={{overflowAnchor:'none'}} className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3 bg-slate-50/50 dark:bg-slate-950/60">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 text-xs">
            <MessageCircle className="h-10 w-10 text-slate-300 dark:text-slate-700 mb-2" />
            هنوز پیامی در این گفت‌وگو ارسال نشده است. اولین پیام یا تصویر را به اشتراک بگذارید!
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === user?.id
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group`}
              >
                <div className="flex items-center gap-1.5 mb-1 text-[10px] text-slate-400 font-medium">
                  <span className="font-bold text-slate-700 dark:text-slate-200">{msg.senderName}</span>
                  <span className="bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-1.5 py-0.2 rounded text-[9px]">
                    {msg.senderRole === 'superadmin'
                      ? 'مدیر کل'
                      : msg.senderRole === 'financial_manager'
                      ? 'مدیر مالی'
                      : msg.senderRole === 'event_coordinator'
                      ? 'مسئول رویداد'
                      : 'همکار'}
                  </span>
                  <span className="font-mono text-[9px]">
                    {new Date(msg.timestamp).toLocaleTimeString('fa-IR', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>

                <div
                  className={`relative max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-2.5 text-xs shadow-xs ${
                    isMe
                      ? 'bg-primary text-white rounded-tl-xs'
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-tr-xs'
                  }`}
                >
                  {/* Text Message */}
                  {msg.message && <p className="whitespace-pre-wrap leading-relaxed">{msg.message}</p>}

                  {/* Attachment if present */}
                  {msg.attachmentUrl && (
                    <div className="mt-2 pt-2 border-t border-white/20 dark:border-slate-700/60">
                      {msg.attachmentType === 'image' || msg.attachmentUrl.startsWith('data:image/') ? (
                        <div className="space-y-1">
                          <img
                            src={msg.attachmentUrl}
                            alt={msg.attachmentName || 'تصویر ارسالی'}
                            onClick={() => setViewingImage(msg.attachmentUrl)}
                            className="max-h-48 rounded-lg object-cover cursor-pointer hover:opacity-90 border border-white/30 dark:border-slate-700 transition-opacity"
                          />
                          {msg.attachmentName && (
                            <span className="text-[10px] opacity-80 block truncate font-mono">
                              {msg.attachmentName}
                            </span>
                          )}
                        </div>
                      ) : (
                        <a
                          href={msg.attachmentUrl}
                          download={msg.attachmentName || 'file'}
                          className="flex items-center gap-2 p-2 rounded-lg bg-black/10 dark:bg-white/10 hover:bg-black/20 transition-colors text-[11px]"
                        >
                          <Paperclip className="h-4 w-4 shrink-0" />
                          <span className="truncate flex-1 font-mono">{msg.attachmentName || 'فایل ضمیمه'}</span>
                          <Download className="h-3.5 w-3.5 shrink-0" />
                        </a>
                      )}
                    </div>
                  )}

                  {msg.replyTo&&<blockquote className="border-r-2 pr-2 text-xs opacity-80">{messages.find(m=>m.id===msg.replyTo)?.message?.slice(0,100)||'پیام مرجع حذف شده است'}</blockquote>}{msg.editedAt&&<span className="text-[10px]">ویرایش‌شده</span>}
                  {/* Reactions Display */}
                  {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                    <div className="flex items-center gap-1 mt-1.5 pt-1.5 border-t border-white/20 dark:border-slate-700/60 flex-wrap">
                      {Object.entries(msg.reactions).map(([emoji, uids]: [string, any]) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => handleReaction(msg.id, emoji)}
                          className={`text-[11px] px-1.5 py-0.5 rounded flex items-center gap-1 ${
                            isMe
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span>{emoji}</span>
                          <span className="font-mono font-bold text-[10px]">{uids.length}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Hover Reaction & Delete Controls */}
                  <div className="mt-2 flex flex-wrap items-center gap-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-1.5 py-0.5 shadow-md z-10">
                    <button type="button" className="text-xs px-2 text-slate-700 dark:text-slate-200" onClick={()=>setReplyTo(msg.id)}>پاسخ</button><button type="button" className="text-xs px-2 min-h-8" onClick={async()=>{const r=await apiFetch(`/api/admin/chat/${msg.id}/pin`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pinned:!msg.pinnedAt})});if(r.ok)loadChat();else toast.error('سنجاق کردن پیام انجام نشد.')}}>{msg.pinnedAt?'برداشتن سنجاق':'سنجاق'}</button>{isMe&&<button type="button" className="text-xs px-2 text-slate-700 dark:text-slate-200" onClick={async()=>{const text=prompt('ویرایش پیام',msg.message);if(text===null)return;const r=await apiFetch(`/api/admin/chat/${msg.id}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text})});if(r.ok)loadChat();else toast.error('ویرایش پیام انجام نشد.')}}>ویرایش</button>}{EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => handleReaction(msg.id, emoji)}
                        className="min-h-8 min-w-8 hover:scale-125 transition-transform text-xs"
                      >
                        {emoji}
                      </button>
                    ))}
                    {(isMe || user?.role === 'superadmin') && (
                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(msg.id)}
                        className="text-slate-400 hover:text-rose-500 mr-1 p-0.5"
                        title="حذف این پیام"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
        <div ref={chatEndRef} />
      </div>

      {replyTo&&<div className="p-3 text-xs border">پاسخ به: {messages.find(m=>m.id===replyTo)?.message?.slice(0,100)} <button onClick={()=>setReplyTo(null)}>لغو پاسخ</button></div>}
      {/* Attachment Preview Bar */}
      {attachment && (
        <div className="bg-slate-100 dark:bg-slate-800 p-2.5 px-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 truncate">
            {attachment.type === 'image' ? (
              <img
                src={attachment.url}
                alt="preview"
                className="h-8 w-8 rounded object-cover border border-slate-300 dark:border-slate-600"
              />
            ) : (
              <Paperclip className="h-4 w-4 text-primary" />
            )}
            <div className="truncate">
              <span className="font-bold text-navy dark:text-white truncate block">{attachment.name}</span>
              <span className="text-[10px] text-slate-400 font-mono">
                {Math.round(attachment.size / 1024)} کیلوبایت (حداکثر ۵۰ مگابایت مجاز)
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAttachment(null)}
            className="text-slate-400 hover:text-rose-500 p-1"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between px-4 py-2 border-t"><span className="text-[11px] text-muted-foreground">{uploading?'در حال پردازش و آپلود پیوست…':'تصویر فشرده یا فایل اصلی را انتخاب کنید.'}</span><button type="button" aria-label="رفتن به آخر گفت‌وگو" title="آخرین پیام‌ها" className="rounded-full border bg-primary text-white p-2" onClick={()=>{const el=streamRef.current;if(el)el.scrollTo({top:el.scrollHeight,behavior:'smooth'})}}><ArrowDown className="h-4 w-4"/></button></div>
      {/* Input Composer */}
      <form
        onSubmit={handleSend}
        className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={e=>handleFileSelect(e,false)}
          accept=".png,.jpg,.jpeg,.webp,.gif,.pdf,.doc,.docx,.xlsx,.pptx,.zip,.txt,.csv,.json,.mp3"
          className="hidden"
        />

        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="h-10 w-10 shrink-0 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-primary"
          title="ارسال فایل اصلی بدون فشرده‌سازی (حداکثر ۵۰ مگابایت)"
        >
          <Paperclip className="h-4 w-4" />
        </Button>

        <input ref={imageInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={e=>handleFileSelect(e,true)}/>
        <Button type="button" variant="outline" size="icon" disabled={uploading} aria-label="ارسال تصویر فشرده" title="تصویر با فشرده‌سازی خودکار" onClick={()=>imageInputRef.current?.click()}><ImageIcon className="h-4 w-4"/></Button>
        <Input
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="پیام یا تصمیم اجرایی خود را بنویسید... (Enter برای ارسال)"
          className="h-10 text-xs bg-slate-50 dark:bg-slate-950 flex-1 border-slate-200 dark:border-slate-800"
        />

        <Button
          type="submit"
          disabled={sending || uploading || (!inputText.trim() && !attachment)}
          className="h-10 px-4 bg-primary text-white hover:bg-primary/90 text-xs shrink-0"
        >
          <Send className={`h-3.5 w-3.5 ml-1.5 ${sending ? 'animate-spin' : ''}`} />
          ارسال
        </Button>
      </form>

      {/* Clear Chat Modal */}
      {showClearModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={() => setShowClearModal(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-5 shadow-2xl text-right"
            onClick={(e) => e.stopPropagation()}
            dir="rtl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-3">
              <span className="font-bold text-sm text-navy dark:text-white flex items-center gap-2">
                <Trash2 className="h-4 w-4 text-rose-500" />
                مدیریت حافظه و پاکسازی تاریخچه گفت‌وگوها
              </span>
              <button
                type="button"
                onClick={() => setShowClearModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
              جهت جلوگیری از رشد حجم دیتابیس و حفظ چالاکی پنل مدیریت، می‌توانید پیام‌های قدیمی گفت‌وگو را پاکسازی نمایید:
            </p>

            <div className="space-y-3">
              <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="font-bold text-xs text-navy dark:text-white mb-1">
                  گزینه ۱: پاکسازی پیام‌های قدیمی‌تر از ۱۵ روز (توصیه شده)
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3">
                  تنها گفت‌وگوهای دو هفته اخیر حفظ شده و پیام‌ها و تصاویر قدیمی‌تر از پایگاه داده حذف می‌گردند.
                </p>
                <Button
                  type="button"
                  size="sm"
                  disabled={clearing}
                  onClick={() => handleClearHistory('days')}
                  className="w-full bg-primary text-white hover:bg-primary/90 text-xs h-9"
                >
                  <Clock className="h-3.5 w-3.5 ml-1.5" />
                  {clearing ? 'در حال پاکسازی...' : 'حذف پیام‌های قدیمی‌تر از ۱۵ روز'}
                </Button>
              </div>

              <div className="bg-rose-50/50 dark:bg-rose-950/20 p-3.5 rounded-xl border border-rose-200 dark:border-rose-900/50">
                <div className="font-bold text-xs text-rose-800 dark:text-rose-300 mb-1">
                  گزینه ۲: حذف کامل تمام پیام‌ها (Reset)
                </div>
                <p className="text-[11px] text-rose-700 dark:text-rose-400 mb-3">
                  کل پیام‌ها پاکسازی شده و تاریخچه گفت‌وگو از صفر آغاز می‌شود.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={clearing}
                  onClick={() => {
                    if (confirm('آیا از حذف کامل تمام پیام‌های چت اداری اطمینان دارید؟')) {
                      handleClearHistory('all')
                    }
                  }}
                  className="w-full border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/40 text-xs h-9"
                >
                  <Trash2 className="h-3.5 w-3.5 ml-1.5" />
                  حذف کامل تمام پیام‌ها
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Image Preview Modal */}
      {viewingImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setViewingImage(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-2xl overflow-hidden rounded-2xl bg-white dark:bg-slate-900 p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setViewingImage(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={viewingImage}
              alt="پیوست"
              className="max-h-[75vh] w-auto mx-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  )
}
