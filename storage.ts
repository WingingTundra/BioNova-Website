import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
export const MAX_UPLOAD_BYTES=100*1024*1024
export function localAsset(root:string,url:unknown,extension?:string){
 if(typeof url!=='string'||!url.startsWith('/')||url.startsWith('//')||/[?#\0]/.test(url))return false
 const publicRoot=path.resolve(root,'public'), file=path.resolve(publicRoot,'.'+url)
 if(!file.startsWith(publicRoot+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return false
 if(!fs.realpathSync(file).startsWith(fs.realpathSync(publicRoot)+path.sep))return false
 return !extension||path.extname(file).toLowerCase()===extension
}
export function saveUpload(root:string,fileName:string,bytes:Buffer){
 const ext=path.extname(fileName).toLowerCase()
 const zip=bytes[0]===80&&bytes[1]===75
 const text=['.txt','.csv','.json'].includes(ext)?bytes.toString('utf8'):'';const safeText=!!text&&!bytes.includes(0)&&Buffer.from(text,'utf8').equals(bytes);let json=false;if(ext==='.json')try{JSON.parse(text.replace(/^\uFEFF/,''));json=true}catch{}
 const ole=bytes.subarray(0,8).equals(Buffer.from([208,207,17,224,161,177,26,225]));
 const signatures:Record<string,boolean>={
 '.txt':safeText,'.csv':safeText,'.json':safeText&&json,'.doc':ole,'.xls':ole,'.ppt':ole,'.gif':/^GIF8[79]a/.test(bytes.subarray(0,6).toString()),
 '.pdf':bytes.subarray(0,5).toString()==='%PDF-','.docx':zip,'.pptx':zip,'.xlsx':zip,'.zip':zip,
 '.png':bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),'.jpg':bytes[0]===255&&bytes[1]===216,'.jpeg':bytes[0]===255&&bytes[1]===216,
 '.webp':bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP',
 '.wav':bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WAVE',
 '.mp3':bytes.subarray(0,3).toString()==='ID3'||bytes[0]===255&&(bytes[1]&224)===224,
 '.mp4':bytes.subarray(4,8).toString()==='ftyp','.m4a':bytes.subarray(4,8).toString()==='ftyp', '.ogg':bytes.subarray(0,4).toString()==='OggS',
 }
 if(!signatures[ext]||bytes.length===0||bytes.length>MAX_UPLOAD_BYTES)throw Error('فرمت واقعی فایل مجاز نیست یا حجم از ۱۰۰ مگابایت بیشتر است.')
 const directory=path.resolve(root,'public/uploads');fs.mkdirSync(directory,{recursive:true})
 const name=crypto.randomUUID()+ext,file=path.join(directory,name);fs.writeFileSync(file+'.tmp',bytes,{mode:0o640});fs.renameSync(file+'.tmp',file)
 return {url:'/uploads/'+name,fileName:path.basename(fileName),fileSize:bytes.length}
}
export function dataUrlUpload(root:string,fileName:string,dataUrl:string){
 const m=dataUrl.match(/^data:([^;,]+);base64,([A-Za-z0-9+/=]+)$/);if(!m)throw Error('ساختار فایل نامعتبر است.')
 return saveUpload(root,fileName,Buffer.from(m[2],'base64'))
}
export function validateFileReferences(root:string,value:any,trail=''):string|null{
 if(!value||typeof value!=='object'||Buffer.isBuffer(value))return null
 for(const [key,item] of Object.entries(value)){
  const next=trail+'.'+key
  if(typeof item==='string'&&item&&(['fileUrl','audioUrl','imageUrl','avatarUrl','bannerUrl','coverUrl','coverImage','authorAvatarUrl','receiptImageUrl'].includes(key)||(key==='url'&&trail.includes('recordings')))){
   if(!localAsset(root,item))return 'فایل باید ابتدا روی همین سرور بارگذاری شود: '+key
  }
  if(item&&typeof item==='object'){const error=validateFileReferences(root,item,next);if(error)return error}
 }
 return null
}
