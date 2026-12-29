'use strict'
const scene = (name='مشهد جديد',shot='',motion='',sound='',caption='') => ({name,shot,motion,sound,caption})
const oldChrono='Chrono, a thin black stick figure with a round white head, thick black outline, no mouth, short amber scarf and cyan band on the left wrist.'
const chrono='Chrono, a thin black stick figure with a round white head, thick black outline, two black dot eyes, a two-tailed orange scarf and a black band with a glowing cyan strip on the left wrist only. Neutral face has no mouth. For shock use raised brows and a small O-shaped mouth. For determination use angled brows.'
const fallingClock='The clock drops with rain and debris. Chrono looks up in shock and raises his arms. His left wristband flashes cyan just before impact. End before contact.'
function updatePilot(p){
  if(p.title==='آخر ثانية' && p.character===oldChrono){
    p.character=chrono
    const first=p.scenes[0]
    if(first.name==='سقوط الساعة' && first.motion==='Tilt up as the clock drops towards him.') first.motion=fallingClock
  }
  return p
}
function pilot(){
  return {title:'آخر ثانية',idea:'بطل بيجمّد الزمن ويكتشف إن فيه حد تاني بيتحكم فيه.',character:chrono,scenes:[
    scene('سقوط الساعة','Chrono looks up in shock in a grey alley under a giant falling clock.',fallingClock,'دقات بطيئة وأزيز معدن'),
    scene('تجميد الزمن','Close shot of Chrono raising his left wrist under the clock.','Pulse cyan light from the band and freeze the clock midair.','شحنة طاقة ثم صمت'),
    scene('القفزة','Chrono leaps across a blue-grey street. Only suspended rain and tiny floating pebbles in the background.','Track his leap and flowing scarf. Keep rain and pebbles frozen.','خطوات وهواء الوشاح'),
    scene('سيد الوقت','Chrono faces the Timekeeper, a crimson silhouette holding a red pocket watch in the upper third.','Reveal the silhouette slowly. Flash the watch at 1.5 seconds.','تكة ساعة جيب بصدى','مش لوحدك في الثانية دي...'),
    scene('رجوع الزمن','Chrono alone, suspended in crimson light in the same grey alley.','Pull him backwards, dim the band and land looking up to match the opening. Use a whip blur if needed.','صوت رجوع ينتهي بأول دقة')
  ]}
}
const reviews = new WeakMap()
function ready(s){
  const r=reviews.get(s)
  return Boolean(r?.url && r.width*16===r.height*9 && r.scores.length===4 && r.scores.every(x=>x===2))
}
function plan(p){
  return {title:p.title,idea:p.idea,character:p.character,width:1080,height:1920,fps:24,duration:p.scenes.length*6,scenes:p.scenes.map((s,i)=>{
    const start=i*6, review=reviews.get(s)
    const imagePrompt=`Vertical 9:16 cinematic 2D. Match the supplied character reference. ${p.character} ${s.shot} Keep bottom 20% clear. No text or watermark.`
    return {...s,start,end:start+6,duration:6,overlay:s.caption.trim()?{text:s.caption,start:start+1.5,end:start+5.5,yPercent:32}:null,imagePrompt,approved:ready(s),scores:review?.scores||null,animationPrompt:ready(s)&&s.motion.trim()?`Animate the approved frame in 9:16. Preserve ${p.character} ${s.motion} Complete action within 6 seconds. Keep the bottom 20% clear throughout. No extra limbs, mirrored accessories or captions.`:null}
  })}
}
function filmScript(data){
  const idea=String(data.idea||'').trim()
  const defined=data.scenes.some(s=>s.shot.trim()||s.motion.trim()||s.caption.trim()||s.sound.trim())
  if(!defined&&!idea)return ''
  const scenes=defined?data.scenes.map((s,i)=>[
    `${s.start}-${s.end}s | ${i+1}. ${s.name}`,
    s.shot.trim(),s.motion.trim(),
    !s.shot.trim()&&!s.motion.trim()?'Develop a connecting shot from the story and scene title.':'',
    s.sound.trim()&&`SFX: ${s.sound.trim()}`,
    s.overlay&&`Arabic overlay only at ${s.overlay.start}-${s.overlay.end}s from film start, centered at ${s.overlay.yPercent}% from top: ${s.overlay.text}`
  ].filter(Boolean).join('\n')).join('\n\n'):'Develop five connected 6-second shots from this idea: hook, complication, action, reveal, payoff. Invent consistent characters and synchronized effects.'
  return [
    `Create one ${defined?data.duration:30}-second vertical 9:16 cinematic 2D short, ${data.width}x${data.height}, ${data.fps} fps.`,
    data.title&&`Working title: ${data.title}`,idea&&`Story: ${idea}`,
    data.character&&`Character continuity: ${data.character}`,
    'Match poses and screen direction across cuts. Keep key action above the bottom 20%. Sound effects only. No narration, dialogue, music or visible text except specified overlays. Never render shot labels.',scenes
  ].filter(Boolean).join('\n\n')
}
if(typeof document!=='undefined') mount()
function mount(){
  const $=id=>document.getElementById(id), key='avd.studio.v1'
  let projects=[pilot()], index=0, current=0, animation=false
  try{
    const saved=JSON.parse(localStorage.getItem(key))
    if(Array.isArray(saved)&&saved.length&&saved.every(p=>p?.scenes?.length&&Array.isArray(p.scenes)&&p.scenes.every(s=>Object.keys(scene()).every(k=>typeof s?.[k]==='string')))) projects=saved.map(updatePilot)
  }catch{$('status').textContent='تعذّر فتح الحفظ المحلي'}
  const project=()=>projects[index], active=()=>project().scenes[current]
  function save(){
    try{localStorage.setItem(key,JSON.stringify(projects));$('status').textContent='اتحفظ محليًا'}catch{$('status').textContent='الحفظ مش متاح، نزّل الخطة'}
  }
  const fields=['title','idea','character'], sceneFields=Object.keys(scene())
  function clearReview(s){
    const r=reviews.get(s)
    if(r?.url) URL.revokeObjectURL(r.url)
    reviews.delete(s)
  }
  const checks=['الرأس والخط الخارجي','نسب الجسم','الملابس والإكسسوارات ومكان السوار','الكادر نظيف وآخر ٢٠٪ فاضية'].map((text,i)=>{
    const label=document.createElement('label'), input=document.createElement('select')
    label.append(text,input);$('checks').append(label)
    for(const n of [0,1,2]) input.add(new Option(`${n} / 2`,n))
    input.onchange=()=>{reviews.get(active()).scores[i]=Number(input.value);refresh()}
    return input
  })
  function refresh(){
    const p=project(),s=active(),r=reviews.get(s),data=plan(p),item=data.scenes[current]
    const script=filmScript(data)
    if($('filmText').value!==script)$('filmStatus').textContent=''
    $('filmText').value=script
    $('filmInfo').textContent=!script?'اكتب الفكرة في «المشروع والشخصية» أو ضيف تفاصيل المشاهد.':data.scenes.some(v=>v.shot.trim()||v.motion.trim()||v.caption.trim()||v.sound.trim())?`${data.scenes.length} مشاهد · ${data.duration} ثانية · من غير رفع صور`:'المولّد هيقسّم الفكرة لـ ٥ مشاهد في ٣٠ ثانية'
    for(const id of ['filmCopy','filmShare','filmSave'])$(id).disabled=!script
    $('heading').textContent=p.title||'مشروع من غير اسم'
    $('stats').textContent=`${data.duration} ثانية · 9:16 · 1080×1920 · 24 fps`
    $('projects').replaceChildren(...projects.map((v,i)=>new Option(v.title||'بدون اسم',i,false,i===index)))
    $('bar').max=p.scenes.length;$('bar').value=p.scenes.filter(ready).length
    $('count').textContent=`${$('bar').value} من ${p.scenes.length} اجتازوا الفحص`
    $('list').replaceChildren(...data.scenes.map((v,i)=>{
      const b=document.createElement('button'),time=document.createElement('small')
      b.textContent=`${v.approved?'✓ ':''}${i+1} · ${v.name}`;time.textContent=`${v.start} – ${v.end} s`;b.append(time)
      b.setAttribute('aria-current',String(i===current));b.onclick=()=>openScene(i);return b
    }))
    $('number').textContent=`مشهد ${current+1}`;$('remove').disabled=p.scenes.length===1
    $('timing').textContent=item.overlay?`من ${item.overlay.start} لـ ${item.overlay.end} ثانية من بداية الفيديو، عند ٣٢٪ من فوق`:''
    $('image').hidden=!r?.url
    if(r?.url) $('image').src=r.url;else $('image').removeAttribute('src')
    $('info').textContent=r?.message||''
    checks.forEach((el,i)=>{el.disabled=!r?.url;el.value=r?.scores?.[i]||0})
    $('verdict').textContent=ready(s)?(item.animationPrompt?'جاهز للتحريك':'اكتب الحركة الأول'):'مستني اجتياز الفحص اليدوي'
    $('animate').disabled=!item.animationPrompt
    if(!item.animationPrompt) animation=false
    $('prompt').value=animation?item.animationPrompt:item.imagePrompt
  }
  function openScene(i){
    current=i;animation=false;$('file').value=''
    for(const k of fields) $(k).value=project()[k]
    for(const k of sceneFields) $(k).value=active()[k]
    refresh()
  }
  for(const k of [...fields,...sceneFields]) $(k).oninput=()=>{
    const target=fields.includes(k)?project():active()
    target[k]=$(k).value
    if(k==='character') project().scenes.forEach(clearReview)
    if(k==='shot') clearReview(active())
    save();refresh()
  }
  $('projects').onchange=e=>{index=Number(e.target.value);openScene(0)}
  $('create').onclick=()=>{index=projects.push({title:'مشروع جديد',idea:'',character:'',scenes:[scene()]})-1;save();openScene(0);$('title').closest('details').open=true;$('title').select()}
  $('add').onclick=()=>{project().scenes.push(scene());save();openScene(project().scenes.length-1)}
  $('remove').onclick=()=>{if(project().scenes.length>1&&confirm('تحذف المشهد ده؟')){clearReview(active());project().scenes.splice(current,1);save();openScene(Math.max(0,current-1))}}
  $('file').onchange=async e=>{
    const file=e.target.files[0],s=active()
    if(!file)return
    clearReview(s)
    const r={scores:[0,0,0,0],message:'بنفحص المقاس…'};reviews.set(s,r);refresh()
    const url=URL.createObjectURL(file),img=new Image()
    try{
      if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error()
      img.src=url;await img.decode()
      if(reviews.get(s)!==r)return
      r.width=img.naturalWidth;r.height=img.naturalHeight
      if(!r.width||r.width*16!==r.height*9)r.message='المقاس لازم يكون رأسي 9:16'
      else{r.url=url;r.message=`${r.width} × ${r.height} بكسل`}
    }catch{r.message='الصورة مش مقروءة، جرّب PNG أو JPEG أو WebP'}finally{if(!r.url)URL.revokeObjectURL(url);refresh()}
  }
  $('still').onclick=()=>{animation=false;refresh()}
  $('animate').onclick=()=>{animation=true;refresh()}
  $('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('prompt').value);$('status').textContent='اتنسخ'}catch{$('prompt').select();$('status').textContent='اضغط Ctrl+C للنسخ'}}
  const filmMessage=text=>{$('filmStatus').textContent=text}
  $('filmCopy').onclick=async()=>{
    try{await navigator.clipboard.writeText($('filmText').value);filmMessage('اتنسخ السكريبت كله. الصقه مرة واحدة في أداة التوليد.')}
    catch{$('filmDetails').open=true;$('filmText').focus();$('filmText').select();filmMessage('النص متحدد، اضغط Ctrl+C للنسخ')}
  }
  $('filmShare').hidden=typeof navigator.share!=='function'
  $('filmShare').onclick=async()=>{
    try{await navigator.share({title:project().title,text:$('filmText').value});filmMessage('اتفتح طلب المشاركة')}
    catch(e){filmMessage(e.name==='AbortError'?'اتلغت المشاركة':'المشاركة مش متاحة، استخدم النسخ أو تنزيل النص')}
  }
  $('filmSave').onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([$('filmText').value],{type:'text/plain;charset=utf-8'}))
    a.download='film-script.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  }
  $('download').onclick=()=>{
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(plan(project()),null,2)],{type:'application/json'}));a.download='production-plan.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  }
  openScene(0)
}
