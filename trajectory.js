// A procedural 3D study. No experimental trajectories or external dependencies.
export function mountTrajectory(canvas){
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 const host=canvas.parentElement, tau=2*Math.PI, N=175;
 const colors=['67,111,221','40,142,160','109,98,217'];
 let w=0,h=0,scale=1,angle=0,clock=0,raf=0,previous=0,paused=false,visible=true,drift=0,tilt=0,goalX=0,goalY=0,active=0;
 const tracks=colors.map((color,j)=>({color,points:Array.from({length:N+1},(_,i)=>{
   const t=i/N*tau,phase=j*tau/3,r=.87+.16*Math.cos(3*t+phase);
   return [r*Math.cos(t+phase), .53*Math.sin(t*2+phase)+.09*Math.cos(t*3), r*Math.sin(t+phase)];
 })}));
 function draw(){
  ctx.clearRect(0,0,w,h);
  const a=.42+angle+drift, b=.46+tilt, ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  const project=([x,y,z])=>{
   const rx=x*ca-z*sa,rz=z*ca+x*sa, ry=y*cb-rz*sb, depth=rz*cb+y*sb, pp=1/(1-depth*.19);
   return [w*.5+rx*scale*pp,h*.49-ry*scale*pp,depth,pp];
  };
  const circle=(x,y,r,color)=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=color;ctx.fill()};
  const line=(pts,color,width)=>{
   ctx.beginPath();pts.forEach((p,i)=>{const [x,y]=project(p);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)});
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  };
  for(const radius of [.48,.84,1.16,1.46]){
   const ring=Array.from({length:73},(_,i)=>{const t=tau*i/72;return [radius*Math.cos(t),-.39,radius*Math.sin(t)]});
   line(ring,'rgba(107,143,202,.23)',.8);
  }
  for(let i=0;i<8;i++){const t=tau*i/8;line([[0,-.39,0],[1.48*Math.cos(t),-.39,1.48*Math.sin(t)]],'rgba(104,139,193,.14)',.8)}
  line([[0,-.39,0],[0,.88,0]],'rgba(77,103,152,.21)',1);
  const axes=project([0,.88,0]);circle(axes[0],axes[1],2,'#9eb5d8');
  // Sort by depth so the front of each arc remains crisp while distant lines recede.
  const segments=[];
  const projections=tracks.map(({color,points},j)=>{
   const pixel=points.map(project);
   for(let i=1;i<pixel.length;i++)segments.push([pixel[i-1],pixel[i],color,j]);
   return pixel;
  });
  segments.sort((u,v)=>(u[0][2]+u[1][2])-(v[0][2]+v[1][2]));
  ctx.lineCap='round';
  for(const [u,v,color,j] of segments){
   const depth=(u[2]+v[2])*.5;
   ctx.beginPath();ctx.moveTo(u[0],u[1]);ctx.lineTo(v[0],v[1]);ctx.strokeStyle='rgba('+color+','+(j===active?.62+.18*(depth+1):.23+.11*(depth+1))+')';ctx.lineWidth=(j===active?1.88:.93)+u[3]*.42;ctx.stroke();
  }
  projections.forEach((track,j)=>{
   for(let k=0;k<(j===active?5:2);k++){
    const index=(Math.round(clock*21)+j*44+k*30)%N, [x,y,depth,pp]=track[index];
    const r=k===0&&j===active?5.8:2.15, c=colors[j];
    if(k===0&&j===active){circle(x,y,13*pp,'rgba('+c+',.10)');circle(x,y,8*pp,'rgba('+c+',.17)')}
    circle(x,y,r*pp,'rgba('+c+','+(j===active?(k===0?.96:.67):.53)+')');
    if(k===0&&j===active)circle(x,y,2.2*pp,'#fff');
   }
  });
 }
 function size(){
  const box=host.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.7);w=box.width;h=box.height;
  if(!w||!h)return;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);scale=Math.min(w*.285,h*.42);draw();host.classList.add('live');
 }
 function step(t){
  raf=0;if(paused||document.hidden||!visible)return;
  if(!previous||t-previous>=28){
   const dt=previous?Math.min(.067,(t-previous)/1000):0;previous=t;
   clock+=dt;angle=(angle+dt*.13)%tau;drift+=(goalX-drift)*.13;tilt+=(goalY-tilt)*.13;draw();
  }
  raf=requestAnimationFrame(step);
 }
 function start(){
  if(raf)cancelAnimationFrame(raf);
  raf=0;previous=0;if(!paused&&!document.hidden&&visible)raf=requestAnimationFrame(step);
 }
 const fine=matchMedia('(pointer: fine)');
 host.addEventListener('pointermove',e=>{if(paused||!fine.matches)return;const r=host.getBoundingClientRect();goalX=((e.clientX-r.left)/r.width-.5)*.45;goalY=((e.clientY-r.top)/r.height-.5)*.26;},{passive:true});
 host.addEventListener('pointerleave',()=>{goalX=goalY=0});
 if('ResizeObserver' in window)new ResizeObserver(size).observe(host);else window.addEventListener('resize',size);
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;start()}).observe(host);
 document.addEventListener('visibilitychange',start);size();start();
 return {setPaused(value){paused=value;start()},selectTrack(index){active=index;canvas.dataset.track=String(index);if(w&&h)draw()}};
}
