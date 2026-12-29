import {Chess} from '../vendor/chess.js';
import {Board} from './board.js';
import {pl,legend,stage,buttons,timers,moveList,rnd} from './ui.js';
import {finishLesson} from './progress.js';
import {think,cancel} from './engine.js';
import {explain,solution} from './coach.js';
import puzzles from './data/puzzles.js';
import {themes} from './data/themes.js';
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const uci=m=>m.from+m.to+(m.promotion||'');
/** Liczy w tle, dlaczego ruch jest zły; null, gdy się nie da albo widok już zniknął */
async function whyNot(fen,m){try{const g=new Chess(fen);g.move(m);const a=await think(fen,{depth:11}),b=g.isGameOver()?null:await think(g.fen(),{depth:11});return explain({fen,move:uci(m),before:a,after:b})}catch{return null}}

/** Trener wariantu: nauka prowadzi za rękę, praktyka odpytuje */
export function lineView(root,o){
 const {side,moves,learn}=o,T=timers(),u=stage(root,o),g=new Chess(o.fen||START);
 let i=0,miss=0,errs=0,them='',past='',gone=false;
 const bd=new Board(u.b,{fen:g.fen(),side,deal:!o.auto,onMove:tryMove});
 u.say.insertAdjacentHTML('beforebegin','<div class="prog" aria-hidden="true"><i></i></div>');const bar=u.say.previousSibling.firstChild;
 const list=()=>{bar.style.transform=`scaleX(${i/moves.length})`;u.extra.innerHTML=`<div class="moves">${moveList(g.history(),(o.fen||START).split(' ')[1])}</div>${legend}`};
 const hint=()=>{const m=g.moves({verbose:true}).find(m=>m.san===moves[i][0]);bd.show({arrows:[{uci:uci(m)}]})};
 function step(){list();
  if(i>=moves.length)return end();
  const auto=i<(o.auto||0);
  if(g.turn()!==side||auto){bd.allow(null);T.after(auto?230:i?750:500,()=>{const [s,t]=moves[i++],m=g.move(s);bd.show();bd.set(g.fen(),m);them=`<div class="them">${auto?'Zagrano':'Przeciwnik zagrał'} <b>${pl(s)}</b>. ${t}</div>`;if(auto)u.say.innerHTML='<p class="muted">Rozgrywam początek…</p>';step()});return}
  miss=0;const [s,t]=moves[i];bd.allow(side);
  if(learn){hint();u.say.innerHTML=`${them}<strong class="move">Zagraj ${pl(s)}</strong><p>${t}</p>`}
  else u.say.innerHTML=`${past}${them}<p>Twój ruch. Co tu grasz?</p>`;
  buttons(u.ctl,[!learn&&['Podpowiedź',()=>{if(!miss)errs++;miss=2;hint()}],['Od nowa',()=>o.again()],['Obróć',()=>bd.flip()]]);
 }
 function tryMove(m){const [s,t]=moves[i];
  if(m.san!==s){bd.reject(m);if(!miss)errs++;miss++;
   if(learn)u.say.innerHTML=`<p class="bad">Prawie. Tutaj idź za strzałką.</p><strong class="move">Zagraj ${pl(s)}</strong><p>${t}</p>`;
   else{u.say.innerHTML=`<p class="bad">${pl(m.san)} to nie ten ruch.</p><p>${miss>1?'Zaznaczyłem właściwy.':'Spróbuj jeszcze raz.'}</p>`;if(miss>1)hint();const at=i,no=miss;whyNot(g.fen(),m).then(r=>{if(r&&at===i&&no===miss&&!gone)u.say.insertAdjacentHTML('beforeend',r.level>1?`<p>${r.what} ${r.why}</p>`:'<p>Sam ruch jest grywalny, ale w tym wariancie idzie co innego.</p>')})}return}
  g.move(s);i++;bd.show();bd.allow(null);bd.set(g.fen(),m);them='';past=learn?'':`<p><span class="good">Dobrze, ${pl(s)}.</span> ${t}</p>`;
  if(!learn)u.say.innerHTML=past;step()}
 function end(){bd.allow(null);if(!g.isCheckmate())bd.ripple();const res=learn?(o.doneText||'Znasz już cały wariant. Teraz spróbuj bez podpowiedzi.'):errs?`Pomyłki lub podpowiedzi: ${errs}. Powtórz, aż wejdzie w krew.`:'Bezbłędnie, z pamięci.';
  u.say.innerHTML=`${past}${them}<strong class="move good">${o.endText||'Koniec wariantu'}</strong><p>${res}</p>`;
  buttons(u.ctl,[learn&&['Przećwicz to',o.practice,true],o.next&&['Następny',o.next,!learn],['Powtórz',()=>o.again()],!g.isGameOver()&&o.playOn&&['Graj dalej z botem',o.playOn(g.fen())]])}
 step();return()=>{gone=true;T.clear();cancel()}}

