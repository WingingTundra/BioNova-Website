import { apiFetch } from '@/lib/api'
export type UserRole = 'student' | 'admin' | 'superadmin';

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  isStaff?: boolean;
  adminPermissions?: string[];
  disabled?: boolean;
  interests: string[];
  createdAt: string;
  progress: Record<string, number>;
  persianFirstName?: string;
  persianLastName?: string;
  englishFirstName?: string;
  englishLastName?: string;
  educationLevel?: string;
  educationOther?: string;
  semester?: string;
  major?: string;
  avatarUrl?: string;
  username?: string;
  title?: string;
  bio?: string;
  mustChangePassword?: boolean;
};

type StoredUser = User & { passwordHash: string };

const USERS_KEY = 'bionova_users_v1';
const SESSION_KEY = 'bionova_session_v1';
const LEADS_KEY = 'bionova_leads_v1';
const ORDERS_KEY = 'bionova_orders_v1';
const TOKEN_KEY = 'bionova_auth_token_v1';

const read = <T>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota issues
  }
};

export const hashPassword = async (password: string) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
};

export const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
export const validatePassword = (password: string) =>
  password.length >= 12 && password.length <= 128 && /[A-Za-z]/.test(password) && /\d/.test(password);

export const normalizePhone = (phone: string) => {
  const compact = phone.trim().replace(/[\s().-]/g, '');
  const digits = compact.replace(/^\+98|^0098|^98/, '').replace(/^0/, '');
  return /^9\d{9}$/.test(digits) ? `+98${digits}` : null;
};

export async function registerUser(
  input: Omit<User, 'id' | 'createdAt' | 'progress'> & { password: string }
): Promise<User> {
  const email = input.email.trim().toLowerCase();
  const phone = normalizePhone(input.phone);
  if (!validateEmail(email)) throw new Error('ایمیل معتبر نیست.');
  if (!phone) throw new Error('شماره موبایل ایران معتبر نیست.');
  if (!validatePassword(input.password))
    throw new Error('رمز عبور باید حداقل ۱۲ کاراکتر و شامل حروف و عدد باشد.');

  // Try API first
  try {
    const res = await apiFetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input)
    });
    if (res.ok) {
      const data = await res.json();
      if(data.requiresLogin)throw new Error('حساب ساخته شد؛ برای ورود با تأیید ایمیل به صفحه ورود بروید.');
      if (data.token) localStorage.setItem(TOKEN_KEY, data.token);
      write(SESSION_KEY, data.user);
      return data.user;
    } else {
      const errData = await res.json().catch(() => ({}));
      if (errData.error) throw new Error(errData.error);
    }
  } catch (err: any) {
    if (err.message && !err.message.includes('fetch')) throw err;
  }

  throw new Error('سرور در دسترس نیست؛ ثبت‌نام انجام نشد.')
}

export async function loginUser(emailInput: string, password: string, challenge: any = {}): Promise<User> {
 const res = await apiFetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: emailInput.trim().toLowerCase(), password, ...challenge }) })
 const data = await res.json()
 if (!res.ok) throw new Error(data.error || 'ورود انجام نشد.')
 if (data.token) localStorage.setItem(TOKEN_KEY, data.token)
 write(SESSION_KEY, data.user)
 return data.user
}

export const getSession = (): User | null => read<User | null>(SESSION_KEY, null);

export const logoutUser = () => {
  void apiFetch('/api/auth/logout', { method: 'POST' });
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(TOKEN_KEY);
};

