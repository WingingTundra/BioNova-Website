import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, HeartPulse, GraduationCap } from 'lucide-react'
import { AnatomyExplorer } from './AnatomyExplorer'
import { apiJson } from '@/lib/api'
import { questionDepartments, type QuestionFacets } from '@/lib/questionBank'
export function QuestionAtlasSection({department:initial=''}:{department?:string}) {
 const [department,setDepartment]=useState(initial);const [facets,setFacets]=useState<QuestionFacets|null>(null);const [error,setError]=useState('');const navigate=useNavigate()
 useEffect(()=>{let live=true;setError('');apiJson<QuestionFacets>(`/api/questions/facets?department=${department}`).then(v=>{if(live)setFacets(v)}).catch(e=>{if(live)setError(e.message)});return()=>{live=false}},[department])
 const years=Object.entries(facets?.examYears?.['nursing-masters']||{}).sort(([a],[b])=>Number(b)-Number(a))
 return <section dir="rtl" className="rounded-3xl border bg-white dark:bg-slate-900 p-5 md:p-8 space-y-6">
 <div className="flex flex-wrap gap-4 items-start justify-between"><div><p className="text-xs font-bold text-cyan-700 dark:text-cyan-300 mb-2">بانک سؤال دپارتمان‌های تخصصی</p><h2 className="text-2xl font-extrabold flex gap-2 items-center"><HeartPulse className="text-rose-500"/>اطلس سؤال‌ها</h2><p className="text-sm text-muted-foreground mt-3">عضو را انتخاب کنید؛ تا ۱۰ سؤال پیش‌نمایش رایگان است و دسترسی کامل هر عضو اشتراک جداگانه دارد.</p></div><div className="flex flex-wrap gap-2"><Link className="rounded-xl bg-primary text-white px-4 py-3 font-bold text-xs" to="/departments/questions?view=demo">دیدن تا ۱۰ سؤال پیش‌نمایشی رایگان</Link><Link className="rounded-xl border px-4 py-3 font-bold text-xs text-primary" to="/departments/subscriptions">اشتراک سالانه اعضا</Link></div></div>
 <div className="flex gap-2 flex-wrap">{[{id:'',label:'همه رشته‌ها'},...questionDepartments].map(d=><button key={d.id} aria-pressed={department===d.id} className={`rounded-full px-4 py-2 text-xs font-bold ${department===d.id?'bg-primary text-white':'bg-slate-100 dark:bg-slate-800'}`} onClick={()=>setDepartment(d.id)}>{d.label}</button>)}</div>
 {error&&<p role="alert" className="text-sm text-rose-600">{error}</p>}<AnatomyExplorer counts={facets?.organs} onSelect={id=>navigate(`/departments/questions?system=${id}${department?`&department=${department}`:''}`)}/>
 {(!department||department==='nursing')&&<div className="border-t pt-6"><div className="flex flex-wrap gap-3 justify-between items-center"><h3 className="font-extrabold flex items-center gap-2"><GraduationCap className="text-primary w-5"/>ارشد پرستاری به تفکیک سال</h3><Link to="/departments/nursing/exams/nursing-masters" className="text-xs text-primary flex items-center gap-1">همه سال‌ها <ArrowLeft className="w-3"/></Link></div><div className="grid sm:grid-cols-3 gap-3 mt-4">{years.map(([year,count])=><Link key={year} className="rounded-xl border p-4 flex justify-between items-center hover:border-primary" to={`/departments/nursing/exams/nursing-masters?year=${year}`}><strong>آزمون {Number(year).toLocaleString('fa-IR',{useGrouping:false})}</strong><span className="text-xs text-muted-foreground">{count.toLocaleString('fa-IR')} سؤال</span></Link>)}</div>{!years.length&&<p className="text-sm text-muted-foreground mt-3">هنوز سؤالی با سال مشخص منتشر نشده است.</p>}</div>}
 </section>
}
