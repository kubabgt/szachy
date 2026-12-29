import {calm} from './settings.js';
export const $=(s,r=document)=>r.querySelector(s);
/** Zapis angielski -> polski: N=S (skoczek), B=G (goniec), R=W (wieża), Q=H (hetman) */
export const pl=san=>san.replace(/[NBRQ]/g,c=>({N:'S',B:'G',R:'W',Q:'H'})[c]);
export const legend='<p class="legend">Oznaczenia: S skoczek, G goniec, W wieża, H hetman, K król, O-O krótka roszada.</p>';
export const rnd=a=>a[Math.floor(Math.random()*a.length)];
/** Układ: szachownica + panel. Zwraca uchwyty do elementów */
export function stage(root,{back,backText,title}){
 root.innerHTML=`<div class="stage"><div class="bwrap"><div class="b"></div></div><div class="side"><div><a class="back" href="${back}">← ${backText}</a><h1>${title}</h1></div><div class="say" aria-live="polite"></div><div class="row ctl"></div><div class="extra"></div></div></div>`;
 // Treść panelu wjeżdża tylko wtedy, gdy naprawdę się zmieniła (a nie gdy tyka zegar)
 const say=$('.say',root);let was='';new MutationObserver(()=>{const t=say.textContent.replace(/\d/g,'');if(t===was||say.querySelector('.target'))return;was=t;if(!calm())for(const n of say.children)n.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:200,easing:'ease-out'})}).observe(say,{childList:true});
 return {b:$('.b',root),say,ctl:$('.ctl',root),extra:$('.extra',root)}}
/** Podmienia przyciski: [tekst, funkcja lub adres, główny?, wyłączony?] */
export function buttons(el,list){el.replaceChildren(...list.filter(Boolean).map(([t,f,main,off])=>{const n=document.createElement(typeof f==='string'?'a':'button');n.className='btn'+(main?' main':'');n.textContent=t;if(typeof f==='string')n.href=f;else{n.onclick=f;n.disabled=!!off}return n}))}
/** Zegary, które znikają razem z widokiem */
export function timers(){const s=new Set();return{after(ms,f){const t=setTimeout(()=>{s.delete(t);f()},ms);s.add(t)},clear(){s.forEach(clearTimeout);s.clear()}}}
export const dots='<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>';
export function moveList(sans,first='w',no=1){let h='',t=first,n=no;sans.forEach((s,i)=>{if(t==='w')h+=`<span>${n}.</span>`;else if(!i)h+=`<span>${n}…</span>`;h+=`<b>${pl(s)}</b>`;if(t==='b')n++;t=t==='w'?'b':'w'});return h}
import {Chess} from '../vendor/chess.js';
export const mv=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
/** Ruch UCI -> polski zapis w danej pozycji */
export const sanOf=(fen,u)=>pl(new Chess(fen).move(mv(u)).san);
/** Pozycja po ruchu UCI */
export const after=(fen,u)=>{const c=new Chess(fen);c.move(mv(u));return c.fen()};

/** Kopiuje gotowe pytanie do czatu AI. Nic nie wysyła, wklejasz je samodzielnie */
export async function copyAi(btn,text){const row=btn.parentElement;row.querySelector('.ai-note')?.remove();const n=document.createElement('div');n.className='ai-note';
 try{await navigator.clipboard.writeText(text);btn.textContent='Skopiowane';n.innerHTML='Wklej to w <a href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini</a> albo w innym czacie AI. Pytanie ma już pozycję i wyliczenia silnika.'}
 catch{n.innerHTML='<label class="field">Skopiuj ten tekst i wklej do Gemini<textarea rows="6" readonly></textarea></label>';const t=n.querySelector('textarea');t.value=text;t.onfocus=()=>t.select()}
 row.append(n)}
/** Pokazuje wariant na szachownicy ruch po ruchu, potem wraca do pozycji wyjściowej */
export function replay(bd,T,fen,pv,done){const from=bd.fen,last=bd.last;let f=fen,i=0;bd.show();bd.set(fen);const go=()=>{if(i>=Math.min(pv.length,7))return T.after(1600,()=>{bd.set(from,last);done()});let m;try{m=new Chess(f).move(mv(pv[i++]))}catch{i=99;return go()}f=m.after;bd.set(f,m);T.after(950,go)};T.after(450,go)}
