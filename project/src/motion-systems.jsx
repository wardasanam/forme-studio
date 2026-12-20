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
  else animation.current=animate(turn,next,{type:'spring',stiffness:115,damping:23,mass:1.15,restDelta:.001});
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
 const depth=useTransform(turn,t=>(Math.cos((i-t)*TAU/count)+1)/2);
 const x=useTransform(()=>Math.sin((i-turn.get())*TAU/count)*width.get()*.425);
 const y=useTransform(()=>-(1-depth.get())*Math.min(96,width.get()*.15));
 const scale=useTransform(depth,d=>.57+.43*d);
 const zIndex=useTransform(depth,d=>Math.round(d*100)+1);
 const opacity=useTransform(depth,d=>focused && !selected ? .22+.32*d : .63+.37*d);
 return <motion.button className={'orbit-model'+(selected?' current':'')} style={{x,y,scale,zIndex,opacity}} data-look={i} aria-label={'View '+look.name} aria-current={selected?'true':undefined} onClick={onSelect}>
  <img src={look.image} draggable="false" alt={look.name+' streetwear outfit'}/>
 </motion.button>
}
export function OrbitModels({looks,orbit,focused,onFocus}){
 const container=useRef(null),width=useMotionValue(700), gesture=useRef(null),suppress=useRef(false);
 useEffect(()=>{const el=container.current;const update=()=>width.set(el.clientWidth);update();const observer=new ResizeObserver(update);observer.observe(el);return()=>observer.disconnect()},[]);
 function down(e){if(e.button!==0)return;suppress.current=false;gesture.current={x:e.clientX,y:e.clientY,id:e.pointerId,initial:orbit.turn.get(),active:false}}
 function move(e){const g=gesture.current;if(!g||g.id!==e.pointerId)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.active){if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy))return;g.active=true;g.initial=orbit.dragStart();e.currentTarget.setPointerCapture(e.pointerId)}orbit.dragTo(g.initial-dx/Math.max(120,width.get()*.34))}
 function up(e){const g=gesture.current;if(!g||g.id!==e.pointerId)return;gesture.current=null;if(g.active){suppress.current=true;const dx=e.clientX-g.x;const target=g.initial-dx/Math.max(120,width.get()*.34);orbit.dragEnd(Math.abs(dx)>35&&Math.abs(target-g.initial)<.5?Math.round(g.initial)+(dx<0?1:-1):target)}}
 return <div className="models orbit-models" ref={container} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClickCapture={e=>{if(suppress.current){suppress.current=false;e.preventDefault();e.stopPropagation()}}}>
  {looks.map((look,i)=><OrbitFigure key={look.name} look={look} i={i} count={looks.length} turn={orbit.turn} width={width} focused={focused} selected={orbit.index===i} onSelect={()=>orbit.index===i?onFocus():orbit.select(i)}/>)}
 </div>
}
const hangerTop={ '01':.154,'02':.056,'03':0,'04':.132,'05':.046,'06':.077,'07':.073,'08':0,'09':.024,'10':.023 };
export function RailGarment({product,active,selected,onHover,onOpen}){
 return <button className={'rail-garment'+(active?' exposed':'')+(selected?' extracted':'')} data-garment={product.id} style={{'--hanger-top':hangerTop[product.id]||0}} onPointerEnter={e=>{if(e.pointerType==='mouse'&&!e.buttons)onHover(product.id)}} onPointerLeave={e=>{if(e.pointerType==='mouse')onHover(null)}} onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))onHover(product.id)}} onBlur={()=>onHover(null)} onClick={onOpen} aria-label={'View '+product.name}>
  <div className="rail-art"><div className="rail-turn"><motion.img layoutId={'garment-'+product.id} transition={{type:'spring',stiffness:185,damping:25}} src={product.image} alt={product.name} draggable="false"/></div></div>
  <div className="rail-label"><span>{product.name}</span><span>{new Intl.NumberFormat('en-DE',{style:'currency',currency:'EUR'}).format(product.price)}</span></div>
 </button>
}
