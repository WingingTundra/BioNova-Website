import {logoParticles} from '@/lib/logoGeometry'
import {useEffect, useRef, useState} from 'react'
import {Link} from 'react-router-dom'
import {ArrowLeft, ArrowDown, HeartPulse, GraduationCap, Microscope, Pause, Play} from 'lucide-react'
import './home-experience.css'

// A locally rendered perspective scene: no models, remote assets or server requests.
function MolecularScene({paused}: {paused: boolean}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const node = canvas.current!
    const ctx = node.getContext('2d')
    if (!ctx) return
    const mobile=matchMedia('(max-width: 640px)')
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    let dark=document.documentElement.classList.contains('dark')
    let disposed=false,width=0,height=0,frame=0,visible=true,rotation=0,last=0,progress=0,targetProgress=0,scrollDirty=true
    let count=mobile.matches?64:88,targets=logoParticles(count*2)
    const section=node.closest('section')!
    const sprites:HTMLCanvasElement[]=[]
    function makeSprites(){
      sprites.length=0
      for(const color of dark?['95,236,213','190,167,255']:['19,112,112','100,58,179']){
        const sprite=document.createElement('canvas');sprite.width=sprite.height=48
        const pen=sprite.getContext('2d')!,glow=pen.createRadialGradient(22,22,0,24,24,24)
        glow.addColorStop(0,'rgba(239,255,255,.96)');glow.addColorStop(.23,`rgba(${color},.95)`);glow.addColorStop(.5,`rgba(${color},.4)`);glow.addColorStop(1,`rgba(${color},0)`)
        pen.fillStyle=glow;pen.fillRect(0,0,48,48);sprites.push(sprite)
      }
    }
    function schedule(){if(!disposed&&!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw)}
    const themeObserver=new MutationObserver(()=>{dark=document.documentElement.classList.contains('dark');makeSprites();schedule()})
    themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class']})
    const resize=()=>{
      const box=node.getBoundingClientRect();width=box.width;height=box.height
      count=mobile.matches?64:88;targets=logoParticles(count*2)
      const dpr=Math.min(devicePixelRatio||1,mobile.matches?1:1.5)
      node.width=Math.round(width*dpr);node.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)
      scrollDirty=true;schedule()
    }
    const scroll=()=>{scrollDirty=true;schedule()}
    function draw(now:number){
      frame=0;if(!width||!height)return
      const dt=last?Math.min(now-last,48):16.7;last=now
      if(scrollDirty){
        const box=section.getBoundingClientRect()
        targetProgress=mobile.matches?Math.max(0,Math.min(1,(innerHeight*.72-node.getBoundingClientRect().top)/(innerHeight*.65))):Math.max(0,Math.min(1,-box.top/Math.max(1,box.height-innerHeight)))
        scrollDirty=false
      }
      progress+= (targetProgress-progress)*(reduced.matches?1:1-Math.exp(-dt/95))
      if(Math.abs(targetProgress-progress)<.0002)progress=targetProgress
      section.classList.toggle('is-discover',progress>.42)
      const moving=!paused&&!reduced.matches
      if(moving)rotation+=dt*.00012
      const morph=reduced.matches?0:Math.min(1,progress/.5)
      const rawLogo=Math.max(0,Math.min(1,(progress-.32)/.38))
      const logo=reduced.matches?0:rawLogo*rawLogo*(3-2*rawLogo)
      const angle=rotation+morph*2.4,cos=Math.cos(angle),sin=Math.sin(angle),tilt=.22+morph*.25,ct=Math.cos(tilt),st=Math.sin(tilt)
      ctx!.clearRect(0,0,width,height)
      const size=Math.min(width*.8,height*.75)
      const points:{x:number,y:number,z:number,r:number,group:number,strand:number}[]=[]
      for(let strand=0;strand<2;strand++)for(let i=0;i<count;i++){
        const t=i/(count-1),a=t*Math.PI*5+strand*Math.PI,index=strand*count+i
        const phi=Math.acos(1-2*((i*2+strand+.5)/(count*2))),theta=(i*2+strand)*2.399963
        const x=Math.cos(a)*.24*(1-morph)+Math.sin(phi)*Math.cos(theta)*.47*morph
        const y=(t-.5)*1.05*(1-morph)+Math.cos(phi)*.47*morph
        const z=Math.sin(a)*.24*(1-morph)+Math.sin(phi)*Math.sin(theta)*.47*morph
        const rx=x*cos+z*sin,rz=-x*sin+z*cos,ry=y*ct-rz*st,depth=y*st+rz*ct,perspective=2.7/(2.7+depth),target=targets[index]
        // Stable, small variations keep the brand silhouette while loosening the rigid rows.
        const phase=index*2.399963,breath=moving&&!mobile.matches?Math.sin(rotation*.8+phase)*.002:0
        const organicX=(Math.sin(phase)*.005+breath)*(1-logo),organicY=(Math.cos(phase*1.17)*.005+breath)*(1-logo)
        points.push({x:width/2+(rx*perspective*(1-logo)+(target.x*.9+organicX)*logo)*size,y:height/2+(ry*perspective*(1-logo)+(target.y*.9+organicY)*logo)*size,z:depth*(1-logo),group:target.group,r:(3.1+perspective*1.7)*Math.max(.7,width/580)*(1+Math.sin(phase)*.13),strand})
      }
      ctx!.lineWidth=.8
      for(let strand=0;strand<2;strand++){
        ctx!.strokeStyle=dark?(strand?'rgba(190,167,255,.48)':'rgba(95,236,213,.4)'):(strand?'rgba(100,58,179,.45)':'rgba(19,112,112,.4)')
        ctx!.beginPath()
        for(let i=0;i<count-1;i++){
          const p=points[strand*count+i],next=points[strand*count+i+1]
          if(logo<.6||next.group===p.group){ctx!.moveTo(p.x,p.y);ctx!.lineTo(next.x,next.y)}
        }
        ctx!.stroke()
      }
      if(logo<.99){ctx!.strokeStyle=`rgba(166,193,240,${(.18*(1-morph)+.035)*(1-logo)})`;ctx!.beginPath();for(let i=0;i<count;i+=3){ctx!.moveTo(points[i].x,points[i].y);ctx!.lineTo(points[count+i].x,points[count+i].y)}ctx!.stroke()}
      if(logo>.05){
        ctx!.strokeStyle=dark?`rgba(193,174,255,${logo*.65})`:`rgba(91,58,158,${logo*.65})`;ctx!.beginPath()
        for(let i=0;i<points.length-1;i++)if(points[i].group===points[i+1].group){ctx!.moveTo(points[i].x,points[i].y);ctx!.lineTo(points[i+1].x,points[i+1].y)}ctx!.stroke()
        ctx!.globalAlpha=logo;ctx!.fillStyle=dark?'#ddd1ff':'#523183';ctx!.font=`600 ${Math.max(16,size*.065)}px Vazirmatn`;ctx!.textAlign='center';ctx!.fillText('B I O N O V A',width/2,height/2+size*.5);ctx!.globalAlpha=1
      }
      // Cached sprites replace hundreds of radial-gradient allocations per frame.
      for(const p of points){const radius=p.r*(2.6-logo*.9);ctx!.globalAlpha=Math.max(.5,Math.min(1,.92-p.z*.3));ctx!.drawImage(sprites[p.strand],p.x-radius,p.y-radius,radius*2,radius*2)}ctx!.globalAlpha=1
      if(progress!==targetProgress||moving&&(!mobile.matches||logo<.999))schedule()
    }
    makeSprites()
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){last=0;scrollDirty=true;schedule()}else{cancelAnimationFrame(frame);frame=0}},{rootMargin:'80px'})
    observer.observe(node)
    const sizes=new ResizeObserver(resize);sizes.observe(node)
    const visibility=()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0}else{last=0;scrollDirty=true;schedule()}}
    window.addEventListener('scroll',scroll,{passive:true});document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',schedule);mobile.addEventListener('change',resize)
    resize();document.fonts.ready.then(()=>{if(!disposed)schedule()})
    return()=>{disposed=true;cancelAnimationFrame(frame);themeObserver.disconnect();observer.disconnect();sizes.disconnect();window.removeEventListener('scroll',scroll);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',schedule);mobile.removeEventListener('change',resize)}

  },[paused])
  return <canvas ref={canvas} aria-hidden="true" className="nova-molecule" />
}

