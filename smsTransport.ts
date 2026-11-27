import {bankDigits} from '../src/lib/bankDetails.ts'

export function smsPhone(value:unknown){const raw=bankDigits(value).replace(/[\s()+.-]/g,'').replace(/^0098|^98/,'0');return /^09\d{9}$/.test(raw)?raw:null}

export function smsConfig(env:any=process.env){
 const key=String(env.MELIPAYAMAK_API_KEY||'').trim(),from=String(env.MELIPAYAMAK_FROM||'').trim()
 // Existing installations retain their free-text sender unless shared mode is selected.
 const mode=String(env.MELIPAYAMAK_MODE||'advanced').trim()
 const bodyIdText=String(env.MELIPAYAMAK_BODY_ID||'').trim(),bodyId=Number(bodyIdText)
 const siteUrl=String(env.SMS_SITE_URL||'').trim()
 let patternArgs:string[]=[],configurationError=''
 if(!key)configurationError='کلید API در تنظیمات سرور وارد نشده است.'
 if(!['advanced','shared'].includes(mode))configurationError='روش ارسال پیامک باید shared یا advanced باشد.'
 else if(mode==='advanced'&&!/^\d{5,20}$/.test(from))configurationError='شمارهٔ خط فرستنده در تنظیمات سرور کامل نیست.'
 else if(mode==='shared'){
  if(!/^\d+$/.test(bodyIdText)||!Number.isSafeInteger(bodyId)||bodyId<=0)configurationError='شناسهٔ متن تأییدشده (bodyId) را در تنظیمات سرور وارد کنید.'
  try{
   const parsed=JSON.parse(env.MELIPAYAMAK_PATTERN_ARGS||'null')
   if(!Array.isArray(parsed)||parsed.length>20||parsed.some(v=>typeof v!=='string'||v.length>10000||/\{[^{}]*\}/g.test(v.replaceAll('{message}','').replaceAll('{siteUrl}',''))))throw Error('Invalid pattern arguments')
   patternArgs=parsed
  }catch{configurationError='ترتیب متغیرهای الگوی تأییدشده (MELIPAYAMAK_PATTERN_ARGS) را به‌صورت آرایهٔ JSON تنظیم کنید.'}
  if(patternArgs.some(v=>v.includes('{siteUrl}'))){
   try{const url=new URL(siteUrl);if(!['https:','http:'].includes(url.protocol)||url.username||url.password)throw Error('Invalid site URL')}
   catch{configurationError='نشانی عمومی سایت (SMS_SITE_URL) برای متغیر {siteUrl} لازم است.'}
  }
 }
 return {enabled:env.SMS_ENABLED==='true'&&!!key&&!configurationError,key,from,mode,bodyId:mode==='shared'?bodyId:null,patternArgs,siteUrl,configurationError}
}

function parseProviderResponse(raw:string){
 // Preserve large numeric tracking IDs without losing precision in JSON.parse.
 return JSON.parse(raw.replace(/([:\[,]\s*)(\d{16,})(?=\s*[,}\]])/g,'$1"$2"'))
}
function validId(id:any){return ['string','number'].includes(typeof id)&&/^\d+$/.test(String(id))&&BigInt(String(id))>0n}
const uncertain='نتیجهٔ همهٔ ارسال‌ها قطعی نیست؛ پیش از تکرار، گزارش کنسول ملی‌پیامک را بررسی کنید.'

export async function sendMeliSms(config:ReturnType<typeof smsConfig>,phones:string[],text:string,fetcher:typeof fetch=fetch){
 if(!config.enabled)throw Error('پیامک فعال نیست؛ تنظیمات سرور را کامل کنید.')
 if(!phones.length||phones.length>100||phones.some(phone=>smsPhone(phone)!==phone)||new Set(phones).size!==phones.length)throw Error('مخاطبان پیامک معتبر نیستند.')
 const request=async(method:string,payload:any)=>{
  try{
   const result=await fetcher(`https://console.melipayamak.com/api/send/${method}/${encodeURIComponent(config.key)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000),redirect:'error'})
   const data=parseProviderResponse(await result.text())
   return {ok:result.ok,data}
  }catch{return {ok:false,data:{}}}
 }
 if(config.mode==='shared'){
  // The shared-line endpoint accepts one phone per POST, with ordered template values.
  const args=config.patternArgs.map(value=>value.replace(/\{message\}|\{siteUrl\}/g,token=>token==='{message}'?text:config.siteUrl))
  const results:Array<string|null>=Array(phones.length).fill(null)
  let cursor=0
  await Promise.all(Array.from({length:Math.min(4,phones.length)},async()=>{
   while(cursor<phones.length){
    const index=cursor++
    const {ok,data}=await request('shared',{bodyId:config.bodyId,to:phones[index],args})
    if(ok&&validId(data?.recId))results[index]=String(data.recId)
   }
  }))
  const providerIds=results.filter((id):id is string=>id!==null),acceptedCount=providerIds.length
  return {status:acceptedCount===phones.length?'accepted':'unknown',acceptedCount,providerIds,...(acceptedCount===phones.length?{}:{error:uncertain})}
 }
 const {ok,data}=await request('advanced',{from:config.from,to:phones,text,udh:''})
 const ids=Array.isArray(data?.recIds)?data.recIds:[]
 if(ok&&ids.length===phones.length&&ids.every(validId))return {status:'accepted',acceptedCount:ids.length,providerIds:ids.map(String)}
 return {status:'unknown',acceptedCount:0,providerIds:ids.filter(validId).map(String),error:uncertain}
}
