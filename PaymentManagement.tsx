import {ArchiveButton} from './ArchiveControls'
import React, { useState } from 'react'
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  Eye,
  ZoomIn,
  X,
  Search,
  Filter,
  RefreshCw,
  Save,
  Check,
  Copy,
  AlertTriangle,
  Clock,
  Sparkles,
  Phone,
  Mail,
  User,
  ArrowUpRight,
  ShieldCheck,
  Banknote
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'

export type PaymentReceipt = {
  trackingCode: string
  payerCardEnd?: string
  payerName?: string
  receiptImageUrl?: string
  submittedAt?: string
}

export type OrderItem = {
  id: string
  userId?: string
  userName?: string
  userEmail?: string
  userPhone?: string
  serviceId?: string
  serviceTitle: string
  amount: number
  status: string
  discountCode?: string | null
  note?: string
  receipt?: PaymentReceipt
  trackingCode?: string
  receiptArchived?: boolean
  createdAt?: string
  verifiedAt?: string
  verifiedBy?: string
  rejectionReason?: string
  rejectedAt?: string
}

export type BankSettings = {
  cardNumber: string
  cardHolder: string
  bankName: string
  sheba?: string
  accountNumber?: string
}

interface PaymentManagementProps {
  canEditBank?: boolean
  orders: OrderItem[]
  onRefresh: () => void
  bankSettings: BankSettings
  onSaveBankSettings: (settings: BankSettings) => Promise<void>
  onVerifyReceipt: (orderId: string, decision: 'approved' | 'rejected', reason?: string) => Promise<void>
}

