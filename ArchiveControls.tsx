import {useEffect,useState} from 'react'
import {Trash2,RotateCcw} from 'lucide-react'
import {apiJson} from '@/lib/api'
import {toast} from 'sonner'
export function ArchiveButton({kind,id,onDone,label='حذف'}:{kind:string,id:string,onDone:()=>void,label?:string}){
 const [busy,setBusy]=useState(false)
 return <button type="button" disabled={busy} className="inline-flex items-center gap-1 rounded-lg border border-rose-200 dark:border-rose-900 px-3 py-2 text-xs text-rose-600 disabled:opacity-50" onClick={async e=>{e.stopPropagation();if(!confirm(kind==='receipts'?'این فیش از فهرست رسیدها حذف شود؟ ثبت‌نام و درآمد سفارش حفظ می‌شود. فیش از بخش بازیابی قابل بازگرداندن است.':'این مورد حذف شود؟ از بخش بازیابی حذف‌شده‌ها قابل بازگرداندن است.'))return;setBusy(true);try{await apiJson(`/api/admin/records/${kind}/${encodeURIComponent(id)}`,{method:'DELETE'});toast.success('حذف شد؛ امکان بازیابی وجود دارد.');onDone()}catch(e:any){toast.error(e.message)}finally{setBusy(false)}}}><Trash2 size={14}/>{busy?'در حال حذف…':label}</button>
}
export function RecycleBin(){
 const [rows,setRows]=useState<any[]>([]),[error,setError]=useState(''),[busy,setBusy]=useState('')
 const load=()=>apiJson('/api/admin/recycle-bin').then(setRows).catch(e=>setError(e.message))
 useEffect(()=>{load()},[])
 return <section className="space-y-4"><h2 className="text-xl font-bold">بازیابی حذف‌شده‌ها</h2><p className="text-sm text-muted-foreground">موارد حذف‌شده در حوزه دسترسی شما؛ بازیابی، مورد را به بخش اصلی برمی‌گرداند.</p>{error&&<p role="alert">{error}</p>}{!rows.length&&<p className="border rounded-xl p-6 text-sm">موردی برای بازیابی وجود ندارد.</p>}{rows.map(r=><article key={r.id} className="border rounded-xl p-4 flex flex-wrap items-center justify-between gap-3"><div><strong className="text-sm">{r.label} · {r.title}</strong><p className="text-xs mt-2 text-muted-foreground">{new Date(r.deletedAt).toLocaleString('fa-IR')}</p></div><button disabled={!!busy} className="border rounded-lg p-2 text-sm flex gap-2" onClick={async()=>{setBusy(r.id);try{await apiJson(`/api/admin/recycle-bin/${r.id}/restore`,{method:'POST'});await load();toast.success('بازیابی شد.')}catch(e:any){toast.error(e.message)}finally{setBusy('')}}}><RotateCcw size={16}/>بازیابی</button></article>)}</section>
}
export function NotificationManager(){
 const [items,setItems]=useState<any[]>([]),[error,setError]=useState('')
 const load=()=>apiJson('/api/admin/member-notifications').then(setItems).catch(e=>setError(e.message))
 useEffect(()=>{load()},[])
 return <section className="border rounded-2xl p-5 space-y-4"><h3 className="font-bold">اعلان‌های اعضا</h3>{error&&<p role="alert">{error}</p>}{!items.length&&<p className="text-sm text-muted-foreground">اعلانی ثبت نشده است.</p>}{items.map(n=><article key={n.id} className="border-t pt-3 space-y-2"><div className="flex justify-between gap-3"><strong className="text-sm">{n.title}</strong><ArchiveButton kind="notifications" id={n.id} onDone={load}/></div><p className="text-sm whitespace-pre-wrap">{n.message}</p><p className="text-xs text-muted-foreground">مخاطب: {n.userId==='all'?'همه اعضا':n.userId} · {new Date(n.createdAt).toLocaleString('fa-IR')}</p></article>)}</section>
}
