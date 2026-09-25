import {forwardRef,useEffect,useImperativeHandle,useMemo,useRef,useState} from 'react';
import {indexLeaves,visibleLeaves,stageIndex,type Leaf} from './model';
export type TreeHandle={focus:(leaf:Leaf)=>void;zoom:(factor:number)=>void;reset:()=>void};
const noFresh=new Set<string>();
type Hit={x:number;y:number;leaves:Leaf[]};
const initial={x:500,y:500,zoom:1};
export const TreeCanvas=forwardRef<TreeHandle,{leaves:Leaf[];fresh?:Set<string>;matches:Set<string>;selected:string|null;label:string;onSelect:(leaf:Leaf)=>void}>(function TreeCanvas({leaves,fresh=noFresh,matches,selected,label,onSelect},ref){
 const canvas=useRef<HTMLCanvasElement>(null);const [size,setSize]=useState({w:300,h:400});const [view,setView]=useState(initial);const hits=useRef<Hit[]>([]);const pointers=useRef(new Map<number,{x:number;y:number}>());const dragged=useRef(false);const travel=useRef(0);
 const animated=useRef(new Set<string>());
 const grid=useMemo(()=>indexLeaves(leaves),[leaves]);const growth=[.24,.34,.46,.60,.76,.9,1][stageIndex(leaves.length)];
 const base=Math.min(size.w/1000,size.h/1000)*.96;const scale=base*view.zoom;
 const toWorld=(x:number,y:number)=>({x:(x-size.w/2)/scale+view.x,y:(y-size.h/2)/scale+view.y});
 useImperativeHandle(ref,()=>({focus:leaf=>setView({x:500+(leaf.x-500)*growth,y:860+(leaf.y-860)*growth,zoom:8}),zoom:factor=>setView(v=>({...v,zoom:Math.min(32,Math.max(1,v.zoom*factor))})),reset:()=>setView(initial)}),[growth]);
 useEffect(()=>{const node=canvas.current;if(!node)return;const observer=new ResizeObserver(entries=>{const {width,height}=entries[0].contentRect;setSize({w:Math.max(1,width),h:Math.max(1,height)});});observer.observe(node);return()=>observer.disconnect();},[]);
 useEffect(()=>{
  const node=canvas.current;if(!node)return;const ctx=node.getContext('2d');if(!ctx)return;
  const newlyAdded=leaves.filter(l=>fresh.has(l.key)&&!animated.current.has(l.key));for(const l of newlyAdded)animated.current.add(l.key);
  const animate=newlyAdded.length>0&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;const started=performance.now();let frame=0;
  const paint=()=>{
   const dpr=Math.min(window.devicePixelRatio||1,2);node.width=size.w*dpr;node.height=size.h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,size.w,size.h);
   const sky=ctx.createLinearGradient(0,0,0,size.h);sky.addColorStop(0,'#f0f8ff');sky.addColorStop(1,'#eef4e9');ctx.fillStyle=sky;ctx.fillRect(0,0,size.w,size.h);
   ctx.save();ctx.translate(size.w/2,size.h/2);ctx.scale(scale,scale);ctx.translate(-view.x,-view.y);
   ctx.fillStyle='#dbe6cf';ctx.beginPath();ctx.ellipse(500,886,270,30,0,0,Math.PI*2);ctx.fill();
   ctx.translate(500,860);ctx.scale(growth,growth);ctx.translate(-500,-860);
   ctx.lineCap='round';ctx.strokeStyle='#8c6546';ctx.lineWidth=35;ctx.beginPath();ctx.moveTo(500,865);ctx.bezierCurveTo(455,680,540,525,494,310);ctx.stroke();
   for(let i=0;i<(leaves.length?8:0);i++){const side=i%2?1:-1;const y=730-i*53;ctx.lineWidth=19-i*1.6;ctx.beginPath();ctx.moveTo(497,y);ctx.quadraticCurveTo(500+side*90,y-30,500+side*(140+i*13),y-150);ctx.stroke();}
   if(!leaves.length){ctx.strokeStyle='#579764';ctx.lineWidth=14;ctx.beginPath();ctx.moveTo(494,310);ctx.quadraticCurveTo(430,265,420,285);ctx.moveTo(494,310);ctx.quadraticCurveTo(550,250,570,273);ctx.stroke();}
   ctx.restore();
   const worldLeft=view.x-size.w/(2*scale),worldTop=view.y-size.h/(2*scale);
   const visible=visibleLeaves(grid,500+(worldLeft-500)/growth-50,860+(worldTop-860)/growth-50,500+(worldLeft+size.w/scale-500)/growth+50,860+(worldTop+size.h/scale-860)/growth+50);
   const groups=new Map<string,Hit>();
   for(const leaf of visible){const x=(500+(leaf.x-500)*growth-view.x)*scale+size.w/2,y=(860+(leaf.y-860)*growth-view.y)*scale+size.h/2;const cell=`${Math.floor(x/24)},${Math.floor(y/24)}`;const group=groups.get(cell)??{x:0,y:0,leaves:[]};group.x+=x;group.y+=y;group.leaves.push(leaf);groups.set(cell,group);}
   const draw=(leaf:Leaf,x:number,y:number,r:number)=>{
    ctx.save();ctx.translate(x,y);ctx.globalAlpha=matches.has(leaf.key)?1:.12;ctx.beginPath();ctx.moveTo(-r,0);ctx.bezierCurveTo(-r/2,-r,r,-r,r,0);ctx.bezierCurveTo(r/2,r,-r,r,-r,0);ctx.closePath();ctx.fillStyle=leaf.topics[0].color;ctx.fill();
    if(leaf.topics.length>1){ctx.save();ctx.clip();leaf.topics.forEach((topic,i)=>{ctx.fillStyle=topic.color;ctx.fillRect(-r+i*2*r/leaf.topics.length,-r,2*r/leaf.topics.length,2*r);});ctx.restore();}
    ctx.strokeStyle=leaf.key===selected?'#163d65':'#ffffffaa';ctx.lineWidth=leaf.key===selected?3:1;ctx.stroke();
    if(leaf.learned&&r>=9){ctx.strokeStyle='#163d35';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-4,0);ctx.lineTo(-1,3);ctx.lineTo(5,-3);ctx.stroke();}ctx.restore();
   };
   const nextHits:Hit[]=[];
   for(const group of groups.values()){
    group.x/=group.leaves.length;group.y/=group.leaves.length;
    if(group.leaves.length===1){draw(group.leaves[0],group.x,group.y,Math.min(17,7+view.zoom));}
    else{
     const active=group.leaves.filter(l=>matches.has(l.key));const samples=active.length?active:group.leaves;
     draw(samples[0],group.x-4,group.y-3,12);draw(samples[Math.floor(samples.length/2)],group.x+4,group.y+3,12);
     if(view.zoom>=2){ctx.globalAlpha=active.length?1:.2;ctx.fillStyle='#142f49';ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(group.leaves.length),group.x,group.y);ctx.globalAlpha=1;}
    }
    nextHits.push(group);
   }
   const picked=leaves.find(l=>l.key===selected);if(picked){const x=(500+(picked.x-500)*growth-view.x)*scale+size.w/2,y=(860+(picked.y-860)*growth-view.y)*scale+size.h/2;draw(picked,x,y,18);nextHits.push({x,y,leaves:[picked]});}
   hits.current=nextHits;
   const elapsed=performance.now()-started;if(animate&&elapsed<700){ctx.strokeStyle='#2478c9';ctx.globalAlpha=1-elapsed/700;ctx.lineWidth=2;for(const leaf of newlyAdded.slice(0,100)){const x=(500+(leaf.x-500)*growth-view.x)*scale+size.w/2,y=(860+(leaf.y-860)*growth-view.y)*scale+size.h/2;ctx.beginPath();ctx.arc(x,y,12+elapsed/25,0,Math.PI*2);ctx.stroke();}ctx.globalAlpha=1;frame=requestAnimationFrame(paint);}
  };frame=requestAnimationFrame(paint);return()=>cancelAnimationFrame(frame);
 },[leaves,fresh,grid,growth,matches,selected,size,view,scale]);
 return <canvas ref={canvas} role="img" aria-label={label} className="h-full w-full touch-none rounded-2xl" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.current.size===1){dragged.current=false;travel.current=0;}else dragged.current=true;}} onPointerMove={e=>{
  const old=pointers.current.get(e.pointerId);if(!old)return;const before=[...pointers.current.values()];pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const dx=e.clientX-old.x,dy=e.clientY-old.y;travel.current+=Math.hypot(dx,dy);if(travel.current>5)dragged.current=true;
  if(before.length===2){const after=[...pointers.current.values()];const prev=Math.hypot(before[0].x-before[1].x,before[0].y-before[1].y),next=Math.hypot(after[0].x-after[1].x,after[0].y-after[1].y);if(prev>0)setView(v=>({...v,zoom:Math.min(32,Math.max(1,v.zoom*next/prev))}));}
  else setView(v=>({...v,x:Math.max(-200,Math.min(1200,v.x-dx/scale)),y:Math.max(-200,Math.min(1200,v.y-dy/scale))}));
 }} onPointerCancel={e=>{pointers.current.delete(e.pointerId);dragged.current=true;}} onLostPointerCapture={e=>pointers.current.delete(e.pointerId)} onPointerUp={e=>{
  pointers.current.delete(e.pointerId);if(dragged.current)return;const rect=e.currentTarget.getBoundingClientRect();const x=e.clientX-rect.left,y=e.clientY-rect.top;const hit=[...hits.current].reverse().find(h=>Math.hypot(h.x-x,h.y-y)<22);if(!hit)return;const eligible=hit.leaves.filter(l=>matches.has(l.key));if(!eligible.length)return;
  if(hit.leaves.length===1){onSelect(hit.leaves[0]);return;}const world=toWorld(hit.x,hit.y);setView(v=>({x:world.x,y:world.y,zoom:Math.min(32,v.zoom*2)}));if(view.zoom>=32)onSelect(eligible[0]);
 }}/>;
});
