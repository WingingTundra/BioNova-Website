import {useEffect,useState} from 'react'
import {ADMIN_SCOPES,adminScopes} from '@/lib/adminPermissions'
import {apiJson} from '@/lib/api'
import {toast} from 'sonner'
export function AdminPermissionEditor({account,onSaved}:{account:any,onSaved:()=>void}){
 const [selected,setSelected]=useState<string[]>(adminScopes(account)),[busy,setBusy]=useState(false)
 useEffect(()=>{setSelected(adminScopes(account))},[account])
 if(account.role==='superadmin')return <p className="text-xs border rounded-lg p-3">مدیرکل · دسترسی کامل به همه بخش‌ها</p>
 if(account.role!=='admin')return null
 return <fieldset className="border rounded-xl p-3 space-y-3"><legend className="text-xs font-bold px-1">دسترسی‌های {account.name}</legend><div className="grid sm:grid-cols-2 gap-3">{Object.entries(ADMIN_SCOPES).map(([id,label])=><label className="flex gap-2 text-xs" key={id}><input type="checkbox" checked={selected.includes(id)} onChange={e=>setSelected(e.target.checked?[...selected,id]:selected.filter(s=>s!==id))}/>{label}</label>)}</div><button type="button" disabled={busy} className="border rounded-lg px-3 py-2 text-xs font-bold text-primary" onClick={async()=>{setBusy(true);try{await apiJson(`/api/admin/users/${account.id}/permissions`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({permissions:selected})});toast.success('دسترسی‌ها ذخیره شد.');onSaved()}catch(e:any){toast.error(e.message)}finally{setBusy(false)}}}>ذخیره دسترسی‌ها</button></fieldset>
}
