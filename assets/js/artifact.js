/* Parametric 3D object: projected woven torus, no external dependencies. */
(() => {
 const c=document.querySelector('#artifact-canvas'); if(!c||c.closest('.artifact').classList.contains('gpu-ready'))return;
 const ctx=c.getContext('2d'); if(!ctx)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'); let w=0,h=0,scale=1,raf=0,active=true,px=0,py=0,rx=0,ry=0;
 const tau=Math.PI*2, points=[];
 const U=140,V=32;
 for(let i=0;i<U;i++)for(let j=0;j<V;j++){let u=i/U*tau,v=j/V*tau;let R=1.36+.20*Math.cos(3*u),r=.46+.10*Math.cos(3*u+v);let a=R+r*Math.cos(v);points.push([a*Math.cos(u),a*Math.sin(u),r*Math.sin(v)+.38*Math.sin(3*u),i,j]);}
 const resize=()=>{let r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height; c.width=Math.round(w*d);c.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);scale=Math.min(w,h)*.215; if(reduce.matches)draw(0);};
 const draw=(ms)=>{if(!w||!h)return;const t=reduce.matches?0:ms*.00024;rx+=(px-rx)*.045;ry+=(py-ry)*.045;const ax=.68+ry*.32,ay=.28+rx*.44,az=-.35+t*.45;const ca=Math.cos(ax),sa=Math.sin(ax),cb=Math.cos(ay),sb=Math.sin(ay),cz=Math.cos(az),sz=Math.sin(az);const light=document.documentElement.dataset.colorScheme==='light';ctx.clearRect(0,0,w,h);
  const centerX=w*.51,centerY=h*.50; const radius=Math.min(w,h)*.42;
  ctx.strokeStyle=light?'rgba(42,61,30,.17)':'rgba(190,215,180,.17)';ctx.lineWidth=.7;ctx.setLineDash([2,7]);ctx.beginPath();ctx.arc(centerX,centerY,radius,0,tau);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(centerX-radius,centerY);ctx.lineTo(centerX+radius,centerY);ctx.moveTo(centerX,centerY-radius);ctx.lineTo(centerX,centerY+radius);ctx.stroke();
  const projected=points.map(p=>{let[x,y,z]=p;let x0=x*cz-y*sz,y0=x*sz+y*cz,z0=z;let y1=y0*ca-z0*sa,z1=y0*sa+z0*ca;let x1=x0*cb+z1*sb,z2=-x0*sb+z1*cb;let f=5/(5-z2);return [centerX+x1*scale*f,centerY+y1*scale*f,z2,f,p[3],p[4]];});
  const sorted=projected.slice().sort((a,b)=>a[2]-b[2]);
  for(let p of sorted){const [x,y,z,f,i,j]=p;let depth=Math.max(0,Math.min(1,(z+2)/4));let stripe=(j%4===0);let a=(.16+depth*.73)*(stripe?1:.68);let rr=(stripe?1.1:.68)*f;ctx.fillStyle=light?`rgba(37,77,42,${a})`:`rgba(${Math.round(100+depth*130)},${Math.round(160+depth*90)},${Math.round(120+depth*55)},${a})`;ctx.beginPath();ctx.arc(x,y,rr,0,tau);ctx.fill();}
  for(let i=0;i<U;i+=10){ctx.beginPath();for(let j=0;j<=V;j++){let p=projected[i*V+(j%V)];if(j===0)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);}ctx.strokeStyle=light?'rgba(47,82,42,.16)':'rgba(192,255,167,.14)';ctx.stroke();}
  ctx.fillStyle=light?'#486000':'#d5ff68';ctx.beginPath();ctx.arc(centerX+radius*.72,centerY-radius*.69,3,0,tau);ctx.fill();
 };
 const loop=t=>{draw(t);if(active&&!reduce.matches)raf=requestAnimationFrame(loop);};
 new ResizeObserver(resize).observe(c);resize();
 window.addEventListener('pointermove',e=>{px=(e.clientX/innerWidth-.5)*2;py=(e.clientY/innerHeight-.5)*2;},{passive:true});
 new IntersectionObserver(([e])=>{active=e.isIntersecting&&!document.hidden;cancelAnimationFrame(raf);if(active)loop(performance.now());}).observe(c);
 document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);active=!document.hidden;if(active)loop(performance.now());});
 reduce.addEventListener('change',()=>{cancelAnimationFrame(raf);loop(performance.now());});
 new MutationObserver(()=>{if(reduce.matches)draw(0);}).observe(document.documentElement,{attributes:true,attributeFilter:['data-color-scheme']});
 loop(0);
})();
