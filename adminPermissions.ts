export const ADMIN_SCOPES = {
 content: 'محتوا و منابع آموزشی', events: 'دوره‌ها، رویدادها و مدارک',
 support: 'تیکت‌ها و پیام‌های تماس', messaging: 'پیامک، اعلان و گفت‌وگوی پرسنل',
 finance: 'حسابداری، رسیدها و سفارش‌ها', analytics: 'آمار و گزارش‌ها'
} as const
export type AdminScope = keyof typeof ADMIN_SCOPES
const defaults: AdminScope[] = ['content','events','support','messaging','analytics']
export function adminScopes(user: any): AdminScope[] {
 if (!user || user.disabled) return []
 if (user.role === 'superadmin') return Object.keys(ADMIN_SCOPES) as AdminScope[]
 if (user.role !== 'admin') return []
 return Array.isArray(user.adminPermissions) ? user.adminPermissions.filter((s: string) => Object.hasOwn(ADMIN_SCOPES,s)) : defaults
}
export const canAdmin = (user: any, scope: AdminScope) => adminScopes(user).includes(scope)
const tabs: Record<string, AdminScope | 'owner' | 'any'> = {
 overview:'any', recycle_bin:'any', permissions_matrix:'any', users_mgmt:'owner',staff:'owner',security:'owner',storage:'owner',bot:'owner',about:'owner',
 financial:'finance',payments:'finance',orders:'finance',abandoned:'finance',
 tickets:'support',site_cms:'owner',site:'owner',sms_messaging:'messaging',admin_chat:'messaging',
 events_mgmt:'events',attendance:'events',certificates:'events',session_files:'events',event_questions:'events',courses:'events',
 resources_mgmt:'content',dept_questions:'content',social:'content',reviews:'content',media:'content',podcasts:'content',recordings:'events',products:'content',notes:'content',departments:'content'
}
export function canOpenAdminTab(user: any, tab: string) {
 const scope=tabs[tab]; if (!scope) return user?.role==='superadmin'
 return scope==='owner' ? user?.role==='superadmin' && !user.disabled : scope==='any' ? ['admin','superadmin'].includes(user?.role) && !user.disabled : canAdmin(user,scope)
}
// Shared by the server and interface. Unknown administrative routes stay owner-only.
export function routeScope(route: string): AdminScope | 'owner' | 'any' {
 if (/^\/api\/admin\/(overview|command-center|platform-stats|audit-logs|permissions-matrix|recycle-bin)(?:\/|$)/.test(route)) return 'any'
 if (route.startsWith('/api/admin/records/')) return 'any'
 if (/^\/api\/admin\/(security|staff|users|demo|records)(?:\/|$)/.test(route)) return 'owner'
 if (/^\/api\/admin\/products\/[^/]+\/fulfillment$/.test(route)) return 'finance'
 if (/^\/api\/admin\/(product-orders|abandoned-checkouts|expenses|ledger|financial)/.test(route)) return 'finance'
 if (/^\/api\/admin\/(tickets|contact)(?:\/|$)/.test(route)) return 'support'
 if (/^\/api\/admin\/(messages|member-notifications|chat)(?:\/|$)/.test(route)) return 'messaging'
 if (/^\/api\/admin\/(events|attendance-v5|attendance|certificates|courses)(?:\/|$)/.test(route)) return 'events'
 if (/^\/api\/admin\/(questions|question-taxonomy|products|notes|podcasts|resources|social|reviews)(?:\/|$)/.test(route)) return 'content'
 return 'owner'
}

export function adminRequestDenied(user:any,route:string,method:string){
 if(user?.role!=='admin')return false
 const writing=!['GET','HEAD','OPTIONS'].includes(method)
 if(route==='/api/admin/platform-stats')return !canAdmin(user,'analytics')&&!canAdmin(user,'finance')
 if(route.startsWith('/api/admin/')){const scope=routeScope(route);return scope==='owner'||scope!=='any'&&!canAdmin(user,scope)}
 if(route.startsWith('/api/uploads'))return !adminScopes(user).some(s=>['content','events','support','finance'].includes(s))
 if(route==='/api/company/bank-details'&&writing)return true
 if(route==='/api/orders'&&method==='GET'||/^\/api\/orders\/[^/]+\/(verify-receipt|status)$/.test(route))return !canAdmin(user,'finance')
 if(route.startsWith('/api/tickets/'))return !canAdmin(user,'support')
 if(route==='/api/notifications'&&writing)return !canAdmin(user,'messaging')
 if(route.startsWith('/api/bot/leads')&&!(route==='/api/bot/leads'&&method==='POST'))return true
 if(writing){
  if(route.startsWith('/api/research/articles'))return !canAdmin(user,'content')
  if(route.startsWith('/api/discounts')&&route!=='/api/discounts/validate')return !canAdmin(user,'events')&&!canAdmin(user,'finance')
  if(route.startsWith('/api/site/')||route.startsWith('/api/cms/team'))return true
  if(/^\/api\/cms\/(courses|discounts)(?:\/|$)/.test(route))return !canAdmin(user,'events')
  if(/^\/api\/(cms|resources|social-links|reviews)(?:\/|$)/.test(route)&&route!=='/api/reviews')return !canAdmin(user,'content')
 }
 return false
}