/** Lekcja krok po kroku */
export function lessonView(root,l,next){
 const u=stage(root,{back:'#/podstawy',backText:'Lekcje',title:l.name});let k=0,bd,end=false;const todo=new Set(l.steps.filter(s=>s.move));
 // Lekcja jest ukończona, gdy wszystkie ruchy są zrobione i widać było ostatni krok
 const foot=()=>{end||=k===l.steps.length-1;const all=end&&!todo.size,miss=l.steps.flatMap((s,i)=>todo.has(s)&&i!==k?[i+1]:[]);if(all)finishLesson(l.id);u.extra.innerHTML=`<p class="legend">Krok ${k+1} z ${l.steps.length}${all?'. Lekcja ukończona.':end&&miss.length?`. Żeby ukończyć lekcję, zrób pominięte kroki: ${miss.join(', ')}.`:''}</p>`};
 function step(){const s=l.steps[k],c=s.fen.split(' ')[1];u.b.replaceChildren();const el=document.createElement('div');u.b.append(el);
  bd=new Board(el,{fen:s.fen,side:c,onMove:m=>{if(uci(m)!==s.move){bd.reject(m);u.say.innerHTML=`<p class="bad">Jeszcze nie to.</p><p>${s.text}</p>`;bd.show({arrows:[{uci:s.move}],marks:s.marks});return}
   const g=new Chess(s.fen);g.move(m);bd.allow(null);bd.show();bd.set(g.fen(),m);todo.delete(s);foot();u.say.innerHTML=`<strong class="move good">Dobrze</strong><p>${s.done}</p>${s.rule?`<p class="rule"><b>Zapamiętaj:</b> ${s.rule}</p>`:''}`;ctl(true)}});
  bd.show({marks:s.marks,arrows:(s.arrows||[]).map(a=>({uci:a,c:'#b5402c'}))});if(s.move)bd.allow(c);
  u.say.innerHTML=`<strong class="move">${s.title}</strong><p>${s.text}</p>${!s.move&&s.rule?`<p class="rule"><b>Zapamiętaj:</b> ${s.rule}</p>`:''}`;foot();ctl(!s.move)}
 const ctl=ok=>{const last=k===l.steps.length-1;buttons(u.ctl,[k>0&&['Wstecz',()=>{k--;step()}],last?ok&&[next?'Następna lekcja':'Wróć do listy',next||'#/podstawy',true]:['Dalej',()=>{k++;step()},ok]])};
 step();return()=>{}}

/** Jedno zadanie na szachownicy; zdarzenia: ready, wrong, right, solved */
export function puzzleBoard(el,[,fen,mv],on,deal=false){
 const ms=mv.split(' '),g=new Chess(fen),T=timers(),side=g.turn()==='w'?'b':'w';let i=0;
 const mk=s=>({from:s.slice(0,2),to:s.slice(2,4),promotion:s[4]});
 const bd=new Board(el,{fen,side,deal,onMove:m=>{const t=new Chess(g.fen());t.move(m);
  if(uci(m)!==ms[i]&&!t.isCheckmate()){bd.reject(m);on('wrong',m,g.fen());return}
  const mate=t.isCheckmate();go(uci(m));if(mate||i>=ms.length){bd.allow(null);if(!mate)bd.ripple();on('solved')}else{on('right');reply()}}});
 const go=s=>{const m=g.move(mk(s));i++;bd.show();bd.set(g.fen(),m);return m};
 const reply=()=>{bd.allow(null);T.after(wait,()=>{go(ms[i]);wait=650;bd.allow(side);on('ready')})};
 let wait=deal?1150:650;reply();
 return{side,hint:full=>bd.show(full?{arrows:[{uci:ms[i]}]}:{marks:[ms[i].slice(0,2)]}),
  solve(){bd.allow(null);const n=()=>{if(i>=ms.length)return on('shown');go(ms[i]);T.after(900,n)};n()},stop:T.clear}}

