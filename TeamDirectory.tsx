import {useEffect,useState} from 'react'
import {apiJson} from '@/lib/api'
import type {TeamMember} from '@/lib/team'
import {TeamManager} from './TeamManager'
export function TeamDirectory(){
 const [rows,setRows]=useState<TeamMember[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState('')
 useEffect(()=>{apiJson('/api/cms/team').then(setRows).catch(e=>setError(e.message)).finally(()=>setLoading(false))},[])
 return loading?<p role="status">در حال دریافت اعضا…</p>:error?<p role="alert">{error}</p>:<TeamManager members={rows} onChanged={setRows}/>
}
