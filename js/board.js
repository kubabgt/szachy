import {Chess} from '../vendor/chess.js';
import {click,calm} from './settings.js';
const NS='http://www.w3.org/2000/svg';
export const piece=id=>`<svg viewBox="0 0 40 40" aria-hidden="true"><use href="img/pieces.svg#${id}"/></svg>`;
const parse=fen=>{const o={};fen.split(' ')[0].split('/').forEach((r,y)=>{let x=0;for(const c of r){if(c>0){x+=+c;continue}o['abcdefgh'[x]+(8-y)]=(c<'a'?'w':'b')+c.toLowerCase();x++}});return o};

export class Board{
 /** onMove({from,to,promotion}) wywoływane tylko dla legalnych ruchów */
 constructor(el,{fen,side='w',onMove=null,onTap=null,coords=true,deal=false}={}){
  this.onTap=onTap;
  this.el=el;this.side=side;this.onMove=onMove;this.pieces=new Map();this.marks=[];this.arrows=[];this.can=null;this.sel=null;
  el.classList.add('board');if(!onMove&&!onTap)el.classList.add('static');if(onTap)el.classList.add('play');el.setAttribute('role','img');
  this.coords=coords;this.layer=document.createElement('div');this.layer.className='layer';this.nodes=new Map();el.append(this.layer);this.svg=document.createElementNS(NS,'svg');this.svg.setAttribute('viewBox','0 0 8 8');this.svg.classList.add('arrows');el.append(this.svg);
  this.set(fen);
  if(deal&&!calm())for(const [s,p] of this.pieces){const [x,y]=this.xy(s);p.n.firstChild.animate([{opacity:0,transform:'translateY(-60%) scale(1.25)'},{opacity:1,transform:'none'}],{duration:380,delay:Math.abs(x-3.5)*45+(y<4?y:7-y)*70,easing:'cubic-bezier(.2,.9,.3,1.15)',fill:'backwards'})}
  if(onTap&&!onMove)el.addEventListener('pointerdown',e=>this.down(e));
  if(onMove){el.addEventListener('pointerdown',e=>this.down(e));el.addEventListener('pointermove',e=>this.drag(e));el.addEventListener('pointerup',e=>this.up(e));el.addEventListener('pointercancel',()=>this.cancel())}
 }
 xy(s){let x=s.charCodeAt(0)-97,y=8-s[1];return this.side==='w'?[x,y]:[7-x,7-y]}
 at(e){const r=this.el.getBoundingClientRect();let x=Math.floor((e.clientX-r.left)/r.width*8),y=Math.floor((e.clientY-r.top)/r.height*8);if(x<0||y<0||x>7||y>7)return null;if(this.side==='b'){x=7-x;y=7-y}return 'abcdefgh'[x]+(8-y)}
 put(n,s){const [x,y]=this.xy(s);n.style.transform=`translate(${x*100}%,${y*100}%)`}
 /** Ustawia pozycję; figury przesuwają się płynnie */
 set(fen,last=null){
  this.fen=fen;this.last=last;this.sel=null;this.game=new Chess(fen,{skipValidation:true});
  const want=parse(fen),old=this.pieces,next=new Map();
  for(const [s,p] of old)if(want[s]===p.id){next.set(s,p);old.delete(s)}
  for(const s in want){if(next.has(s))continue;let src=null;
   if(last&&last.to===s&&old.get(last.from)?.id===want[s])src=last.from;else for(const [q,p] of old)if(p.id===want[s]){src=q;break}
   let p;if(src){p=old.get(src);old.delete(src)}else{const n=document.createElement('div');n.className='pc';n.innerHTML=piece(want[s]);this.el.append(n);p={id:want[s],n}}
   this.put(p.n,s);next.set(s,p)}
  for(const p of old.values()){if(calm()||!last)p.n.remove();else{p.n.classList.add('gone');setTimeout(()=>p.n.remove(),260)}}
  for(const p of next.values())p.n.classList.remove('fallen');
  if(last&&next.has(last.to)&&!calm())next.get(last.to).n.firstChild.animate([{transform:'none'},{transform:'translateY(-9%) scale(1.13)',offset:.45},{transform:'none'}],{duration:260,easing:'ease-out'});this.pieces=next;this.paint();if(last)click(old.size>0);
  if(last&&this.game.isCheckmate())this.mate();
  this.el.setAttribute('aria-label','Szachownica. '+(this.game.turn()==='w'?'Ruch białych.':'Ruch czarnych.'));
 }
 flip(side=this.side==='w'?'b':'w'){this.side=side;for(const [s,p] of this.pieces)this.put(p.n,s);this.paint()}
 /** Mat: król się przewraca, a po planszy idzie fala od matującej figury */
 mate(){const id=this.game.turn()+'k';for(const p of this.pieces.values())if(p.id===id)p.n.classList.add('fallen');this.ripple()}
 ripple(from=this.last?.to){if(calm()||!from)return;const [a,b]=this.xy(from),w=document.createElement('div');w.className='wave';let max=0;
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){const c=document.createElement('i'),d=Math.hypot(x-a,y-b);max=Math.max(max,d);w.append(c);c.animate([{opacity:0},{opacity:.75,offset:.3},{opacity:0}],{duration:480,delay:120+d*62,easing:'ease-out'})}
  this.el.append(w);setTimeout(()=>w.remove(),700+max*62)}
 /** Który kolor może ruszać gracz (null = nikt) */
 allow(c){this.can=c;this.el.classList.toggle('play',!!c);if(!c)this.sel=null;this.paint()}
 show({arrows=[],marks=[]}={}){this.arrows=arrows;this.marks=marks;this.paint()}
 paint(){
  // Pola są uzgadniane po kluczu, żeby animacje nie startowały od nowa przy każdym odświeżeniu
  const want=new Map(),sq=(s,c)=>want.set(this.side+s+c,[s,c]);
  if(this.last){sq(this.last.from,'last');sq(this.last.to,'last')}
  if(this.game.isCheck())for(const [s,p] of this.pieces)if(p.id===this.game.turn()+'k')sq(s,'check');
  this.marks.forEach(s=>sq(s,'mark'));if(this.wrong)sq(this.wrong,'bad');
  if(this.sel){sq(this.sel,'sel');for(const m of new Set(this.legal(this.sel).map(m=>m.to)))sq(m,'to'+(this.pieces.has(m)?' cap':''))}
  for(const [k,n] of this.nodes)if(!want.has(k)){n.remove();this.nodes.delete(k)}
  for(const [k,[s,c]] of want)if(!this.nodes.has(k)){const n=document.createElement('div');n.className='sq '+c;const [x,y]=this.xy(s);n.style.left=x*12.5+'%';n.style.top=y*12.5+'%';this.layer.append(n);this.nodes.set(k,n)}
  for(const [s,p] of this.pieces)p.n.classList.toggle('lift',s===this.sel);
  if(this.coords&&this.coordSide!==this.side){this.coordSide=this.side;this.el.querySelectorAll('.coord').forEach(n=>n.remove());
   for(let i=0;i<8;i++){const a=document.createElement('span'),b=document.createElement('span');
    a.className='coord'+(i%2?'':' l');a.textContent='abcdefgh'[this.side==='w'?i:7-i];a.style.cssText=`left:${i*12.5+.6}%;bottom:.3%`;
    b.className='coord'+(i%2?'':' l');b.textContent=this.side==='w'?8-i:i+1;b.style.cssText=`right:.6%;top:${i*12.5+.4}%`;this.el.append(a,b)}}
  const art=this.arrows.map(a=>{const c=a.c||'#1f6b52',[x1,y1]=this.xy(a.uci.slice(0,2)).map(v=>v+.5),[x2,y2]=this.xy(a.uci.slice(2,4)).map(v=>v+.5),d=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/d,uy=(y2-y1)/d,bx=x2-ux*.42,by=y2-uy*.42;
   return `<g opacity=".88" fill="${c}"><line pathLength="1" x1="${x1+ux*.25}" y1="${y1+uy*.25}" x2="${bx}" y2="${by}" stroke="${c}" stroke-width=".17"/><path d="M${x2} ${y2}L${bx-uy*.26} ${by+ux*.26}L${bx+uy*.26} ${by-ux*.26}Z"/></g>`}).join('');
  if(art!==this.art){this.art=art;this.svg.innerHTML=art}
 }
 legal(s){return this.game.moves({square:s,verbose:true})}
 mine(s){const t=this.game.turn();return s&&this.can&&(this.can==='*'||t===this.can)&&this.pieces.get(s)?.id[0]===t}
 down(e){if(this.onTap){const s=this.at(e);if(s&&!e.button)this.onTap(s);return}if(!this.can||e.button||this.el.querySelector('.promo'))return;const s=this.at(e);
  if(this.sel&&s!==this.sel&&this.legal(this.sel).some(m=>m.to===s))return this.commit(this.sel,s);
  if(!this.mine(s)){this.sel=null;return this.paint()}
  this.was=this.sel===s;this.sel=s;this.dr={s,x:e.clientX,y:e.clientY,on:false};try{this.el.setPointerCapture(e.pointerId)}catch{}this.paint()}
 drag(e){const d=this.dr;if(!d)return;if(!d.on&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return;d.on=true;const p=this.pieces.get(d.s),r=this.el.getBoundingClientRect(),w=r.width/8;p.n.classList.add('drag');p.n.style.transform=`translate(${e.clientX-r.left-w/2}px,${e.clientY-r.top-w/2}px)`}
 up(e){const d=this.dr;if(!d)return;this.dr=null;const p=this.pieces.get(d.s),t=this.at(e);
  if(d.on){p.n.classList.remove('drag');if(t&&t!==d.s&&this.legal(d.s).some(m=>m.to===t))return this.commit(d.s,t);this.put(p.n,d.s)}
  else if(this.was){this.sel=null;this.paint()}}
 cancel(){const d=this.dr;this.dr=null;if(d){const p=this.pieces.get(d.s);p.n.classList.remove('drag');this.put(p.n,d.s)}}
 async commit(from,to){const o=this.legal(from).filter(m=>m.to===to);let promotion;const fen=this.fen;this.sel=null;
  if(o[0].promotion){promotion=await this.ask(o[0].color);if(this.fen!==fen)return;if(!promotion){this.set(fen,this.last);const p=this.pieces.get(from);if(p)this.put(p.n,from);return}}
  this.onMove({from,to,promotion,san:o.find(m=>m.promotion===promotion).san})}
 ask(c){return new Promise(r=>{const n=document.createElement('div');n.className='promo';n.innerHTML='<div>'+[['q','hetman'],['r','wieża'],['b','goniec'],['n','skoczek']].map(([p,l])=>`<button data-p="${p}" aria-label="${l}">${piece(c+p)}</button>`).join('')+'</div>';
  n.addEventListener('pointerdown',e=>e.stopPropagation());n.onclick=e=>{e.stopPropagation();n.remove();r(e.target.closest('button')?.dataset.p)};this.el.append(n)})}
 /** Cofa figurę po błędnym ruchu i miga polem */
 reject(m){const p=this.pieces.get(m.from);if(p)this.put(p.n,m.from);this.sel=null;if(p&&!calm())p.n.firstChild.animate([0,-9,8,-6,4,0].map(x=>({transform:`translateX(${x}%)`})),{duration:320});this.flash(m.to)}
 /** Czerwone mignięcie pola */
 flash(s){this.wrong=s;this.paint();clearTimeout(this.ft);this.ft=setTimeout(()=>{this.wrong=null;this.paint()},600)}
}

