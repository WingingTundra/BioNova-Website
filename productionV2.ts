import {sealCore,openCore} from './v3Vault.ts'
import {dataUrlUpload} from './storage.ts'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import {isIP} from 'node:net'
import {hashPassword,verifyPassword,safeUser} from './security.ts'
export const OWNER_EMAIL='amadehtaheria@gmail.com'
export const randomPassword=()=>`Bn!9${crypto.randomBytes(18).toString('base64url')}`
export const validEmail=(v:any)=>typeof v==='string'&&v.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
export const validPassword=(v:any)=>typeof v==='string'&&v.length>=12&&v.length<=128&&/[A-Z]/.test(v)&&/[0-9]/.test(v)&&/[!-/:-@\[-`{-~]/.test(v)
export const canonicalIp=(v:string)=>{v=v.replace(/^::ffff:/,'');if(isIP(v)===6)return new URL(`http://[${v}]/`).hostname.slice(1,-1);return isIP(v)?v:''}
export function requestIp(req:any){
 // Enable only with loopback binding and cloudflared as the public ingress.
 const cf=String(req.headers['cf-connecting-ip']||'')
 if(process.env.TRUST_PROXY_MODE==='cloudflare-tunnel'&&isIP(cf)&&/^[a-f0-9]+-[a-z0-9]+$/i.test(String(req.headers['cf-ray']||'')))return canonicalIp(cf)
 return canonicalIp(String(req.socket.remoteAddress||''))
}
export function bootstrapStaff(db:any,root:string){
 let changed=false;const credentials:any[]=[];let accounts:any[]=[]
 try{accounts=JSON.parse(process.env.STAFF_ACCOUNTS||'[]')}catch{throw Error('STAFF_ACCOUNTS must be a valid JSON array.')}
 if(!Array.isArray(accounts)||accounts.length>100)throw Error('Invalid STAFF_ACCOUNTS configuration.')
 accounts=[{email:OWNER_EMAIL,name:'آرش آماده طاهری',role:'superadmin',title:'مدیرعامل'},...accounts.filter(a=>String(a.email).toLowerCase()!==OWNER_EMAIL)]
 for(const a of accounts){
  const email=String(a.email||'').trim().toLowerCase()
  if(!validEmail(email)||!['admin','superadmin'].includes(a.role))throw Error('Invalid staff email or role in configuration.')
  const provisioned=db.staffProvisioned?.[email];let user=db.users.find((u:any)=>u.id===provisioned?.id)||db.users.find((u:any)=>u.email.toLowerCase()===email)
  if(!user){const password=randomPassword();user={id:crypto.randomUUID(),name:String(a.name||email).slice(0,150),email,role:a.role,title:String(a.title||''),phone:'',isStaff:true,interests:[],progress:{},avatarUrl:email===OWNER_EMAIL?'/team/Arash.jpg':'',passwordHash:hashPassword(password),mustChangePassword:true,createdAt:new Date().toISOString()};db.users.push(user);credentials.push({email,password,role:a.role});changed=true}
  // Once per email/role: never reset passwords or undo panel suspensions on restart.
  db.staffProvisioned ||= {}
  if(db.staffProvisioned[email]?.role!==a.role){user.role=a.role;user.isStaff=true;db.staffProvisioned[email]={role:a.role,id:user.id};db.sessions=(db.sessions||[]).filter((s:any)=>s.userId!==user.id);changed=true}
 }
 if(credentials.length){const file=path.join(root,'data/INITIAL-STAFF-ACCOUNTS.md.enc');fs.mkdirSync(path.dirname(file),{recursive:true});const previous=fs.existsSync(file)?openCore(JSON.parse(fs.readFileSync(file,'utf8'))).text:'';const text=previous+'\n## '+new Date().toISOString()+'\n\n| Email | Initial password | Role |\n|---|---|---|\n'+credentials.map(c=>`| ${c.email} | ${c.password} | ${c.role} |`).join('\n')+'\n';fs.writeFileSync(file,JSON.stringify(sealCore({text})),{mode:0o600});fs.chmodSync(file,0o600)}
 return changed
}
const fixtureIds:Record<string,string[]>={courses:['1','2','3','4'],news:['news-1','news-2'],podcasts:['pod-1','pod-2'],notes:['note-1','note-2'],discountCodes:['disc-1','disc-2','disc-3'],telegramLeads:['lead-1','lead-2'],orders:['ord-892401','ord-892402','ord-614534','ord-1001'],attendance:['att-1','att-2','att-3','att-4'],certificates:['cert-101','cert-102'],tickets:['tkt-1','tkt-2'],eventQuestions:['eq-1','eq-2'],reviews:['rev-1','rev-2','rev-3','rev-4'],abandonedCheckouts:['ab-1','ab-2','ab-3'],adminChat:['chat-1','chat-2','chat-3'],contactMessages:['cnt-1'],researchArticles:['art-casgevy-crispr','art-alphafold-3-biomolecules']}
export function migrateV2(db:any){
 if(db.productionV2)return false
 const old=db.users.find((u:any)=>u.id==='usr-super-admin-01'&&u.email==='sinaziaei53@gmail.com');if(old){old.role='admin';old.isStaff=true;old.mustChangePassword=true}
 for(const u of db.users)if(u.email==='admin@bionova.local')u.disabled=true
 const removedUsers=new Set(db.users.filter((u:any)=>u.isDemo||u.email==='student@bionova.local').map((u:any)=>u.id))
 for(const [key,items] of Object.entries(db)){if(Array.isArray(items)&&!['team','departments','socialLinks'].includes(key))db[key]=items.filter((v:any)=>!v?.isDemo&&!String(v?.id||'').startsWith('demo-')&&!fixtureIds[key]?.includes(v?.id)&&!removedUsers.has(v?.id)&&!removedUsers.has(v?.userId))}
 db.sessions=[];db.elevationCodes=[];db.questions=[];db.demoSeedVersion=1;db.productionV2=1
 db.adminAllowlist=db.users.filter((u:any)=>['admin','superadmin'].includes(u.role)&&!u.disabled).map((u:any)=>({email:u.email,role:u.role,addedAt:new Date().toISOString(),notes:'مدیریت حساب از پنل مدیر کل'}))
 db.siteSettings={...db.siteSettings,name:'بایونوا',nameEn:'bionova',companyName:'زیست اندیشان پرتو فردا',description:'بایونوا، نام تجاری شرکت زیست اندیشان پرتو فردا؛ آموزش سلامت و توانمندسازی پژوهشی.'}
 db.siteContent={...db.siteContent,'footer.company':'زیست اندیشان پرتو فردا',home_hero_title:'بایونوا؛ آموزش سلامت و توانمندسازی پژوهشی',home_hero_tagline:'برای بیماران و خانواده‌ها، کادر درمان و پژوهشگران'}
 const brand=(value:any):any=>typeof value==='string'?value.replaceAll('شرکت بایونوا (سهامی خاص)','شرکت زیست اندیشان پرتو فردا با نام تجاری بایونوا').replaceAll('شرکت بایونوا','شرکت زیست اندیشان پرتو فردا'):Array.isArray(value)?value.map(brand):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).map(([k,v])=>[k,brand(v)])):value
 db.siteSettings=brand(db.siteSettings);db.siteContent=brand(db.siteContent);db.socialLinks=brand(db.socialLinks)
 return true
}
export function registerV2Routes(app:any,deps:any){
 const {readDb,writeDb,requireAuth,requireSuperAdmin,tokenFrom,digestToken,addAuditLog}=deps
 const revoke=(db:any,id:string,except='')=>{db.sessions=(db.sessions||[]).filter((s:any)=>s.userId!==id||s.tokenHash===except)}
 const edit=(db:any,u:any,body:any)=>{
  for(const k of ['name','phone','persianFirstName','persianLastName','englishFirstName','englishLastName','educationLevel','educationOther','semester','major','title','bio'])if(body[k]!==undefined){if(typeof body[k]!=='string'||body[k].length>1000)throw Error('اطلاعات پروفایل نامعتبر است.');u[k]=body[k].trim()}
  if(!u.name)throw Error('نام الزامی است.')
  if(body.avatarUrl!==undefined){if(typeof body.avatarUrl!=='string'||!/^\/(uploads|team)\/[A-Za-z0-9_.-]+$/.test(body.avatarUrl))throw Error('تصویر را ابتدا آپلود کنید.');u.avatarUrl=body.avatarUrl}
  if(body.email!==undefined){const email=String(body.email).trim().toLowerCase();if(!validEmail(email))throw Error('ایمیل معتبر نیست.');if(db.users.some((v:any)=>v.id!==u.id&&v.email.toLowerCase()===email))throw Error('این ایمیل قبلاً استفاده شده است.');const old=u.email;u.email=email;for(const a of db.adminAllowlist||[])if(a.email===old)a.email=email;for(const key of ['orders','tickets','certificates','attendance'])for(const a of db[key]||[])if(a.userId===u.id){if(a.userEmail)a.userEmail=email;if(a.userName)a.userName=u.name}}
 }
 app.put('/api/user/profile',requireAuth,(req:any,res:any)=>{try{const db=readDb(),u=db.users.find((v:any)=>v.id===req.user.id);const sensitive=req.body.email&&req.body.email.trim().toLowerCase()!==u.email;if(sensitive&&!verifyPassword(req.body.currentPassword||'',u.passwordHash))return res.status(403).json({error:'برای تغییر ایمیل، رمز فعلی را وارد کنید.'});edit(db,u,req.body);if(sensitive)revoke(db,u.id,digestToken(tokenFrom(req)));writeDb(db);addAuditLog('UPDATE_PROFILE',u.name,u.id,req);res.json({user:safeUser(u)})}catch(e:any){res.status(400).json({error:e.message})}})
 app.put('/api/user/password',requireAuth,(req:any,res:any)=>{const db=readDb(),u=db.users.find((v:any)=>v.id===req.user.id);if(!verifyPassword(req.body.currentPassword||'',u.passwordHash))return res.status(403).json({error:'رمز فعلی صحیح نیست.'});if(!validPassword(req.body.newPassword))return res.status(400).json({error:'رمز جدید باید ۱۲ تا ۱۲۸ کاراکتر و شامل حرف بزرگ انگلیسی، رقم انگلیسی و نشانه ویژه ASCII باشد.'});u.passwordHash=hashPassword(req.body.newPassword);u.mustChangePassword=false;delete u.temporaryPasswordExpiresAt;revoke(db,u.id);writeDb(db);res.clearCookie('bionova_session_v3');addAuditLog('CHANGE_PASSWORD',u.name,u.id,req);res.json({success:true,relogin:true})})
 app.put('/api/admin/users/:id/profile',requireSuperAdmin,(req:any,res:any)=>{try{const db=readDb(),u=db.users.find((v:any)=>v.id===req.params.id);if(!u)return res.sendStatus(404);edit(db,u,req.body);revoke(db,u.id,u.id===req.user.id?digestToken(tokenFrom(req)):'');writeDb(db);addAuditLog('EDIT_USER_PROFILE',req.user.name,u.id,req);res.json({user:safeUser(u)})}catch(e:any){res.status(400).json({error:e.message})}})
 app.post('/api/admin/users/:id/password',requireSuperAdmin,(req:any,res:any)=>{const db=readDb(),u=db.users.find((v:any)=>v.id===req.params.id);if(!u)return res.sendStatus(404);if(!verifyPassword(req.body.currentPassword||'',req.user.passwordHash))return res.status(403).json({error:'برای بازنشانی، رمز فعلی خودتان را وارد کنید.'});const password=randomPassword();u.passwordHash=hashPassword(password);u.mustChangePassword=true;u.temporaryPasswordExpiresAt=Date.now()+86400000;revoke(db,u.id);writeDb(db);res.set('Cache-Control','no-store');addAuditLog('RESET_USER_PASSWORD',req.user.name,u.id,req);res.json({success:true,password})})
 app.get('/api/admin/security/ip-bans',requireSuperAdmin,(req:any,res:any)=>res.json({items:readDb().ipBans||[],currentIp:requestIp(req),mode:process.env.TRUST_PROXY_MODE||'direct'}))
 app.post('/api/admin/security/ip-bans',requireSuperAdmin,(req:any,res:any)=>{const ip=canonicalIp(String(req.body.ip||''));if(!isIP(ip)||ip==='127.0.0.1'||ip==='::1'||ip===requestIp(req))return res.status(400).json({error:'IP معتبر وارد کنید؛ IP جاری خودتان یا آدرس محلی مسدود نمی‌شود.'});const db=readDb();db.ipBans ||= [];if(!db.ipBans.some((v:any)=>v.ip===ip))db.ipBans.push({id:crypto.randomUUID(),ip,reason:String(req.body.reason||'').slice(0,300),createdAt:new Date().toISOString(),actorId:req.user.id});writeDb(db);addAuditLog('BAN_IP',req.user.name,ip,req);res.json({items:db.ipBans})})
 app.delete('/api/admin/security/ip-bans/:id',requireSuperAdmin,(req:any,res:any)=>{const db=readDb();db.ipBans=(db.ipBans||[]).filter((v:any)=>v.id!==req.params.id);writeDb(db);addAuditLog('UNBAN_IP',req.user.name,req.params.id,req);res.json({success:true})})
}

export function migrateChatFiles(db:any,root:string){
 if(db.chatStorageV2)return false
 for(const message of db.adminChat||[])if(message.attachmentUrl?.startsWith('data:')){
  const saved=dataUrlUpload(root,message.attachmentName||'attachment.png',message.attachmentUrl)
  message.attachmentUrl=saved.url;message.attachmentName=saved.fileName
 }
 db.chatStorageV2=1;return true
}