/** Poziom zadań pamiętany do zamknięcia strony */
let level=1;const levels=[['Wszystkie',0,9999],['Łatwe',0,1000],['Średnie',1000,1400],['Trudne',1400,9999]];
export function puzzleView(root,theme,learn){
 const mix=theme==='mix',t=mix?{name:'Zadania mieszane'}:themes[theme];
 const all0=mix?Object.values(puzzles).flat():puzzles[theme];let pool;const setPool=()=>{pool=all0;if(!learn&&level){const [a,b]=levels[level].slice(1);const f=all0.filter(z=>z[3]>=a&&z[3]<b);if(f.length)pool=f}};setPool();
 const u=stage(root,{back:'#/taktyka',backText:'Taktyka',title:t.name});let n=0,ok=0,all=0,p,seen=new Set(),gone=false;
 const LEARN=8;
 function next(){p?.stop();const el=document.createElement('div');u.b.replaceChildren(el);
  let z;if(learn)z=pool[n];else{if(seen.size===pool.length)seen.clear();do z=rnd(pool);while(seen.has(z));seen.add(z)}
  n++;let clean=true,hints=0,done=false;
  const who=()=>p.side==='w'?'białymi':'czarnymi';
  const ctl=()=>buttons(u.ctl,done?[learn&&n>=LEARN?['Przejdź do praktyki',`#/taktyka/${theme}/praktyka`,true]:['Następne',next,true]]:
   [['Podpowiedź',()=>{clean=false;p.hint(hints++>0)}],['Pokaż rozwiązanie',()=>{clean=false;done=true;buttons(u.ctl,[]);p.solve()}]]);
  const finish=msg=>{done=true;all++;if(clean)ok++;u.say.innerHTML=msg;foot();ctl()};
  const ask=()=>{u.say.innerHTML=(learn&&n===1?`<p>${t.what}</p>`:'')+`<strong class="move">Grasz ${who()}</strong><p>${learn?t.look+' Zaznaczyłem figurę, która powinna ruszyć.':'Znajdź najlepszy ruch.'}</p>`;if(learn)p.hint(false)};
  let first=true;
  const S=z[2].split(' '),f1=(()=>{const c=new Chess(z[1]);c.move({from:S[0].slice(0,2),to:S[0].slice(2,4),promotion:S[0][4]});return c.fen()})(),me=n;let bad=0;
  p=puzzleBoard(el,z,(e,m,fen)=>{
   if(e==='ready'){if(first){first=false;ask();ctl()}else{u.say.innerHTML='<p>Dobrze. Szukaj dalej, to jeszcze nie koniec.</p>';if(learn)p.hint(false)}hints=0}
   if(e==='wrong'){clean=false;u.say.innerHTML=`<p class="bad">To nie ten ruch.</p><p>${learn?t.look:'Sprawdź jeszcze raz szachy, bicia i groźby.'}</p>`;const no=++bad;whyNot(fen,m).then(r=>{if(r&&me===n&&no===bad&&!done&&!gone&&r.what)u.say.innerHTML=`<p class="bad">${r.san} nie działa.</p><p>${r.what} ${r.why}</p>`})}
   if(e==='right')bad++,u.say.innerHTML='<p class="good">Dobrze.</p>';
   if(e==='solved')finish('<strong class="move good">Rozwiązane</strong><p>'+(clean?'Za pierwszym razem.':'Następne spróbuj bez pomocy.')+'</p>'+solution(f1,S.slice(1)));
   if(e==='shown')finish('<strong class="move">Tak to szło</strong>'+solution(f1,S.slice(1)))});
  u.say.innerHTML='<p>Patrz na ostatni ruch przeciwnika.</p>';buttons(u.ctl,[]);
  foot()}
 function foot(){if(learn){u.extra.innerHTML=`<p class="legend">Przykład ${n} z ${LEARN}</p>`;return}
  u.extra.innerHTML=`<div class="seg" role="group" aria-label="Trudność">${levels.map(([t],i)=>`<button aria-pressed="${i===level}" data-l="${i}">${t}</button>`).join('')}</div>${all?`<p class="legend">Bez pomyłki: ${ok} z ${all}</p>`:''}`;
  u.extra.onclick=e=>{const b=e.target.closest('[data-l]');if(b){level=+b.dataset.l;setPool();seen.clear();next()}}}
 next();return()=>{gone=true;p?.stop();cancel()}}
