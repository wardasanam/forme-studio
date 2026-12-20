import React,{useEffect,useRef,useState} from 'react';
import {motion,useTransform,useMotionValue,animate,useReducedMotion} from 'framer-motion';

const TAU=Math.PI*2;
export const modulo=(n,length)=>((n%length)+length)%length;
export function useOrbit(length){
 const turn=useMotionValue(0), target=useRef(0), animation=useRef(null), reduced=useReducedMotion();
 const [index,setIndex]=useState(0);
 function go(next){
  target.current=next;setIndex(modulo(next,length));animation.current?.stop();
  if(reduced) turn.set(next);
  else animation.current=animate(turn,next,{type:'spring',stiffness:164,damping:25,mass:1,restDelta:.001});
 }
 function move(step){go(target.current+step)}
 function select(i){const diff=modulo(i-modulo(target.current,length)+Math.floor(length/2),length)-Math.floor(length/2);go(target.current+diff)}
 function dragStart(){animation.current?.stop();return turn.get()}
 function dragTo(v){turn.set(v)}
 function dragEnd(v){go(Math.round(v))}
 useEffect(()=>()=>animation.current?.stop(),[]);
 return {turn,index,move,select,dragStart,dragTo,dragEnd};
}
function OrbitFigure({look,i,count,turn,width,focused,selected,onSelect}){
 // The five looks occupy the front half of the ellipse. At the tangent,
 // crossfade the departing silhouette into its opposite entry point.
 const phase=useTransform(turn,t=>modulo(i-t+count/2,count)-count/2);
 const depth=useTransform(phase,p=>Math.cos(p*Math.PI/count));
 const x=useTransform(()=>Math.sin(phase.get()*Math.PI/count)*width.get()*(width.get()<550?.56:.474));
 const y=useTransform(()=>-(1-depth.get())*Math.min(70,width.get()*.11));
 // Let prominence follow the moving figure continuously through each handoff.
 const scale=useTransform(()=>.64+.16*depth.get()+(width.get()<550?.26:.34)*depth.get()**7);
 const zIndex=useTransform(depth,d=>Math.round(d*100)+1);
 const fade=useTransform(depth,d=>Math.min(1,d*3.3));
 const opacity=useTransform(()=> (.5+.5*fade.get())*(.49+.51*depth.get()**4));
 const opposite=useTransform(x,v=>-v);
 const echo=useTransform(fade,f=>(1-f)*.31);
 const filter=useTransform(depth,d=>'blur('+((1-d**4)*1.45)+'px)');
 const photo=<img src={look.image} draggable="false" alt={look.name+' streetwear outfit'}/>;
 return <>
  <motion.button className={'orbit-model'+(selected?' current':'')} style={{x,y,scale,zIndex,opacity,filter}} data-look={i} aria-label={'View '+look.name} aria-current={selected?'true':undefined} onClick={onSelect}>{photo}</motion.button>
  <motion.div aria-hidden="true" className="orbit-model edge-echo" style={{x:opposite,y,scale,opacity:echo,filter}}>{photo}</motion.div>
 </>
}
export function OrbitModels({looks,orbit,focused,onFocus}){
 const container=useRef(null),width=useMotionValue(700), gesture=useRef(null),suppress=useRef(false);
 useEffect(()=>{const el=container.current;const update=()=>width.set(el.clientWidth);update();const observer=new ResizeObserver(update);observer.observe(el);return()=>observer.disconnect()},[]);
 function down(e){if(e.button!==0)return;suppress.current=false;gesture.current={x:e.clientX,y:e.clientY,id:e.pointerId,initial:orbit.turn.get(),active:false}}
 function move(e){const g=gesture.current;if(!g||g.id!==e.pointerId)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.active){if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy))return;g.active=true;g.initial=orbit.dragStart();e.currentTarget.setPointerCapture(e.pointerId)}orbit.dragTo(g.initial-dx/Math.max(120,width.get()*(width.get()<550?.33:.295)))}
 function up(e){const g=gesture.current;if(!g||g.id!==e.pointerId)return;gesture.current=null;if(g.active){suppress.current=true;const dx=e.clientX-g.x;const target=g.initial-dx/Math.max(120,width.get()*(width.get()<550?.33:.295));orbit.dragEnd(Math.abs(dx)>35&&Math.abs(target-g.initial)<.5?Math.round(g.initial)+(dx<0?1:-1):target)}}
 return <div className="models orbit-models" ref={container} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>{if(gesture.current?.active)orbit.dragEnd(orbit.turn.get());gesture.current=null}} onClickCapture={e=>{if(suppress.current){suppress.current=false;e.preventDefault();e.stopPropagation()}}}>
  {looks.map((look,i)=><OrbitFigure key={look.name} look={look} i={i} count={looks.length} turn={orbit.turn} width={width} focused={focused} selected={orbit.index===i} onSelect={()=>orbit.index===i?onFocus():orbit.select(i)}/>)}
 </div>
}
// Hook tops measured in the original 354 x 887 transparent assets.
const hooks=[158,156,136,157,157,95,93,128,95,372];
export function RailGarment({product,active,selected,onHover,onOpen,shift}){
 const hook=hooks[Number(product.id)-1]/887;
 return <button className={'rail-garment'+(active?' exposed':'')+(selected?' extracted':'')} data-garment={product.id}
   style={{'--hook':hook,'--shift':shift}}
   onPointerEnter={e=>{if(e.pointerType==='mouse'&&!e.buttons)onHover(product.id)}}
   onPointerLeave={e=>{if(e.pointerType==='mouse')onHover(null)}}
   onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))onHover(product.id)}} onBlur={()=>onHover(null)}
   onClick={onOpen} aria-label={'View '+product.name}>
  <div className="rail-art"><div className="rail-turn"><img src={product.image} alt={product.name} draggable="false"/></div></div>
  <div className="rail-label"><span>{product.name}</span><span>{new Intl.NumberFormat('en-DE',{style:'currency','currency':'EUR'}).format(product.price)}</span></div>
 </button>
}

