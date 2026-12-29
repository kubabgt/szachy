import {Chess} from '../vendor/chess.js';
import {winPct} from './engine.js';
import {pl,sanOf,buttons,timers,copyAi,replay} from './ui.js';
import {addGame} from './progress.js';
import {explain,html as verdict,question,kinds,purpose,brief} from './coach.js';
const RED='#b5402c',arrow=(uci,c)=>({uci,c});
/** Analiza partii. me: 'w', 'b' albo '*' (obie strony) */
export async function review(ctx){const {u,bd,hist:h,fen0,me,ask,alive,again}=ctx,T=timers();
 const pos=[fen0],c=new Chess(fen0);for(const m of h){c.move(m.san);pos.push(c.fen())}
 buttons(u.ctl,[]);const ev=[];u.say.innerHTML='<p>Analizuję partię…</p><progress max="1" value="0"></progress>';
 for(let i=0;i<pos.length;i++){const c=new Chess(pos[i]);if(c.isCheckmate())ev.push({cp:-10000});else if(c.isGameOver())ev.push({cp:0});
  else{const r=await ask(pos[i],{depth:12});if(!r){if(alive())buttons(u.ctl,[['Spróbuj ponownie',()=>review(ctx),true]]);return}ev.push(r)}
  const p=u.say.querySelector('progress');if(p)p.value=(i+1)/pos.length}
 const uc=m=>m.from+m.to+(m.promotion||''),who=c=>me==='*'||c===me;
 const loss=h.map((m,i)=>winPct(ev[i].cp)-(100-winPct(ev[i+1].cp)));
 const bad=h.map((m,i)=>({i,m,loss:loss[i]})).filter(x=>who(x.m.color)&&x.loss>=10&&ev[x.i].best!==uc(x.m));
 const why=i=>explain({fen:pos[i],move:uc(h[i]),before:ev[i],after:ev[i+1]});for(const x of bad)x.r=why(x.i);
 // Przy „obu stronach” nie wiadomo, czyje to błędy, a w grze z trenerem są już policzone
 if(me!=='*'&&!ctx.counted)addGame(me+h.length+pos.at(-1).split(' ')[0],bad.map(x=>x.r.kind));
 // Najczęstszy rodzaj błędu i ćwiczenie, które na niego pomaga
 const cnt={};for(const x of bad)if(x.r.kind)cnt[x.r.kind]=(cnt[x.r.kind]||0)+1;const [top,times]=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0]||[];
 const lesson=top?`<p class="rule"><b>${times>1?`Najczęściej (${times} razy)`:'Główny problem'}:</b> ${kinds[top][0]}. <a href="#/trening/${kinds[top][1]}">Poćwicz to</a></p>`:'';
 let n=0;const f=fen0.split(' ');let no=+f[5]||1,html='';
 h.forEach((m,i)=>{if(m.color==='w'||!i)html+=`<span>${no}${m.color==='w'?'.':'…'}</span>`;html+=`<button data-i="${i}" class="${bad.some(b=>b.i===i)?'err':''}">${pl(m.san)}</button>`;if(m.color==='b')no++});
 const sum=c=>{const a=bad.filter(x=>x.m.color===c),k=a.filter(x=>x.loss>=20).length;return `duże błędy: ${k}, mniejsze: ${a.length-k}`};
 u.extra.innerHTML=`<p class="legend">${me==='*'?`Białe – ${sum('w')}. Czarne – ${sum('b')}.`:`Twoje ${sum(me)}.`}</p>${lesson}<div class="moves">${html}</div><p class="legend">Kliknij ruch, żeby zobaczyć pozycję. Błędy są czerwone.</p>`;
 u.extra.onclick=e=>{const b=e.target.closest('[data-i]');if(b){show(+b.dataset.i)}};
 function show(i){T.clear();const x=bad.find(b=>b.i===i),m=h[i],best=ev[i].best,same=best===uc(m);
  bd.set(pos[i],h[i-1]||null);bd.show({arrows:[...(best&&!same?[arrow(best)]:[]),arrow(uc(m),x?RED:same?undefined:'#4a5f8c')]});
  u.extra.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));
  const mine=me==='*'||m.color===me;let t;
  if(x)t=verdict(x.r);
  else if(mine)t=best?`<strong class="move">${pl(m.san)}</strong><p>${brief(why(i))}</p>`:`<strong class="move">${pl(m.san)}</strong>`;
  else{const slip=best&&loss[i]>=10,re=ev[i+1];t=`<strong class="move">${pl(m.san)}</strong><p>${slip&&re.best?`Rywal się pomylił. Najlepsza kara to <b>${sanOf(pos[i+1],re.best)}</b>${purpose(pos[i+1],re.best,re.pv,re.cp).slice(0,1).map(w=>', ten ruch '+w).join('')}.`:'Ruch rywala, bez większego błędu.'}</p>`}
  u.say.innerHTML=t;ctl(x,i)}
 const step=d=>{n=(n+d+bad.length)%bad.length;show(bad[n].i)};
 const ctl=(x,i)=>buttons(u.ctl,[bad.length>0&&['Popraw swoje błędy',fix,true],bad.length>1&&['Poprzedni błąd',()=>step(-1)],bad.length>1&&['Następny błąd',()=>step(1)],x&&ev[i+1].pv&&['Pokaż, co się stanie',()=>{buttons(u.ctl,[]);replay(bd,T,pos[i+1],ev[i+1].pv,()=>show(i))}],x&&['Zapytaj AI',e=>copyAi(e.currentTarget,question(pos[i],x.r))],['Obróć',()=>bd.flip()],['Jeszcze raz',again]]);
 /** Trening z własnych błędów: ta sama pozycja, znajdź lepszy ruch */
 function fix(){let k=0,ok=0;const old=bd.onMove,panel=u.extra.innerHTML,click=u.extra.onclick;
  const leave=()=>{bd.onMove=old;bd.allow(null);u.extra.innerHTML=panel;u.extra.onclick=click;show(bad[0].i)};
  const q=()=>{const x=bad[k],f=pos[x.i],c=x.m.color;let miss=0;if(bd.side!==c)bd.flip(c);bd.show();bd.set(f,h[x.i-1]||null);bd.allow(c);u.extra.onclick=null;u.extra.innerHTML=`<p class="legend">Błąd ${k+1} z ${bad.length}</p>`;
   const nextB=['Następny',()=>{k++;k<bad.length?q():end()},true],show1=(won,san)=>{bd.allow(null);if(won&&!miss)ok++;const w=x.r.best;u.say.innerHTML=`<strong class="move ${won?'good':''}">${won?`Tak, ${san}`:`Szukany ruch: ${w.san}`}</strong>${w.why.length&&(!won||san===w.san)?`<p>Ten ruch ${w.why.slice(0,2).join(' oraz ')}.</p>`:won?`<p>To też dobry ruch. Silnik wolał ${w.san}.</p>`:''}<p class="rule"><b>Zapamiętaj:</b> ${x.r.rule}</p>`;buttons(u.ctl,[nextB,['Zakończ',leave]])};
   const menu=()=>buttons(u.ctl,[['Pokaż odpowiedź',()=>{miss++;bd.show({arrows:[arrow(x.r.best.u)]});show1(false)}],['Zakończ',leave]]);
   u.say.innerHTML=`<strong class="move">Znajdź lepszy ruch</strong><p>W partii zagrałeś tu <b>${pl(x.m.san)}</b> i to był błąd. Co było lepsze?</p>`;menu();
   bd.onMove=async m=>{const g=new Chess(f),mm=g.move(m),v=uc(mm);if(v===x.r.best.u||g.isCheckmate()){bd.set(g.fen(),mm);return show1(true,pl(mm.san))}
    bd.allow(null);u.say.innerHTML='<p class="muted">Trener sprawdza ruch…</p>';buttons(u.ctl,[]);const id=k,a=g.isGameOver()?{cp:0,pv:[],best:null}:await ask(g.fen(),{depth:12});if(!a||!alive()||id!==k)return;const r=explain({fen:f,move:v,before:ev[x.i],after:a});
    if(r.level<2){bd.set(g.fen(),mm);return show1(true,r.san)}
    miss++;bd.reject(mm);bd.allow(c);u.say.innerHTML=`<p class="bad">${v===uc(x.m)?'To ten sam błąd co w partii.':r.san+' też nie działa.'}</p><p>${r.what} ${r.why}</p>`;menu()}};
  const end=()=>{bd.allow(null);u.say.innerHTML=`<strong class="move good">Koniec poprawek</strong><p>Za pierwszym razem: ${ok} z ${bad.length}. ${ok<bad.length?'Przejdź je jeszcze raz, to najlepsze zadania, jakie możesz dostać.':'Te błędy masz już z głowy.'}</p>`;buttons(u.ctl,[['Jeszcze raz',()=>{k=0;ok=0;q()},ok<bad.length],['Wróć do partii',leave]])};q()}
 if(bad.length)show(bad[0].i);else{u.say.innerHTML='<strong class="move good">Bez poważnych błędów</strong><p>Bardzo czysta partia. Kliknij dowolny ruch, żeby zobaczyć komentarz.</p>';ctl()}}
