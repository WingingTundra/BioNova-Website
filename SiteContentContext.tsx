import {siteCopy} from '@/lib/sitePresentation'
import {createContext,useContext,useEffect,useState,type ReactNode} from 'react'
import {apiJson} from '@/lib/api'
const Context=createContext({getContent:(key:string,fallback:string)=>fallback})
export function SiteContentProvider({children}:{children:ReactNode}){const [data,setData]=useState<Record<string,string>>({});useEffect(()=>{apiJson('/api/site/content').then(setData).catch(()=>{})},[]);return <Context.Provider value={{getContent:(key,fallback)=>siteCopy(data[key]||fallback)}}>{children}</Context.Provider>}
export const useSiteContent=()=>useContext(Context)