export function HomeExperience(){
  const [paused,setPaused]=useState(false)
  return <>
    <section className="nova-journey" aria-label="از یادگیری تا کشف با بایونوا">
      <span id="nova-discover" className="nova-discover-marker" aria-hidden="true"/>
      <div className="nova-stage">
        <div className="nova-orbit nova-orbit-one"/><div className="nova-orbit nova-orbit-two"/>
        <div className="nova-stage-inner container-x">
          <div className="nova-copy-stack"><div className="nova-hero-copy">
            <p className="nova-eyebrow"><span/>زیست‌بوم آموزش و پژوهش علوم پزشکی</p>
            <h1>از یادگیری،<br/>تا <em>کشفِ فردا.</em></h1>
            <p className="nova-intro">هر کشف بزرگ، با یک پرسش آغاز می‌شود.<br/>با بایونوا، مسیر دانش را به تجربه‌ای تازه تبدیل کنید.</p>
            <div className="nova-actions"><Link to="/#learning-paths" className="nova-primary">مسیر خود را پیدا کنید <ArrowLeft size={19}/></Link><Link to="/about" className="nova-secondary">دنیای بایونوا <ArrowLeft size={17}/></Link></div>
            <div className="nova-hero-meta"><span>آموزش سلامت</span><i/><span>مهارت‌های بالینی</span><i/><span>توانمندسازی پژوهشی</span></div>
          </div>
      <div className="nova-discover"><p className="nova-eyebrow">دانش، وقتی به هم می‌پیوندد</p><h2>دانش، به هم می‌پیوندد.<br/><span>بایونوا شکل می‌گیرد.</span></h2><p>از شناخت بهتر سلامت تا مهارت‌های تخصصی و نخستین قدم‌های پژوهش؛ مسیر شما در بایونوا ادامه دارد.</p><Link to="/#learning-paths" className="nova-secondary">قدم بعدی شما <ArrowDown size={17}/></Link></div>
          </div>
          <div className="nova-science">
            <div className="nova-science-caption" dir="ltr"><span>THE SCIENCE OF POSSIBILITY</span><span className="nova-live">BIONOVA / 01</span></div>
            <div className="nova-science-ring"/><MolecularScene paused={paused}/>
            <span className="nova-coordinate" dir="ltr">LEARN. CONNECT. DISCOVER.</span>
            <div className="nova-science-bottom"><span>از ساختار حیات، تا نشان بایونوا</span><button type="button" onClick={()=>setPaused(!paused)} aria-label={paused?'پخش حرکت سه‌بعدی':'توقف حرکت سه‌بعدی'} aria-pressed={paused}>{paused?<Play size={14}/>:<Pause size={14}/>}</button></div>
          </div>
        </div>
        <div className="nova-stage-footer container-x"><Link to="/#nova-discover"><ArrowDown size={17}/><span>اسکرول کنید؛ کشف ادامه دارد</span></Link><span dir="ltr">A NEW PERSPECTIVE ON HEALTH</span></div>
      </div>

    </section>
    <section id="learning-paths" className="nova-paths container-x">
      <div className="nova-section-top"><div><p className="nova-eyebrow">YOUR NEXT CHAPTER</p><h2>یک نقطهٔ شروع،<br/><span>سه مسیر برای پیشرفت.</span></h2></div><p>برای هر مرحله از مسیر شما،<br/>دنیایی از یادگیری در دسترس است.</p></div>
      <div className="nova-path-grid">{[
        {number:'01',Icon:HeartPulse,title:'سلامت، به زبان ساده',label:'برای بیمار و خانواده',description:'راهنماهای کاربردی برای شناخت بیماری‌ها، مراقبت در منزل و تصمیم‌های آگاهانه‌تر.',to:'/patient-education',action:'آموزش بیمار و خانواده',color:'mint'},
        {number:'02',Icon:GraduationCap,title:'دانش را به مهارت تبدیل کنید',label:'برای دانشجویان و کادر درمان',description:'دپارتمان‌های تخصصی، آموزش‌های بالینی و آزمون‌هایی برای عمیق‌تر یاد گرفتن.',to:'/departments',action:'ورود به دپارتمان‌های بالینی',color:'purple'},
        {number:'03',Icon:Microscope,title:'از پرسش، تا پژوهش',label:'برای پژوهشگران علوم پزشکی',description:'آموزش مهارت‌های پژوهشی، تازه‌های علم و راهنمایی در مسیر نگارش و انتشار مقاله.',to:'/research-education',action:'کشف مرکز پژوهش',color:'peach'}
      ].map(({number,Icon,title,label,description,to,action,color})=><Link key={number} to={to} className={`nova-path nova-path-${color}`}><div className="nova-path-top"><Icon size={29} strokeWidth={1.4}/><span dir="ltr">/{number}</span></div><p className="nova-path-label">{label}</p><h3>{title}</h3><p className="nova-path-description">{description}</p><div className="nova-path-action">{action}<ArrowLeft size={21}/></div></Link>)}</div>
    </section>
  </>
}