/** Lekka miniatura pozycji jako SVG. box: [x, y, bok] w polach, liczone od a8 */
export function thumb(fen,{side='w',box=[0,0,8],arrow='',c='#1f6b52',king=''}={}){
 const xy=s=>{const x=s.charCodeAt(0)-97,y=8-s[1];return side==='w'?[x,y]:[7-x,7-y]},[X,Y,N]=box;let g='';
 for(let y=Y;y<Y+N;y++)for(let x=X;x<X+N;x++)g+=`<rect x="${x*40}" y="${y*40}" width="40.5" height="40.5" class="${(x+y)%2?'d':'l'}"/>`;
 const P=parse(fen);for(const s in P){const [x,y]=xy(s);if(x>=X&&x<X+N&&y>=Y&&y<Y+N)g+=`<g transform="translate(${x*40} ${y*40})${s===king?' rotate(90 20 24)':''}"><use href="img/pieces.svg#${P[s]}"/></g>`}
 if(arrow){const [a,b]=xy(arrow.slice(0,2)).map(v=>v*40+20),[p,q]=xy(arrow.slice(2,4)).map(v=>v*40+20),d=Math.hypot(p-a,q-b),u=(p-a)/d,v=(q-b)/d,m=p-u*17,n=q-v*17;g+=`<g opacity=".85" fill="${c}" stroke="${c}"><path stroke-width="8" d="M${a+u*10} ${b+v*10}L${m} ${n}"/><path stroke="none" d="M${p} ${q}L${m-v*12} ${n+u*12}L${m+v*12} ${n-u*12}Z"/></g>`}
 return `<svg class="thumb" viewBox="${X*40} ${Y*40} ${N*40} ${N*40}" aria-hidden="true">${g}</svg>`}
/** Najmniejszy kwadrat obejmujący podane pola */
export function around(sqs,side='w',min=4){const p=sqs.map(s=>{const x=s.charCodeAt(0)-97,y=8-s[1];return side==='w'?[x,y]:[7-x,7-y]}),lo=i=>Math.min(...p.map(q=>q[i])),hi=i=>Math.max(...p.map(q=>q[i])),n=Math.min(8,Math.max(min,hi(0)-lo(0)+1,hi(1)-lo(1)+1)),at=i=>Math.max(0,Math.min(8-n,Math.round((lo(i)+hi(i)+1-n)/2)));return[at(0),at(1),n]}