export function PaymentManagement({
  orders,
  canEditBank=false,
  onRefresh,
  bankSettings,
  onSaveBankSettings,
  onVerifyReceipt
}: PaymentManagementProps) {
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending')
  const [searchQuery, setSearchQuery] = useState('')
  const [viewingImage, setViewingImage] = useState<string | null>(null)
  const [rejectingOrder, setRejectingOrder] = useState<OrderItem | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSavingBank, setIsSavingBank] = useState(false)
  const [copiedCard, setCopiedCard] = useState(false)

  // Local copy of bank settings for editing
  const [editableBank, setEditableBank] = useState<BankSettings>(bankSettings)
  const [showBankEditor, setShowBankEditor] = useState(false)

  // Synchronize editableBank when bankSettings changes
  React.useEffect(() => {
    setEditableBank(bankSettings)
  }, [bankSettings])

  // Filter receipt orders
  const receiptOrders = orders.filter((o) => {
    // Has either explicit receipt object or a card tracking code
    return !o.receiptArchived && Boolean(o.receipt || o.trackingCode)
  })

  // Status counts
  const pendingCount = receiptOrders.filter(
    (o) => o.status === 'در انتظار تأیید رسید' || o.status === 'در حال بررسی'
  ).length

  const approvedCount = receiptOrders.filter(
    (o) => o.status === 'تأیید و پرداخت شد' || o.status === 'تکمیل شده'
  ).length

  const rejectedCount = receiptOrders.filter(
    (o) => o.status === 'نیازمند اصلاح یا رد شده'
  ).length

  const totalVolumeApproved = receiptOrders
    .filter((o) => o.status === 'تأیید و پرداخت شد' || o.status === 'تکمیل شده')
    .reduce((sum, o) => sum + (Number(o.amount) || 0), 0)

  // Apply active filter and search query
  const filteredOrders = receiptOrders.filter((ord) => {
    // Status filter
    if (filter === 'pending') {
      if (ord.status !== 'در انتظار تأیید رسید' && ord.status !== 'در حال بررسی') return false
    } else if (filter === 'approved') {
      if (ord.status !== 'تأیید و پرداخت شد' && ord.status !== 'تکمیل شده') return false
    } else if (filter === 'rejected') {
      if (ord.status !== 'نیازمند اصلاح یا رد شده') return false
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      const matchesName = (ord.userName || ord.receipt?.payerName || '').toLowerCase().includes(q)
      const matchesPhone = (ord.userPhone || '').includes(q)
      const matchesEmail = (ord.userEmail || '').toLowerCase().includes(q)
      const matchesTitle = (ord.serviceTitle || '').toLowerCase().includes(q)
      const matchesId = (ord.id || '').toLowerCase().includes(q)
      const matchesTracking = (ord.receipt?.trackingCode || ord.trackingCode || '').toLowerCase().includes(q)
      const matchesCard = (ord.receipt?.payerCardEnd || '').includes(q)
      return matchesName || matchesPhone || matchesEmail || matchesTitle || matchesId || matchesTracking || matchesCard
    }

    return true
  })

  const handleApprove = async (orderId: string) => {
    try {
      setIsSubmitting(true)
      await onVerifyReceipt(orderId, 'approved')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!rejectingOrder) return
    const reason = rejectionReason.trim() || 'عدم تطابق اطلاعات فیش با صورتحساب بانکی'
    try {
      setIsSubmitting(true)
      await onVerifyReceipt(rejectingOrder.id, 'rejected', reason)
      setRejectingOrder(null)
      setRejectionReason('')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSaveBank = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setIsSavingBank(true)
      await onSaveBankSettings(editableBank)
      setShowBankEditor(false)
    } finally {
      setIsSavingBank(false)
    }
  }

  const copyCard = (num: string) => {
    navigator.clipboard.writeText(num.replace(/\D/g, ''))
    setCopiedCard(true)
    toast.success('شماره کارت ۱۶ رقمی کپی شد.')
    setTimeout(() => setCopiedCard(false), 2000)
  }

  const quickRejectionReasons = [
    'مبلغ واریزی کمتر از شهریه دوره است.',
    'شماره پیگیری در تراکنش‌های حساب بانکی یافت نشد.',
    'تصویر فیش مخدوش یا ناخوانا است؛ لطفاً رسید واضح آپلود کنید.',
    'واریز به حساب دیگری انجام شده و به کارت شرکت منتقل نشده است.'
  ]

  return (
    <div className="space-y-6" dir="rtl">
      {/* Top Header Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition-colors">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-md">
              <CreditCard className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold text-navy dark:text-white">
                  مدیریت پرداخت‌ها و فیش‌های واریزی (Payment Management)
                </h2>
                {pendingCount > 0 && (
                  <span className="flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-bold text-amber-600 dark:text-amber-400 border border-amber-500/20 font-mono">
                    <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping" />
                    {pendingCount} فیش نیازمند بررسی
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                بررسی فیش‌های کارت‌به‌کارت ارسال شده توسط کاربران، تطبیق با کدهای تخفیف و شماره پیگیری، و صدور مجوز ثبت‌نام رویدادها
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!canEditBank}
              onClick={() => setShowBankEditor(!showBankEditor)}
              className="gap-1.5 text-xs font-bold border-slate-300 dark:border-slate-700"
            >
              <CreditCard className="h-3.5 w-3.5 text-primary" />
              {showBankEditor ? 'بستن تنظیمات کارت' : 'تنظیمات کارت مدیرعامل'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              className="gap-1.5 text-xs font-bold"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              تازه‌سازی
            </Button>
          </div>
        </div>

        {/* Collapsible CEO Bank Settings Editor */}
        {canEditBank && showBankEditor && (
          <form
            onSubmit={handleSaveBank}
            className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800 animate-in fade-in duration-200"
          >
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 mb-4">
              <h3 className="text-xs font-bold text-primary flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4" />
                تنظیمات کارت واریزی مدیرعامل بایونوا (نمایش در فرم پرداخت کاربران و ربات)
              </h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                کاربران پس از اعمال کد تخفیف، این شماره کارت ۱۶ رقمی را در فرم تسویه کپی کرده و فیش واریز خود را می‌فرستند.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-navy dark:text-slate-200">
                  شماره کارت ۱۶ رقمی *
                </label>
                <div className="relative">
                  <Input
                    dir="ltr"
                    required
                    className="font-mono text-sm tracking-wider font-bold"
                    value={editableBank.cardNumber}
                    onChange={(e) => setEditableBank({ ...editableBank, cardNumber: e.target.value })}
                    placeholder="6037-9975-2341-8890"
                  />
                  <button
                    type="button"
                    onClick={() => copyCard(editableBank.cardNumber)}
                    className="absolute left-2 top-2.5 text-slate-400 hover:text-primary transition-colors"
                    title="کپی شماره کارت"
                  >
                    {copiedCard ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-navy dark:text-slate-200">
                  نام صاحب حساب (مدیرعامل) *
                </label>
                <Input
                  required
                  value={editableBank.cardHolder}
                  onChange={(e) => setEditableBank({ ...editableBank, cardHolder: e.target.value })}
                  placeholder="سینا ضیائی"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-navy dark:text-slate-200">
                  نام بانک مقصد *
                </label>
                <Input
                  required
                  value={editableBank.bankName}
                  onChange={(e) => setEditableBank({ ...editableBank, bankName: e.target.value })}
                  placeholder="بانک ملی ایران"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-navy dark:text-slate-200">
                  شماره شبا IBAN (اختیاری)
                </label>
                <Input
                  dir="ltr"
                  className="font-mono text-xs"
                  value={editableBank.sheba || ''}
                  onChange={(e) => setEditableBank({ ...editableBank, sheba: e.target.value })}
                  placeholder="IR6201700000001088234501"
                />
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowBankEditor(false)}
                className="text-xs"
              >
                انصراف
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSavingBank}
                className="gap-1.5 bg-navy text-xs font-bold text-white hover:bg-navy/90"
              >
                <Save className="h-3.5 w-3.5" />
                {isSavingBank ? 'در حال ذخیره...' : 'ذخیره تغییرات شماره کارت'}
              </Button>
            </div>
          </form>
        )}

        {/* 4 Summary Metric Cards */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div
            onClick={() => setFilter('pending')}
            className={`cursor-pointer rounded-xl border p-4 transition-all hover:scale-[1.02] ${
              filter === 'pending'
                ? 'border-amber-400 bg-amber-50/60 ring-2 ring-amber-400/20 dark:bg-amber-950/20'
                : 'border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">در انتظار بررسی</span>
              <Clock className="h-4 w-4 text-amber-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="font-mono text-2xl font-black text-amber-600 dark:text-amber-400">
                {pendingCount}
              </span>
              <span className="text-[11px] text-muted-foreground">فیش</span>
            </div>
          </div>

          <div
            onClick={() => setFilter('approved')}
            className={`cursor-pointer rounded-xl border p-4 transition-all hover:scale-[1.02] ${
              filter === 'approved'
                ? 'border-emerald-400 bg-emerald-50/60 ring-2 ring-emerald-400/20 dark:bg-emerald-950/20'
                : 'border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">تأیید شده</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="font-mono text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {approvedCount}
              </span>
              <span className="text-[11px] text-muted-foreground">فیش</span>
            </div>
          </div>

          <div
            onClick={() => setFilter('rejected')}
            className={`cursor-pointer rounded-xl border p-4 transition-all hover:scale-[1.02] ${
              filter === 'rejected'
                ? 'border-rose-400 bg-rose-50/60 ring-2 ring-rose-400/20 dark:bg-rose-950/20'
                : 'border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">رد شده / نیاز به اصلاح</span>
              <XCircle className="h-4 w-4 text-rose-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="font-mono text-2xl font-black text-rose-600 dark:text-rose-400">
                {rejectedCount}
              </span>
              <span className="text-[11px] text-muted-foreground">فیش</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">مجموع واریزی تأیید شده</span>
              <Banknote className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-2 flex flex-col">
              <span className="font-mono text-lg font-black text-navy dark:text-white">
                {Math.round(totalVolumeApproved / 10).toLocaleString('fa-IR')}
                <span className="text-[11px] font-normal text-muted-foreground mr-1">تومان</span>
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">
                {totalVolumeApproved.toLocaleString('fa-IR')} ریال
              </span>
            </div>
          </div>
        </div>

        {/* Filter Toolbar & Search */}
        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              size="sm"
              variant={filter === 'pending' ? 'default' : 'outline'}
              onClick={() => setFilter('pending')}
              className={`text-xs font-bold ${
                filter === 'pending'
                  ? 'bg-amber-600 hover:bg-amber-700 text-white'
                  : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              در انتظار بررسی ({pendingCount})
            </Button>
            <Button
              size="sm"
              variant={filter === 'approved' ? 'default' : 'outline'}
              onClick={() => setFilter('approved')}
              className={`text-xs font-bold ${
                filter === 'approved'
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              تأیید شده ({approvedCount})
            </Button>
            <Button
              size="sm"
              variant={filter === 'rejected' ? 'default' : 'outline'}
              onClick={() => setFilter('rejected')}
              className={`text-xs font-bold ${
                filter === 'rejected'
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              رد شده ({rejectedCount})
            </Button>
            <Button
              size="sm"
              variant={filter === 'all' ? 'default' : 'outline'}
              onClick={() => setFilter('all')}
              className={`text-xs font-bold ${
                filter === 'all'
                  ? 'bg-navy text-white'
                  : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              همه ({receiptOrders.length})
            </Button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو در نام، شماره پیگیری، کارت..."
              className="pr-9 text-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute left-2.5 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Receipts List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
              <Search className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-navy dark:text-white">فیش واریزی در این دسته‌بندی یافت نشد</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {filter === 'pending'
                ? 'خوشبختانه هیچ فیش معلقی در صف بررسی وجود ندارد!'
                : 'برای مشاهده بقیه واریزی‌ها، فیلتر یا عبارت جستجوی خود را تغییر دهید.'}
            </p>
          </div>
        ) : (
          filteredOrders.map((ord) => {
            const isPending = ord.status === 'در انتظار تأیید رسید' || ord.status === 'در حال بررسی'
            const isApproved = ord.status === 'تأیید و پرداخت شد' || ord.status === 'تکمیل شده'
            const isRejected = ord.status === 'نیازمند اصلاح یا رد شده'
            const imgUrl = ord.receipt?.receiptImageUrl
            const tracking = ord.receipt?.trackingCode || ord.trackingCode || '—'
            const payerName = ord.userName || ord.receipt?.payerName || 'نامشخص'
            const cardEnd = ord.receipt?.payerCardEnd

            return (
              <div
                key={ord.id}
                className={`rounded-xl border p-5 shadow-sm transition-all duration-200 ${
                  isPending
                    ? 'border-amber-200 bg-amber-50/20 hover:border-amber-300 dark:border-amber-900/40 dark:bg-amber-950/10'
                    : isApproved
                    ? 'border-emerald-200 bg-emerald-50/20 hover:border-emerald-300 dark:border-emerald-900/40 dark:bg-emerald-950/10'
                    : 'border-rose-200 bg-rose-50/20 hover:border-rose-300 dark:border-rose-900/40 dark:bg-rose-950/10'
                }`}
              >
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
                  {/* Info Column */}
                  <div className="space-y-3 flex-1 min-w-0">
                    {/* Header badge & title */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                        {ord.id}
                      </span><ArchiveButton kind="receipts" id={ord.id} onDone={onRefresh}/>
                      <h3 className="text-base font-extrabold text-navy dark:text-white">
                        {ord.serviceTitle}
                      </h3>

                      {isPending && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 flex items-center gap-1">
                          <Clock className="h-3 w-3 animate-spin" />
                          در انتظار تأیید رسید
                        </span>
                      )}
                      {isApproved && (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 flex items-center gap-1">
                          <Check className="h-3 w-3" />
                          ثبت‌نام تأیید شده
                        </span>
                      )}
                      {isRejected && (
                        <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 flex items-center gap-1">
                          <X className="h-3 w-3" />
                          رد شده یا نیازمند اصلاح
                        </span>
                      )}
                    </div>

                    {/* Customer & Transaction Specs */}
                    <div className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                      <div>
                        <span className="text-muted-foreground">واریزکننده: </span>
                        <b className="text-navy dark:text-white">{payerName}</b>
                      </div>
                      <div>
                        <span className="text-muted-foreground">شماره تماس / ایمیل: </span>
                        <span className="font-mono text-slate-700 dark:text-slate-300">
                          {ord.userPhone || ord.userEmail || '—'}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">مبلغ پرداختی: </span>
                        <b className="font-mono text-primary text-sm">
                          {Math.round(Number(ord.amount || 0) / 10).toLocaleString('fa-IR')}
                          <span className="text-[10px] font-normal text-muted-foreground mr-1">تومان</span>
                        </b>
                        <span className="text-[10px] text-muted-foreground mr-1">
                          ({Number(ord.amount || 0).toLocaleString('fa-IR')} ریال)
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">شماره پیگیری: </span>
                        <b className="font-mono text-navy dark:text-white bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                          {tracking}
                        </b>
                      </div>
                    </div>

                    {/* Footer Details */}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      {cardEnd && (
                        <span>
                          ۴ رقم آخر کارت: <b className="font-mono text-navy dark:text-white">{cardEnd}</b>
                        </span>
                      )}
                      {ord.discountCode && (
                        <span className="rounded bg-emerald-50 px-2 py-0.5 text-emerald-700 font-bold dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                          کد تخفیف اعمال شده: {ord.discountCode}
                        </span>
                      )}
                      {ord.receipt?.submittedAt && (
                        <span>
                          زمان ارسال: {new Date(ord.receipt.submittedAt).toLocaleString('fa-IR')}
                        </span>
                      )}
                      {ord.note && (
                        <span className="italic text-slate-600 dark:text-slate-400">
                          توضیحات: {ord.note}
                        </span>
                      )}
                    </div>

                    {/* Rejection notice box if rejected */}
                    {isRejected && ord.rejectionReason && (
                      <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
                        <b>علت اعلام شده برای رد فیش: </b>
                        <span>{ord.rejectionReason}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions & Receipt Preview Thumbnail */}
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 shrink-0">
                    {/* Thumbnail */}
                    {imgUrl ? (
                      <div
                        onClick={() => setViewingImage(imgUrl)}
                        className="group relative h-24 w-24 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-slate-200 shadow-sm transition-all hover:scale-105 hover:shadow-md dark:border-slate-700"
                        title="مشاهده تصویر بزرگنمایی شده فیش"
                      >
                        <img
                          src={imgUrl}
                          alt="تصویر فیش واریزی"
                          className="h-full w-full object-cover transition-transform group-hover:scale-110"
                        />
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100 text-white text-[10px] font-bold gap-1">
                          <ZoomIn className="h-5 w-5" />
                          <span>بزرگنمایی</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 text-center text-[10px] text-muted-foreground p-2 dark:border-slate-700">
                        <CreditCard className="h-5 w-5 mb-1 text-slate-400" />
                        <span>فقط شماره پیگیری بانکی</span>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-2 min-w-[170px]">
                      {isPending ? (
                        <>
                          <Button
                            size="sm"
                            disabled={isSubmitting}
                            onClick={() => handleApprove(ord.id)}
                            className="gap-1.5 bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            تأیید فیش و فعال‌سازی
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isSubmitting}
                            onClick={() => {
                              setRejectingOrder(ord)
                              setRejectionReason('')
                            }}
                            className="gap-1.5 border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/50 text-xs font-bold"
                          >
                            <XCircle className="h-4 w-4" />
                            رد فیش یا درخواست اصلاح
                          </Button>
                        </>
                      ) : isApproved ? (
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-2.5 text-center text-xs text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-300">
                          <div className="flex items-center justify-center gap-1 font-bold">
                            <Check className="h-3.5 w-3.5" />
                            تأیید نهایی شده
                          </div>
                          {ord.verifiedAt && (
                            <div className="text-[10px] text-muted-foreground mt-0.5">
                              {new Date(ord.verifiedAt).toLocaleDateString('fa-IR')}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-2 text-center text-xs text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-300 font-bold">
                            رد شده
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleApprove(ord.id)}
                            className="w-full text-[11px] font-semibold text-emerald-700 border-emerald-300 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300"
                          >
                            بازنگری و تأیید مجدد
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Rejection Modal Dialog */}
      {rejectingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 text-right"
            dir="rtl"
          >
            <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="h-5 w-5" />
                <h3 className="font-extrabold text-base">رد فیش واریزی و ابلاغ به کاربر</h3>
              </div>
              <button
                type="button"
                onClick={() => setRejectingOrder(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              با رد فیش، ثبت‌نام کاربر برای دوره <b>«{rejectingOrder.serviceTitle}»</b> متوقف می‌شود و دلیل رد به همراه اعلان رسمی در پنل کاربری و مرکز زنگوله به ایشان اعلام می‌گردد تا بتواند فیش صحیح یا اطلاعات جدید ارسال کند.
            </p>

            <form onSubmit={handleConfirmReject} className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-navy dark:text-slate-200">
                  علت رد فیش را انتخاب یا تایپ کنید:
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {quickRejectionReasons.map((reason, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setRejectionReason(reason)}
                      className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-700 hover:border-primary hover:bg-primary/5 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition-colors"
                    >
                      {reason}
                    </button>
                  ))}
                </div>
                <textarea
                  required
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="مثال: مبلغ واریزی ناقص است یا شماره پیگیری در صورتحساب یافت نشد..."
                  className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t dark:border-slate-800">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setRejectingOrder(null)}
                  className="text-xs"
                >
                  انصراف
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSubmitting}
                  className="gap-1.5 bg-rose-600 text-xs font-bold text-white hover:bg-rose-700 shadow-sm"
                >
                  <XCircle className="h-4 w-4" />
                  {isSubmitting ? 'در حال ثبت...' : 'تأیید رد فیش و ارسال اعلان'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full-size Receipt Image Modal */}
      {viewingImage && (
        <div
          onClick={() => setViewingImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-2xl bg-white p-2 shadow-2xl dark:bg-slate-900"
          >
            <button
              type="button"
              onClick={() => setViewingImage(null)}
              className="absolute left-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur hover:bg-black/80 transition-colors"
              title="بستن تصویر"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={viewingImage}
              alt="رسید واریز بزرگنمایی شده"
              className="max-h-[85vh] w-auto rounded-xl object-contain mx-auto"
            />
            <div className="p-3 text-center text-xs text-slate-500">
              تصویر فیش بانکی ارسالی توسط کاربر جهت تطبیق با صورت‌حساب
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