export async function elevateWithCode(email: string, code: string): Promise<User> {
 const response = await apiFetch('/api/auth/elevate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) })
 const data = await response.json()
 if (!response.ok) throw new Error(data.error || 'ارتقا انجام نشد.')
 write(SESSION_KEY, data.user)
 return data.user
}
export const promoteLocalAdmin = (_userId: string): User => { throw new Error('تخصیص نقش فقط از پنل مدیر ارشد مجاز است.') }

export const updateProgress = (userId: string, courseId: string, progress: number) => {
  const users = read<StoredUser[]>(USERS_KEY, []);
  const index = users.findIndex((user) => user.id === userId);
  if (index >= 0) {
    users[index].progress[courseId] = Math.max(0, Math.min(100, progress));
    write(USERS_KEY, users);
  }
  const session = getSession();
  if (session?.id === userId) {
    session.progress[courseId] = Math.max(0, Math.min(100, progress));
    write(SESSION_KEY, session);
  }
};

export type Lead = {
  name: string;
  email: string;
  phone: string;
  goal: string;
  source: string;
  createdAt: string;
};

export const saveLead = async (lead: Lead) => {
 const response = await apiFetch('/api/bot/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead) });
 const data = await response.json(); if (!response.ok) throw new Error(data.error || 'ثبت درخواست انجام نشد.');
};

export type OrderReceipt = {
  trackingCode: string;
  payerCardEnd: string;
  payerName?: string;
  receiptImageUrl?: string;
  submittedAt: string;
};

export type CustomerOrder = {
  id: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  serviceId?: string;
  serviceTitle: string;
  price?: string;
  amount?: number;
  discountCode?: string | null;
  note: string;
  receipt?: OrderReceipt;
  rejectionReason?: string;
  status:
    | 'درخواست ثبت شد'
    | 'در حال بررسی'
    | 'در انتظار تأیید رسید'
    | 'تأیید و پرداخت شد'
    | 'نیازمند اصلاح یا رد شده'
    | 'تکمیل شده'
    | 'لغو شده';
  createdAt: string;
};

export const createOrder = async (order: Omit<CustomerOrder, 'id' | 'createdAt' | 'status'>): Promise<CustomerOrder> => {
  const next: CustomerOrder = {
    ...order,
    id: `ord-${Date.now().toString().slice(-6)}`,
    status: 'درخواست ثبت شد',
    createdAt: new Date().toISOString()
  };

  const res = await apiFetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(next) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'سفارش ذخیره نشد.');
  return data.order;

};

export const submitCardTransferReceipt = async (data: {
  userId?: string;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  courseId: string;
  courseTitle: string;
  amount: number;
  discountApplied?: string;
  trackingCode: string;
  payerCardEnd: string;
  payerName: string;
  receiptImageUrl?: string;
  notes?: string;
}): Promise<CustomerOrder> => {
  const res = await apiFetch('/api/orders/card-transfer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'خطا در ثبت رسید پرداخت');
  }
  const result = await res.json();
  return result.order;
};

export const verifyOrderReceipt = async (
  orderId: string,
  decision: 'approved' | 'rejected',
  rejectionReason?: string
): Promise<CustomerOrder> => {
  const res = await apiFetch(`/api/orders/${orderId}/verify-receipt`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ decision, rejectionReason })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'خطا در بررسی رسید');
  }
  const result = await res.json();
  return result.order;
};

export const getOrders = (userId?: string): CustomerOrder[] => {
  return read<CustomerOrder[]>(ORDERS_KEY, []).filter((item) => !userId || item.userId === userId);
};

export async function fetchServerOrders(userId?: string): Promise<CustomerOrder[]> {
  try {
    const url = userId ? `/api/orders?userId=${encodeURIComponent(userId)}` : '/api/orders';
    const res = await apiFetch(url);
    if (res.ok) {
      const data = await res.json();
      write(ORDERS_KEY, data);
      return data;
    }
  } catch {
    // fallback to local
  }
  return getOrders(userId);
}

export type SiteNotification = {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'order_status' | 'event_broadcast' | 'system';
  link?: string;
  read: boolean;
  createdAt: string;
};

export async function fetchNotifications(userId?: string): Promise<SiteNotification[]> {
  try {
    const url = userId ? `/api/notifications?userId=${encodeURIComponent(userId)}` : '/api/notifications';
    const res = await apiFetch(url);
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // silent
  }
  return [];
}

export async function markNotificationAsRead(id: string): Promise<void> {
  try {
    await apiFetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
  } catch {
    // silent
  }
}

export async function markAllNotificationsAsRead(userId?: string): Promise<void> {
  try {
    await apiFetch('/api/notifications/read-all', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    });
  } catch {
    // silent
  }
}

export async function broadcastEventNotification(data: {
  title: string;
  message: string;
  link?: string;
  channels: { inApp: boolean; telegram: boolean; sms: boolean; email: boolean };
}): Promise<{ success: boolean; message: string; dispatchedChannels: string[] }> {
  const res = await apiFetch('/api/admin/events/broadcast', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'خطا در ارسال اطلاع‌رسانی');
  }
  return await res.json();
}

export async function fetchCompanyBankDetails() {
 const res=await apiFetch('/api/company/bank-details');if(!res.ok)throw new Error('دریافت حساب بانکی انجام نشد.');return await res.json()
}
