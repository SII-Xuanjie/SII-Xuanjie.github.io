import { photos } from './photos.js';
const q=(s)=>document.querySelector(s), qa=(s)=>[...document.querySelectorAll(s)];
const view=q('#lightbox'), lang=q('#lang'), area=q('#gallery'), filter=q('.filter');
const featured=['jiawutai','yubeng-lake','bosnia','gongga','egypt','georgia'];
const ranked=[...photos].sort((a,b)=>(featured.includes(a.key)?featured.indexOf(a.key):90)-(featured.includes(b.key)?featured.indexOf(b.key):90));
const content=qa('[data-zh]').map(el=>[el,el.textContent,el.dataset.zh]);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let zh=false, category='all', visible=[], current=0, paused=false, afterFocus=null;
try{zh=localStorage.getItem('xm-language')==='zh'}catch{}
const pick=(a,b)=>zh?b:a;
const on=()=>pick('Pause motion','暂停动态背景'),off=()=>pick('Resume motion','开启动态背景');
function fill(){
 visible=ranked.filter(p=>category==='all'||p.group===category);
 area.replaceChildren(...visible.map((p,i)=>{
  const b=document.createElement('button'), im=new Image(), cap=document.createElement('span');
  b.className='photo';b.type='button';im.src='./assets/'+p.key+'-t.webp';im.alt='';im.loading=i<2?'eager':'lazy';im.decoding='async';
  cap.textContent=pick(p.en,p.zh);b.append(im,cap);b.onclick=()=>{afterFocus=b;show(i);view.showModal()};
  return b;
 }));
 q('#count').textContent=visible.length+pick(' PHOTOS',' 张照片');
}
function show(i){
 current=(i+visible.length)%visible.length;
 const p=visible[current], label=pick(p.en,p.zh);
 q('#large').src='./assets/'+p.key+'.webp';q('#large').alt=label;q('#caption').textContent=label+' · '+(current+1)+' / '+visible.length;
}
for(const b of qa('[data-filter]'))b.addEventListener('click',()=>{
 category=b.dataset.filter;for(const item of qa('[data-filter]'))item.setAttribute('aria-pressed',String(item===b));fill();
});
q('#previous').onclick=()=>show(current-1);q('#next').onclick=()=>show(current+1);q('#close').onclick=()=>view.close();
view.addEventListener('click',e=>{if(e.target===view)view.close()});
view.addEventListener('close',()=>afterFocus?.focus());
view.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1))}});
function language(){
 for(const [el,en,ch] of content)el.textContent=pick(en,ch);
 document.documentElement.lang=pick('en','zh-CN');
 document.title=pick('Xuanjie Mao / 毛宣杰 · Research & Field Notes','毛宣杰 / Xuanjie Mao · 研究与山野手记');
 lang.textContent=pick('中文','EN');lang.lang=pick('zh-CN','en');lang.setAttribute('aria-label',pick('Switch to Chinese','切换到英文'));
 q('.portrait img').alt=pick('Portrait of Xuanjie Mao','毛宣杰的头像');
 q('.nav nav').setAttribute('aria-label',pick('Sections','网站栏目'));filter.setAttribute('aria-label',pick('Filter photos','筛选照片'));
 view.setAttribute('aria-label',pick('Photo viewer','照片查看器'));
 q('#previous').setAttribute('aria-label',pick('Previous photo','上一张照片'));q('#next').setAttribute('aria-label',pick('Next photo','下一张照片'));q('#close').setAttribute('aria-label',pick('Close photo','关闭照片'));
 q('#motion').textContent=paused?off():on();fill();
}
lang.onclick=()=>{zh=!zh;try{localStorage.setItem('xm-language',zh?'zh':'en')}catch{}language()};
language();

// Decorative motion shares one pause state and respects the operating-system preference.
import { mountTrajectory } from './trajectory.js?v=4';
const motion=q('#motion'), canvas=q('#terrain');
let animation=null;
function syncMotion(){
 document.documentElement.classList.toggle('motion-off',paused);
 motion.textContent=paused?off():on();
 animation?.setPaused(paused);
}
function applyPreference(){paused=reduced.matches;syncMotion()}
applyPreference();
animation=mountTrajectory(canvas);
if(animation){
 motion.hidden=false;
 motion.onclick=()=>{paused=!paused;syncMotion()};
 syncMotion();
}
reduced.addEventListener('change',applyPreference);
const trackGroup=q('.track-tabs'), trackButtons=qa('.track-tab'), trackPanels=qa('.track-detail');
function trackLanguage(){trackGroup.setAttribute('aria-label',pick('Research directions','研究主线'))}
function selectTrack(index,focus=false){
 trackButtons.forEach((button,i)=>{
  const active=i===index;
  button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;
  trackPanels[i].hidden=!active;
 });
 animation?.selectTrack(index);
 if(focus)trackButtons[index].focus();
}
trackLanguage();lang.addEventListener('click',trackLanguage);
trackButtons.forEach((button,i)=>{
 button.addEventListener('click',()=>selectTrack(i));
 button.addEventListener('keydown',event=>{
  const n=trackButtons.length;
  const target={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[event.key];
  if(target!==undefined){event.preventDefault();selectTrack(target,true)}
 });
});
selectTrack(0);
if('IntersectionObserver' in window && typeof Element.prototype.animate==='function'){
 const entries=qa('.section-header,.paper,.project-card,.academic-grid,.contact-grid');
 const io=new IntersectionObserver(items=>{
  for(const item of items) if(item.isIntersecting){
   io.unobserve(item.target);
   if(!paused&&!reduced.matches) item.target.animate(
    [{opacity:.54,transform:'translateY(13px)'},{opacity:1,transform:'none'}],
    {duration:560,easing:'cubic-bezier(.18,.73,.28,1)'}
   );
  }
 },{threshold:.10});
 entries.forEach(node=>io.observe(node));
}