// A viewport layer bypasses clipping by the two independently scrolling panels.
// Measure each endpoint again on return to account for rotation and zoom.
export function flyGarment(source,destination,returning,finish){
 const rail=returning?destination:source;
 const spot=returning?source:destination;
 if(!rail||!spot||matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
 const a=rail.getBoundingClientRect(), b=spot.getBoundingClientRect();
 const height=Math.min(b.height,b.width*887/354),width=height*354/887;
 const ghost=rail.cloneNode(false);
 ghost.className='garment-flight';ghost.setAttribute('aria-hidden','true');
 Object.assign(ghost.style,{width:width+'px',height:height+'px'});
 document.body.append(ghost);
 const dx=a.left+a.width/2,dy=a.top+a.height/2;
 const tx=b.left+b.width/2,ty=b.top+b.height/2;
 const pose=(x,y,sx,sy)=>'translate3d('+(x-width/2)+'px,'+(y-height/2)+'px,0) scale('+sx+','+sy+')';
 const frames=[
  {transform:pose(dx,dy,a.width/width,a.height/height),offset:0},
  {transform:pose(dx+(tx-dx)*.58,dy+(ty-dy)*.58-22,.58+.42*a.width/width,.58+.42*a.height/height),offset:.58},
  {transform:pose(tx,ty,1,1),offset:1}
 ];
 rail.style.visibility=spot.style.visibility='hidden';
 const flight=ghost.animate(frames,{duration:420,easing:returning?'cubic-bezier(.5,0,.78,.42)':'cubic-bezier(.22,.58,.5,1)',direction:returning?'reverse':'normal',fill:'both'});
 const done=()=>{ghost.remove();spot.style.visibility=returning?'hidden':'';rail.style.visibility=returning?'':'hidden';finish()};
 flight.onfinish=done;
 return flight;
}
