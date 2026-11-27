import crypto from 'node:crypto'
import {canAdmin} from '../src/lib/adminPermissions.ts'
import {analyzeSmsMessage} from '../src/lib/smsEncoding.ts'
import {smsConfig,smsPhone,sendMeliSms} from './smsTransport.ts'
export {smsConfig,smsPhone,sendMeliSms} from './smsTransport.ts'
export function registerSms(app:any,{readDb,writeDb,getAuthUser,env=process.env,fetcher=fetch}:any){
 const auth=(req:any,res:any)=>{const u=getAuthUser(req);if(!canAdmin(u,'messaging')){res.status(u?403:401).json({error:'مجوز ارسال پیام ندارید.'});return null}return u}
 app.get('/api/admin/messages/status',(req:any,res:any)=>{if(!auth(req,res))return;const c=smsConfig(env);res.json({enabled:c.enabled,provider:'ملی‌پیامک، کنسول جدید',mode:c.mode,bodyId:c.mode==='shared'&&Number.isSafeInteger(c.bodyId)&&Number(c.bodyId)>0?c.bodyId:null,argsCount:c.mode==='shared'?c.patternArgs.length:0,configurationError:c.configurationError,from:c.mode==='advanced'&&c.from?`…${c.from.slice(-4)}`:'',maxRecipients:100})})
 app.post('/api/admin/messages/send',async(req:any,res:any)=>{
  const actor=auth(req,res);if(!actor)return
  const {recipientType,recipientId,recipientPhone,courseId,channel='sms',requestId}=req.body,content=String(req.body.content||'').trim(),config=smsConfig(env)
  if(!content||content.length>10000||!['sms','notification','both'].includes(channel)||!['all','course','custom'].includes(recipientType)||typeof requestId!=='string'||!/^[-a-zA-Z0-9]{16,80}$/.test(requestId))return res.status(400).json({error:'متن، نوع مخاطب و شناسه درخواست معتبر لازم است.'})
  const metrics=analyzeSmsMessage(content),external=channel!=='notification'
  if(external&&metrics.segmentCount>5)return res.status(400).json({error:'پیامک باید حداکثر پنج بخش باشد.'})
  const signature=crypto.createHash('sha256').update(JSON.stringify({recipientType,recipientId,recipientPhone,courseId,channel,content})).digest('hex'),db=readDb()
  const prior=(db.messageRequests||[]).find((r:any)=>r.actorId===actor.id&&r.requestId===requestId)
  if(prior){if(prior.signature!==signature)return res.status(409).json({error:'شناسه درخواست تکراری است.'});const record=(db.dispatchedMessages||[]).find((r:any)=>r.id===prior.recordId)||(db.recycleBin||[]).find((r:any)=>r.kind==='messages'&&r.recordId===prior.recordId)?.payload;return res.json({success:true,record,metrics,message:'این درخواست قبلاً ثبت شده؛ دوباره ارسال نشد.'})}
  if(external&&!config.enabled)return res.status(503).json({error:'پیامک فعال نیست؛ تنظیمات ملی‌پیامک را در سرور تکمیل کنید.'})
  if(external&&req.body.confirmSms!==true)return res.status(400).json({error:'ارسال پیامک هزینه دارد؛ تأیید ارسال لازم است.'})
  let recipients=(db.users||[]).filter((u:any)=>!u.disabled)
  if(recipientType==='course'){
   if(!(db.courses||[]).some((c:any)=>c.id===courseId))return res.status(400).json({error:'دوره را انتخاب کنید.'})
   const ids=new Set((db.orders||[]).filter((o:any)=>o.serviceId===courseId&&['تأیید و پرداخت شد','تکمیل شده'].includes(o.status)).map((o:any)=>o.userId));recipients=recipients.filter((u:any)=>ids.has(u.id))
  }else if(recipientType==='custom'){
   if(!recipientId&&!smsPhone(recipientPhone))return res.status(400).json({error:'شماره موبایل ایران معتبر وارد کنید.'})
   recipients=recipients.filter((u:any)=>recipientId?u.id===recipientId:smsPhone(u.phone)===smsPhone(recipientPhone))
   if(channel==='notification'&&!recipients.length)return res.status(400).json({error:'حسابی برای مخاطب پیدا نشد.'})
  }
  const phones=[...new Set((recipientType==='custom'&&recipientPhone?[smsPhone(recipientPhone)]:recipients.map((u:any)=>smsPhone(u.phone))).filter(Boolean))] as string[]
  if(external&&(!phones.length||phones.length>100))return res.status(400).json({error:'هر ارسال باید بین ۱ تا ۱۰۰ شماره معتبر داشته باشد؛ گروه کوچک‌تری انتخاب کنید.'})
  if(!external&&!recipients.length)return res.status(400).json({error:'مخاطبی پیدا نشد.'})
  const record:any={id:crypto.randomUUID(),recipientType,recipientName:recipientType==='course'?db.courses.find((c:any)=>c.id===courseId)?.title:recipientType==='all'?'تمام کاربران':recipientPhone||recipientId,channel,courseId,content,charCount:metrics.charCount,segmentCount:metrics.segmentCount,status:external?'pending':'delivered',recipientCount:external?phones.length:recipients.length,deliveredCount:0,acceptedCount:0,createdAt:new Date().toISOString(),dispatchedBy:actor.name,isDemo:false}
  db.dispatchedMessages||=[];db.dispatchedMessages.unshift(record);db.messageRequests||=[];db.messageRequests.push({requestId,actorId:actor.id,signature,recordId:record.id})
  if(['notification','both'].includes(channel)){
   db.notifications||=[];for(const u of recipients)db.notifications.unshift({id:crypto.randomUUID(),userId:u.id,title:'پیام مدیریت بایونوا',message:content,type:'admin_direct',smsHandledExternally:external,link:'/dashboard',read:false,createdAt:record.createdAt});record.deliveredCount=recipients.length
  }
  // Persist the intent before the paid request. A network retry cannot send a second batch.
  writeDb(db)
  if(external){
   const outcome=await sendMeliSms(config,phones,content,fetcher),latest=readDb()
   const current=(latest.dispatchedMessages||[]).find((r:any)=>r.id===record.id)||(latest.recycleBin||[]).find((r:any)=>r.kind==='messages'&&r.recordId===record.id)?.payload
   if(current){Object.assign(current,outcome);writeDb(latest);Object.assign(record,outcome)}
  }
  return res.json({success:true,record,metrics,message:!external?'اعلان‌ها در حساب اعضا ثبت شدند.':record.status==='accepted'?'درخواست پیامک پذیرفته شد؛ تحویل نهایی را در کنسول ملی‌پیامک بررسی کنید.':record.error})
 })
}
