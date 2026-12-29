import {Chess} from '../vendor/chess.js';
import {Board} from './board.js';
import {puzzleBoard} from './train.js';
import {think,cancel} from './engine.js';
import {explain,html,question,purpose,nudge,watch,threats,flip} from './coach.js';
import {addErrors} from './progress.js';
import {gameView} from './game.js';
import {traps,plots,choices,trades,ahead} from './data/drills2.js';
import puzzles from './data/puzzles.js';
import openings from './data/openings2.js';
import {decisions,evals} from './data/drills.js';
import {$,pl,sanOf,after,mv,rnd,stage,buttons,timers,copyAi,replay} from './ui.js';
const EMPTY='8/8/8/8/8/8/8/8 w - - 0 1',FILES='abcdefgh';
const flat=Object.values(puzzles).flat().sort((a,b)=>a[3]-b[3]);
const sq=()=>rnd([...FILES])+(1+Math.floor(Math.random()*8));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const open=(root,title)=>stage(root,{back:'#/trening',backText:'Trening',title});
const fresh=u=>{const el=document.createElement('div');u.b.replaceChildren(el);return el};
const score=(u,ok,all)=>u.extra.innerHTML=`<p class="legend">Dobrze: ${ok} z ${all}</p>`;
const clock=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
/** Odliczanie; zwraca funkcję zatrzymującą */
function countdown(ms,tick,end){const stop=Date.now()+ms,id=setInterval(()=>{const l=stop-Date.now();tick(l);if(l<=0){clearInterval(id);end()}},200);tick(ms);return()=>clearInterval(id)}

// --- Zadania na czas i seria ---
function run(root,{title,time,lives,intro}){
 const u=open(root,title),T=timers();let p,halt,on=false;
 const start=()=>{let ok=0,miss=0,rating=450,best=0,left=time;on=true;
  const head=()=>u.say.innerHTML=`<div class="stats"><div><b>${ok}</b>rozwiązane</div>${time?`<div><b>${clock(left)}</b>czas</div>`:''}<div><b>${lives-miss}</b>${lives===1?'życie':'życia'}</div></div>`;
  const over=()=>{if(!on)return;on=false;halt?.();p?.stop();T.clear();u.b.firstChild.style.pointerEvents='none';u.say.innerHTML=`<strong class="move">Wynik: ${ok}</strong><p>${ok?`Najtrudniejsze rozwiązane zadanie miało ranking ${best}.`:'Rozgrzewka za Tobą.'} Spróbuj to pobić.</p>`;buttons(u.ctl,[['Jeszcze raz',start,true],['Inne ćwiczenia','#/trening']])};
  const next=()=>{p?.stop();const w=flat.filter(z=>z[3]>=rating&&z[3]<rating+70),z=rnd(w.length?w:flat.slice(-80));
   p=puzzleBoard(fresh(u),z,e=>{if(!on)return;if(e==='solved'){ok++;best=Math.max(best,z[3]);rating+=28;head();T.after(300,next)}if(e==='wrong'){miss++;head();if(miss>=lives){p.hint(true);on&&T.after(900,over);return}p.solve()}if(e==='shown')T.after(500,next)});
   u.extra.innerHTML=`<p class="legend">Grasz ${p.side==='w'?'białymi':'czarnymi'}.</p>`};
  buttons(u.ctl,[['Zakończ',over]]);if(time)halt=countdown(time,l=>{left=l;head()},over);head();next()};
 new Board(fresh(u),{fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'});u.say.innerHTML=`<p>${intro}</p>`;buttons(u.ctl,[['Start',start,true]]);
 return()=>{on=false;halt?.();p?.stop();T.clear()}}

// --- Metoda dzięcioła: ten sam zestaw w kółko, coraz szybciej ---
const wood=['mateIn1','mateIn2','fork','hangingPiece','pin','skewer','discoveredAttack','backRankMate'].flatMap(k=>puzzles[k].filter(z=>z[3]<1300)).sort((a,b)=>a[0]<b[0]?-1:1);
function woodpecker(root,arg){
 const SIZE=15,sets=Math.floor(wood.length/SIZE),no=Math.min(sets,Math.max(1,+arg||1)),set=wood.slice((no-1)*SIZE,no*SIZE).sort((a,b)=>a[3]-b[3]);
 const u=open(root,`Dzięcioł: zestaw ${no}`),T=timers(),rounds=[];let p;
 const menu=t=>{u.say.innerHTML=t;buttons(u.ctl,[[rounds.length?'Następna runda':'Start',round,true],no>1&&['Poprzedni zestaw',`#/trening/dzieciol/${no-1}`],no<sets&&['Następny zestaw',`#/trening/dzieciol/${no+1}`]]);
  u.extra.innerHTML=rounds.map((r,i)=>`<p class="legend">Runda ${i+1}: ${clock(r.t)}, pomyłki: ${r.m}</p>`).join('')};
 const round=()=>{const t0=Date.now();let i=0,m=0;const next=()=>{p?.stop();if(i>=set.length){rounds.push({t:Date.now()-t0,m});const [a,b]=rounds.slice(-2);return menu(`<strong class="move good">Koniec rundy ${rounds.length}</strong><p>${b?(b.t<a.t?'Szybciej niż poprzednio.':'Tym razem wolniej. Liczy się poprawność, tempo przyjdzie.'):'Zrób ten sam zestaw jeszcze raz, od razu albo jutro.'}</p>`)}
   let missed=false;p=puzzleBoard(fresh(u),set[i++],e=>{if(e==='wrong'&&!missed){missed=true;m++}if(e==='solved')T.after(350,next);if(e==='shown')T.after(600,next)});u.say.innerHTML=`<strong class="move">Zadanie ${i} z ${set.length}</strong><p>Grasz ${p.side==='w'?'białymi':'czarnymi'}.</p>`;
   buttons(u.ctl,[['Pokaż rozwiązanie',()=>{if(!missed){missed=true;m++}buttons(u.ctl,[]);p.solve()}]])};u.extra.innerHTML='';next()};
 new Board(fresh(u),{fen:set[0][1]});menu(`<p>Rozwiązujesz ten sam zestaw 15 zadań kilka razy, za każdym razem szybciej, aż wzory wejdą w krew. Do zestawu ${no} wrócisz tym samym adresem.</p><p class="muted">Twardych badań na tę metodę nie ma, ale wielu graczy ją chwali.</p>`);
 return()=>{T.clear();p?.stop()}}

// --- Pole po polu ---
function coords(root){
 const u=open(root,'Współrzędne');let halt,side='w';
 const idle=t=>{new Board(fresh(u),{fen:EMPTY,side,coords:true});u.say.innerHTML=t;u.extra.innerHTML='';buttons(u.ctl,[['Start',go,true],[side==='w'?'Patrz od czarnych':'Patrz od białych',()=>{side=side==='w'?'b':'w';idle(t)}]])};
 const go=()=>{let ok=0,bad=0,t=sq(),left;const bd=new Board(fresh(u),{fen:EMPTY,side,coords:false,onTap:s=>{if(s===t){ok++;let n;do n=sq();while(n===t);t=n}else{bad++;bd.flash(s)}draw()}});
  const draw=()=>u.say.innerHTML=`<div class="target">${t}</div><p>Trafione: ${ok} · Pudła: ${bad} · ${clock(left)}</p>`;
  buttons(u.ctl,[]);halt=countdown(30000,l=>{left=l;draw()},()=>idle(`<strong class="move">Trafione: ${ok}, pudła: ${bad}</strong><p>${ok>=20?'Świetnie, znasz planszę.':ok>=10?'Dobry wynik. Celuj w 20.':'Kilka rund dziennie i będzie samo.'}</p>`))};
 idle('<p>Masz 30 sekund. Klikaj pola, których nazwy się pojawiają. Znajomość pól przyspiesza czytanie zapisu i liczenie wariantów.</p>');return()=>halt?.()}
function colors(root){
 const u=open(root,'Jasne czy ciemne?');let halt;const box=()=>{const e=fresh(u);e.className='big';return e};
 const go=()=>{let ok=0,bad=0,t=sq(),left;const e=box();const draw=()=>{e.textContent=t;u.say.innerHTML=`<p>Dobrze: ${ok} · Źle: ${bad} · ${clock(left)}</p>`};
  const ans=light=>{const is=(t.charCodeAt(0)-97+ +t[1])%2===0;(light===is)?ok++:bad++;let n;do n=sq();while(n===t);t=n;draw()};
  buttons(u.ctl,[['Jasne',()=>ans(true),true],['Ciemne',()=>ans(false)]]);halt=countdown(30000,l=>{left=l;draw()},()=>idle(`<strong class="move">Dobrze: ${ok}, źle: ${bad}</strong><p>To pierwszy krok do widzenia planszy w głowie.</p>`))};
 const idle=t=>{box().textContent='?';u.say.innerHTML=t;buttons(u.ctl,[['Start',go,true]])};
 idle('<p>Pojawia się nazwa pola, a Ty bez patrzenia na planszę mówisz, jakiego jest koloru. Podpowiedź: a1 jest ciemne.</p>');return()=>halt?.()}

// --- Skoczek ---
const hops=s=>{const x=s.charCodeAt(0)-97,y=+s[1]-1;return[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]].map(([a,b])=>[x+a,y+b]).filter(([a,b])=>a>=0&&b>=0&&a<8&&b<8).map(([a,b])=>FILES[a]+(b+1))};
const fenOf=o=>{let f='';for(let y=8;y;y--){let n=0;for(const x of FILES){const p=o[x+y];if(p){if(n)f+=n;n=0;f+=p}else n++}if(n)f+=n;if(y>1)f+='/'}return f+' w - - 0 1'};
export function knightPath(a,b,no=new Set()){const d={[a]:0},q=[a];while(q.length){const s=q.shift();if(s===b)return d[s];for(const n of hops(s))if(!(n in d)&&!no.has(n)){d[n]=d[s]+1;q.push(n)}}return -1}
function knight(root,arg){
 const guard=arg==='hetman',u=open(root,guard?'Skoczek kontra hetman':'Droga skoczka');let ok=0,all=0;
 const next=()=>{let a,b,q,no,min;do{a=sq();b=sq();q=sq();no=new Set();if(guard){const c=new Chess(fenOf({[q]:'q'}),{skipValidation:true});for(const x of FILES)for(let y=1;y<9;y++)if(x+y===q||c.isAttacked(x+y,'b'))no.add(x+y)}min=a===b||no.has(a)||no.has(b)?-1:knightPath(a,b,no)}while(min<2);
  let at=a,n=0,done=false;const pos=()=>fenOf({[at]:'N',...(guard?{[q]:'q'}:{})});
  const bd=new Board(fresh(u),{fen:pos(),onTap:s=>{if(done)return;if(!hops(at).includes(s))return;if(no.has(s)){bd.flash(s);u.say.innerHTML='<p class="bad">To pole bije hetman.</p>'+goal();return}const from=at;at=s;n++;bd.set(pos(),{from,to:s});if(at===b){done=true;all++;if(n===min)ok++;bd.show();u.say.innerHTML=`<strong class="move ${n===min?'good':''}">Dotarłeś w ${n}</strong><p>${n===min?'Krócej się nie da.':`Dało się w ${min}.`}</p>`;score(u,ok,all);buttons(u.ctl,[['Następne',next,true]])}else u.say.innerHTML=goal()}});
  const goal=()=>`<strong class="move">Cel: ${b}</strong><p>Najkrócej: ${min}. Twoje ruchy: ${n}.</p>`;
  bd.show({marks:[b]});u.say.innerHTML=goal();buttons(u.ctl,[['Od początku',()=>{at=a;n=0;bd.set(pos());u.say.innerHTML=goal()}],['Inne',next],[guard?'Bez hetmana':'Z hetmanem na planszy',guard?'#/trening/skoczek':'#/trening/skoczek/hetman']])};
 next();score(u,0,0);return()=>{}}

// --- Co wisi? ---
export function freePieces(fen){const g=new Chess(fen),by={};if(g.isCheck())return[];for(const m of g.moves({verbose:true}))if(m.captured&&!m.isEnPassant())(by[m.to]??=[]).push(m);
 return Object.keys(by).filter(t=>by[t].some(m=>{const c=new Chess(fen);c.move(m);return !c.isCheckmate()&&!c.moves({verbose:true}).some(r=>r.to===t)}))}
const mids=flat.filter(z=>z[3]<1300);
function hanging(root){
 const u=open(root,'Co wisi?');let ok=0,all=0;
 const next=()=>{let fen,f;do{const z=rnd(mids);fen=Math.random()<.5?z[1]:after(z[1],z[2].split(' ')[0]);f=freePieces(fen)}while(!f.length||f.length>3);
  const side=fen.split(' ')[1],hit=[];let bad=0;const bd=new Board(fresh(u),{fen,side,onTap:s=>{if(hit.length===f.length)return;if(f.includes(s)){if(!hit.includes(s))hit.push(s);bd.show({marks:hit})}else{bad++;bd.flash(s)}draw()}});
  const end=t=>{all++;if(!bad&&hit.length===f.length)ok++;bd.show({marks:f});hit.splice(0,9,...f);u.say.innerHTML=t;score(u,ok,all);buttons(u.ctl,[['Następne',next,true]])};
  const draw=()=>hit.length===f.length?end(`<strong class="move good">Wszystko znalezione</strong><p>${bad?`Pudła: ${bad}.`:'Bez pudła.'}</p>`):u.say.innerHTML=`<strong class="move">Znajdź: ${f.length-hit.length}</strong><p>Grasz ${side==='w'?'białymi':'czarnymi'}. Kliknij figury i pionki rywala, które możesz zbić, a nikt nie odbije.</p>`;
  draw();buttons(u.ctl,[['Pokaż',()=>{bad++;end('<strong class="move">To one</strong><p>Porównaj, kto ich pilnuje.</p>')}]])};
 score(u,0,0);next();return()=>{}}

// --- Wszystkie szachy ---
function checks(root){
 const u=open(root,'Znajdź wszystkie szachy');let ok=0,all=0;
 const next=()=>{let fen,c;do{const z=rnd(mids);fen=after(z[1],z[2].split(' ')[0]);const by=new Set(new Chess(fen).moves({verbose:true}).filter(m=>/[+#]/.test(m.san)).map(m=>m.from+m.to));c=[...by]}while(c.length<2||c.length>6);
  const side=fen.split(' ')[1],hit=[];let bad=0;const arr=l=>({arrows:l.map(x=>({uci:x}))});
  const bd=new Board(fresh(u),{fen,side,onMove:m=>{const k=m.from+m.to;if(c.includes(k)){if(!hit.includes(k))hit.push(k);const p=bd.pieces.get(m.from);bd.put(p.n,m.from);bd.show(arr(hit))}else{bad++;bd.reject(m)}draw()}});bd.allow(side);
  const end=t=>{all++;if(!bad)ok++;bd.allow(null);bd.show(arr(c));u.say.innerHTML=t;score(u,ok,all);buttons(u.ctl,[['Następne',next,true]])};
  const draw=()=>hit.length===c.length?end('<strong class="move good">Masz wszystkie</strong><p>Rób to odruchowo przed każdym ruchem, także za rywala.</p>'):u.say.innerHTML=`<strong class="move">Znalezione: ${hit.length} z ${c.length}</strong><p>Pokaż po kolei każdy ruch, który daje szacha. Figura wróci na miejsce.</p>`;
  draw();buttons(u.ctl,[['Pokaż resztę',()=>{bad++;end('<strong class="move">Wszystkie szachy</strong><p>Których nie widziałeś?</p>')}]])};
 score(u,0,0);next();return()=>{}}

// --- Dobry ruch czy wpadka ---
function decide(root){
 const u=open(root,'Dobry ruch czy wpadka?');let ok=0,all=0;
 let no=0,gone=false;
 const next=()=>{const my=++no,[fen,badM,goodM,pun]=rnd(decisions),isBad=Math.random()<.5,m=isBad?badM:goodM,side=fen.split(' ')[1],bd=new Board(fresh(u),{fen,side});
  bd.show({arrows:[{uci:m,c:'#4a5f8c'}]});u.say.innerHTML=`<strong class="move">Chcesz zagrać ${sanOf(fen,m)}</strong><p>Grasz ${side==='w'?'białymi':'czarnymi'}. Sprawdź, co rywal może odpowiedzieć.</p>`;
  const ans=saidBad=>{const r=saidBad===isBad;all++;if(r)ok++;const af=after(fen,badM);if(isBad){bd.set(af,mv(m));bd.show({arrows:[{uci:pun,c:'#b5402c'}]})}
   u.say.innerHTML=`<strong class="move ${r?'good':'bad'}">${r?'Zgadza się':'Niestety'}</strong><p>${isBad?`To wpadka. Rywal gra ${sanOf(af,pun)} i zyskuje. Lepsze było ${sanOf(fen,goodM)}.`:'To najlepszy ruch w tej pozycji.'}</p>`;score(u,ok,all);buttons(u.ctl,[['Następne',next,true]]);
   Promise.all([think(fen,{depth:11}),isBad?think(af,{depth:11}):null]).then(([a,b])=>{if(gone||my!==no)return;if(isBad){const e=explain({fen,move:badM,before:a,after:b});if(e.level>1){u.say.innerHTML=`<strong class="move ${r?'good':'bad'}">${r?'Zgadza się, to wpadka':'Niestety, to wpadka'}</strong>`+html(e).replace(/^<strong.*?<\/strong>/,'')}}else{const w=purpose(fen,goodM,a.best===goodM?a.pv:[goodM],a.cp);if(w.length)u.say.insertAdjacentHTML('beforeend',`<p>Ten ruch ${w.slice(0,2).join(' oraz ')}.</p>`)}}).catch(()=>{})};
  buttons(u.ctl,[['Gram to',()=>ans(false),true],['To wpadka',()=>ans(true)]])};
 score(u,0,0);next();return()=>{gone=true;cancel()}}

// --- Trener ocenia dowolny ruch ---
const RED='#b5402c',uci=m=>m.from+m.to+(m.promotion||''),white=c=>c==='w'?'białymi':'czarnymi';
/**
 * Jedna pozycja do zagrania z trenerem. live() mówi, czy widok nadal ją pokazuje.
 * done(ok) dostaje wynik pierwszej próby, note(r) dopisuje komentarz pod oceną.
 */
function solve(u,T,{fen,live,next,lead,done,note}){
 const side=fen.split(' ')[1];let first=true,tip=false,base;
 const a=()=>base??=think(fen,{depth:13});const lost=()=>{if(live()){u.say.innerHTML='<p class="bad">Silnik się nie wczytał. Sprawdź internet i spróbuj ponownie.</p>';base=null;buttons(u.ctl,[['Następna pozycja',next,true]])}};
 const bd=new Board(fresh(u),{fen,side,onMove:async m=>{const g=new Chess(fen),mm=g.move(m);bd.allow(null);bd.show();bd.set(g.fen(),mm);u.say.innerHTML='<p class="muted">Trener sprawdza ruch…</p>';buttons(u.ctl,[]);
  try{const x=await a(),y=g.isGameOver()?null:await think(g.fen(),{depth:12});if(!live())return;const r=explain({fen,move:uci(mm),before:x,after:y});if(first){first=false;done(r.level<2&&!tip);if(r.level>1)addErrors([r.kind])}
   const more=note?await note(r,x):'';if(!live())return;
   const show=()=>{if(!live())return;bd.show(r.level>1&&r.refute?{arrows:[{uci:r.refute,c:RED}]}:{});u.say.innerHTML=html(r)+more;buttons(u.ctl,[['Następna pozycja',next,r.level<2],['Spróbuj inaczej',()=>{bd.show();bd.set(fen);bd.allow(side);ask()},r.level>1],r.level>1&&r.reply.length&&['Pokaż, co się stanie',()=>{buttons(u.ctl,[]);replay(bd,T,r.m.after,r.reply,show)}],['Zapytaj AI',e=>copyAi(e.currentTarget,question(fen,r))]])};show()}catch(e){if(e.message!=='anulowano')lost()}}});
 const ask=()=>{u.say.innerHTML=`${lead||`<strong class="move">Grasz ${white(side)}</strong>${watch(fen)}`}<p class="muted">Zagraj, co uważasz. Każdy ruch dostanie ocenę i powód.</p>`;buttons(u.ctl,[['Podpowiedź',async()=>{tip=true;try{const r=await a();if(!live()||bd.can===null)return;const n=nudge(fen,r);bd.show({marks:[n.mark]});u.say.innerHTML=`<strong class="move">Wskazówka</strong><p>${n.text}</p>`}catch(e){if(e.message!=='anulowano')lost()}}],['Pomiń',next]])};
 bd.allow(side);ask();a().catch(()=>{base=null})}
/** Wspólna obudowa: losuje pozycje bez powtórek, liczy wynik i sprząta po wyjściu */
function series(root,title,pool,play){const u=open(root,title),T=timers();let ok=0,all=0,no=0,gone=false,bag=[];
 const next=()=>{T.clear();const my=++no;if(!bag.length)bag=shuffle(pool);play({u,T,z:bag.pop(),next,live:()=>!gone&&my===no,done:r=>{all++;if(r)ok++;score(u,ok,all)}})};
 score(u,0,0);next();return()=>{gone=true;T.clear();cancel()}}

const calmPos=evals.filter(([f,cp])=>Math.abs(cp)<=300&&!new Chess(f).isCheck()).map(e=>e[0]);
const anyMove=root=>series(root,'Znajdź dobry ruch',calmPos,({z,...c})=>solve(c.u,c.T,{...c,fen:z}));

// --- Tu ktoś się pomylił: pozycja z prawdziwej partii tuż przed błędem ---
const trap=root=>series(root,'Tu ktoś się pomylił',traps,({z:[fen,slip],...c})=>solve(c.u,c.T,{...c,fen,
 lead:`<strong class="move">Grasz ${white(fen.split(' ')[1])}</strong><p>To pozycja z prawdziwej partii. Ktoś zagrał tu ruch, który ją zepsuł. Zagraj lepiej.</p>`,
 note:async(r,x)=>{if(uci(r.m)===slip)return'<p>Dokładnie ten błąd padł w prawdziwej partii.</p>';if(r.level>1)return'';
  const f=after(fen,slip),e=explain({fen,move:slip,before:x,after:await think(f,{depth:12})});return`<div class="them"><p><b>W partii zagrano ${e.san}.</b> ${e.what} ${e.why}</p></div>`}}));

// --- Co on knuje? Najpierw groźba, potem obrona ---
const threat=root=>series(root,'Co on knuje?',plots,({z:fen,...c})=>{const {u,live}=c,me=fen.split(' ')[1],him=me==='w'?'b':'w',f=flip(fen),t=threats(fen),goal=t.wins.filter(x=>x.gain>=2);let miss=0;
 const best=t.mate||goal[0].m,name=t.mate?'mat':'strata figury';
 const defend=()=>{if(live())solve(u,c.T,{...c,fen,done:r=>c.done(r&&!miss),lead:`<strong class="move">Teraz to zatrzymaj</strong><p>Grozi ${pl(best.san)}. Grasz ${white(me)}: obroń się albo znajdź coś mocniejszego.</p>`})};
 const found=(m,won)=>{bd.allow(null);bd.show();bd.set(m.after,m);u.say.innerHTML=`<strong class="move ${won?'good':''}">${won?'Tak, ':''}${pl(m.san)}</strong><p>${t.mate?'To byłby mat.':`Rywal ${purpose(f,uci(m),[uci(m)])[0]||'zyskuje materiał'}.`} Właśnie to grozi, jeśli nic z tym nie zrobisz.</p>`;buttons(u.ctl,[['Broń się',defend,true]])};
 const bd=new Board(fresh(u),{fen:f,side:me,onMove:m=>{const g=new Chess(f),mm=g.move(m);if(g.isCheckmate()||!t.mate&&goal.some(x=>x.m.to===mm.to&&x.m.from===mm.from))return found(mm,true);
  miss++;bd.reject(mm);const same=goal.some(x=>x.m.to===mm.to)&&mm.captured;u.say.innerHTML=`<p class="bad">${pl(mm.san)} to nie jest największa groźba.</p><p>${same?'Cel dobry, ale tym biciem rywal by stracił. Bije się tańszą figurą.':t.mate?'Szukaj mocniej: sprawdź wszystkie jego szachy.':'Sprawdź, co może zbić z zyskiem.'}</p>`;if(miss>1)bd.show({marks:[best.from]})}});
 bd.allow(him);u.say.innerHTML=`<strong class="move">Grasz ${white(me)}, ale najpierw rusz za rywala</strong><p>Gdyby teraz był jego ruch, co by zagrał? Szukasz: ${name}.</p>`;
 buttons(u.ctl,[['Podpowiedź',()=>{miss=Math.max(miss,1);bd.show({marks:[best.from]})}],['Pokaż',()=>{miss++;found(best,false)}]])});

// --- Jeden z trzech ---
const three=root=>series(root,'Jeden z trzech',choices,({z,...c})=>{const {u,live,next}=c,[fen]=z,side=fen.split(' ')[1],ms=shuffle(z.slice(1)),good=z[1],C=['#1f6b52','#3b5f9e','#8a5a14'];let picked=null,base;
 const bd=new Board(fresh(u),{fen,side}),seen={};const all=()=>bd.show({arrows:ms.map((m,i)=>({uci:m,c:C[i]}))});all();
 const verdict=async m=>{const af=after(fen,m);bd.show();bd.set(af,mv(m));u.say.innerHTML='<p class="muted">Trener sprawdza ruch…</p>';
  try{const x=await(base??=think(fen,{depth:13})),r=seen[m]??=explain({fen,move:m,before:x,after:new Chess(af).isGameOver()?null:await think(af,{depth:12})});if(!live())return;
   if(r.level>1&&r.refute)bd.show({arrows:[{uci:r.refute,c:RED}]});u.say.innerHTML=html(r);menu(r)}catch(e){if(e.message!=='anulowano'&&live()){base=null;u.say.innerHTML='<p class="bad">Silnik się nie wczytał. Sprawdź internet i spróbuj ponownie.</p>';menu()}}};
 const menu=r=>buttons(u.ctl,[['Następna',next,true],...ms.map(m=>['Czemu '+sanOf(fen,m)+'?',()=>verdict(m),false,r&&uci(r.m)===m]),r&&['Zapytaj AI',e=>copyAi(e.currentTarget,question(fen,r))]]);
 u.say.innerHTML=`<strong class="move">Grasz ${white(side)}</strong><p>Jeden z tych ruchów jest dobry, dwa psują pozycję. Zanim wybierzesz, sprawdź, co odpowie rywal na każdy z nich.</p>`;
 buttons(u.ctl,ms.map(m=>[sanOf(fen,m),()=>{if(picked)return;picked=m;c.done(m===good);verdict(m)}]))});

// --- Bić czy nie bić? ---
const who={p:'pionek',n:'skoczek',b:'goniec',r:'wieża',q:'hetman',k:'król'};
const trade=root=>series(root,'Bić czy nie bić?',trades,({z:[fen,m,yes],...c})=>{const {u,live,next}=c,side=fen.split(' ')[1],g=new Chess(fen),x=g.move(mv(m)),sq=x.to,b=new Chess(fen),list=col=>b.attackers(sq,col).map(s=>who[b.get(s).type]);
 const bd=new Board(fresh(u),{fen,side});bd.show({arrows:[{uci:m}]});
 const count=`<p><b>Na ${sq} patrzą:</b> Twoje: ${list(side).join(', ')}. Rywala: ${list(side==='w'?'b':'w').join(', ')||'nic'}.</p>`;
 const say=async a=>{const r0=a===!!yes;c.done(r0);bd.show();bd.set(x.after,x);const head=`<strong class="move ${r0?'good':'bad'}">${r0?'Zgadza się. ':'Nie tym razem. '}${yes?'Bij!':'Nie bij.'}</strong>${count}`;u.say.innerHTML=head;buttons(u.ctl,[['Następna',next,true]]);
  try{const p=await think(fen,{depth:13}),q=g.isGameOver()?null:await think(x.after,{depth:12});if(!live())return;const r=explain({fen,move:m,before:p,after:q});
   if(r.level>1&&r.refute)bd.show({arrows:[{uci:r.refute,c:RED}]});u.say.innerHTML=head+html(r).replace(/^<strong.*?<\/strong>/,'');
   const back=()=>live()&&buttons(u.ctl,[['Następna',next,true],r.reply.length&&['Pokaż dalszy ciąg',()=>{buttons(u.ctl,[]);replay(bd,c.T,x.after,r.reply,back)}],['Zapytaj AI',e=>copyAi(e.currentTarget,question(fen,r))]]);back()}catch{}};
 u.say.innerHTML=`<strong class="move">Grasz ${white(side)}. ${pl(x.san)}?</strong><p>Policz, kto atakuje pole ${sq}, kto go broni i ile te figury są warte. Bijesz czy nie?</p>`;
 buttons(u.ctl,[['Biję',()=>say(true)],['Nie biję',()=>say(false)]])});

// --- Partie z trenerem od gotowej pozycji ---
const match=pickGame=>root=>{let stop;const go=()=>{stop?.();stop=gameView(root,{back:'#/trening',backText:'Trening',coach:true,again:go,...pickGame()})};go();return()=>stop?.()};
const convert=match(()=>{const [fen,me]=rnd(ahead);return{title:'Dowieź wygraną',level:3,color:me,fen,goal:'win',intro:'Masz wyraźną przewagę. Wymieniaj figury, pilnuj swoich i doprowadź do mata.'}});
const onward=match(()=>{const o=rnd(openings),l=rnd(o.lines),g=new Chess();for(const [s] of l.moves)g.move(s);if(g.isGameOver())return{title:'Po debiucie',level:2,color:o.side};return{title:'Po debiucie',level:2,color:o.side,fen:g.fen(),intro:`${o.name}: ${l.name}. Teoria się skończyła, dalej grasz z głowy.`}});

// --- Ukarz błąd: wejdź w głowę rywala ---
const slips=['fork','hangingPiece','mateIn1','pin','skewer','discoveredAttack','mateIn2','backRankMate'].flatMap(t=>puzzles[t].filter(z=>z[3]<1250));
function punish(root){
 const u=open(root,'Za co mnie ukarze?'),T=timers();let ok=0,all=0,no=0,gone=false;
 const next=()=>{T.clear();const my=++no,z=rnd(slips),ms=z[2].split(' '),fen=z[1],side=fen.split(' ')[1],f1=after(fen,ms[0]),him=side==='w'?'b':'w',live=()=>!gone&&my===no;let miss=0;
  const bd=new Board(fresh(u),{fen,side,onMove:m=>{const g=new Chess(f1);const mm=g.move(m);if(mm.from+mm.to+(mm.promotion||'')===ms[1]||g.isCheckmate())return end(true);miss++;bd.reject(mm);u.say.innerHTML=`<p class="bad">${pl(mm.san)} to jeszcze nie to.</p><p>${miss>1?'Zaznaczyłem figurę, która Cię ukarze.':'Zacznij od szachów, potem sprawdź bicia i ruchy, które atakują dwie rzeczy.'}</p>`;if(miss>1)bd.show({marks:[ms[1].slice(0,2)]})}});
  const end=async won=>{all++;if(won&&!miss)ok++;score(u,ok,all);bd.allow(null);bd.show();const f2=after(f1,ms[1]);bd.set(f2,mv(ms[1]));const head=`<strong class="move ${won?'good':''}">${won?'Tak, ':''}${sanOf(f1,ms[1])}</strong>`;u.say.innerHTML=head;const b=[['Następna',next,true]];buttons(u.ctl,b);
   try{const x=await think(fen,{depth:12});if(!live())return;const r=explain({fen,move:ms[0],before:x,after:{cp:await think(f1,{depth:12}).then(y=>y.cp),best:ms[1],pv:ms.slice(1)}});if(!live())return;u.say.innerHTML=head+(r.level>1?html(r).replace(/^<strong.*?<\/strong>/,''):'');buttons(u.ctl,[...b,ms.length>2&&['Pokaż, co się stanie',()=>{buttons(u.ctl,[]);replay(bd,T,f1,ms.slice(1),()=>live()&&buttons(u.ctl,b))}],['Zapytaj AI',e=>copyAi(e.currentTarget,question(fen,r))]])}catch{}};
  u.say.innerHTML='<p>Patrz, jaki ruch robisz…</p>';buttons(u.ctl,[]);T.after(900,()=>{bd.set(f1,mv(ms[0]));bd.allow(him);u.say.innerHTML=`<strong class="move">Zagrałeś ${sanOf(fen,ms[0])}. To błąd</strong><p>Wejdź w skórę rywala i pokaż ruch, którym Cię ukarze.</p>`;buttons(u.ctl,[['Podpowiedź',()=>{miss=Math.max(miss,1);bd.show({marks:[ms[1].slice(0,2)]})}],['Pokaż',()=>end(false)]])})};
 score(u,0,0);next();return()=>{gone=true;T.clear();cancel()}}

// --- Kto stoi lepiej ---
const VAL={p:1,n:3,b:3,r:5,q:9};
function judge(root){
 const u=open(root,'Kto stoi lepiej?');let ok=0,all=0;
 const next=()=>{const k=rnd([0,1,2]),z=rnd(evals.filter(([,e])=>k===0?Math.abs(e)<=35:k===1?e>100:e<-100)),[fen,e]=z;new Board(fresh(u),{fen});
  u.say.innerHTML=`<p>Policz figury, potem spójrz na bezpieczeństwo królów. Ruch mają <b>${fen.split(' ')[1]==='w'?'białe':'czarne'}</b>.</p>`;
  const ans=a=>{all++;if(a===k)ok++;const m=c=>[...fen.split(' ')[0]].reduce((s,x)=>s+((x<'a')===(c==='w')?VAL[x.toLowerCase()]||0:0),0);
   u.say.innerHTML=`<strong class="move ${a===k?'good':'bad'}">${['Mniej więcej równo','Białe stoją lepiej','Czarne stoją lepiej'][k]}</strong><p>Materiał: białe ${m('w')}, czarne ${m('b')}. Ocena silnika: ${Math.abs(e)>9000?'wymuszony mat':(e>0?'+':'')+(e/100).toFixed(1).replace('.',',')}.${k&&(m('w')-m('b'))*e<=0?' Materiał to nie wszystko: liczy się, co zaraz się wydarzy.':''}</p>`;score(u,ok,all);buttons(u.ctl,[['Następne',next,true],['Zbadaj pozycję','#/graj/analiza/'+encodeURIComponent(fen)]])};
  buttons(u.ctl,[['Białe',()=>ans(1)],['Równo',()=>ans(0)],['Czarne',()=>ans(2)]])};
 score(u,0,0);next();return()=>{}}

// --- Pamięć ---
const NAME={k:'król',q:'hetman',r:'wieża',b:'goniec',n:'skoczek',p:'pionek'},ADJ={r:['biała','czarna']};
const label=p=>p?(ADJ[p[1]]||['biały','czarny'])[p[0]==='w'?0:1]+' '+NAME[p[1]]:'puste pole';
const small=flat.filter(z=>{const n=z[1].split(' ')[0].replace(/[^a-z]/gi,'').length;return n>=6&&n<=11});
function memory(root){
 const u=open(root,'Zapamiętaj pozycję');let ok=0,all=0,halt;
 const next=()=>{halt?.();const fen=rnd(small)[1],bd=new Board(fresh(u),{fen}),P=new Map([...bd.pieces].map(([s,p])=>[s,p.id]));
  const hide=()=>{halt?.();u.b.firstChild.classList.add('blind');const occ=shuffle([...P.keys()]).slice(0,4);let e;do e=sq();while(P.has(e));const qs=shuffle([...occ,e]);let i=0;
   const q=()=>{if(i>=qs.length){u.b.firstChild.classList.remove('blind');bd.show();u.say.innerHTML='<strong class="move">Koniec</strong><p>Pomaga zapamiętywanie grupami: król z pionkami, figury na jednej linii.</p>';buttons(u.ctl,[['Następna pozycja',next,true]]);return}
    const s=qs[i++],a=label(P.get(s)),o=new Set([a]);for(const x of shuffle([...new Set([...P.values()].map(label)),'puste pole','biały pionek','czarny pionek','biały skoczek','czarna wieża']))if(o.size<4)o.add(x);
    bd.show({marks:[s]});u.say.innerHTML=`${u.last||''}<strong class="move">Co stało na ${s}?</strong>`;buttons(u.ctl,shuffle([...o]).map(x=>[x,()=>{all++;if(x===a)ok++;u.last=x===a?'<p class="good">Dobrze.</p>':`<p class="bad">Tam było: ${a}.</p>`;score(u,ok,all);q()}]))};u.last='';q()};
  buttons(u.ctl,[['Już pamiętam',hide,true]]);halt=countdown(12000,l=>u.say.innerHTML=`<strong class="move">${clock(l)}</strong><p>Patrz uważnie. Zaraz figury znikną.</p>`,hide)};
 u.say.innerHTML='<p>Masz 12 sekund na zapamiętanie pozycji. Potem figury znikną i padnie pięć pytań.</p>';new Board(fresh(u),{fen:EMPTY});buttons(u.ctl,[['Start',next,true]]);return()=>halt?.()}

// --- Mat w głowie ---
function blind(root){
 const u=open(root,'Mat w głowie'),T=timers();let ok=0,all=0;
 const next=()=>{T.clear();const z=rnd(puzzles.mateIn2.filter(z=>z[3]<1300)),ms=z[2].split(' '),f1=after(z[1],ms[0]),f2=after(f1,ms[1]),f3=after(f2,ms[2]),side=f1.split(' ')[1];let from=null,miss=0,done=false;
  const task=`<p>W głowie zagraj <b>${sanOf(f1,ms[1])}</b>, a potem odpowiedź <b>${sanOf(f2,ms[2])}</b>. Figury na planszy się nie ruszą.</p><strong class="move">Teraz daj mata</strong><p>Kliknij pole, z którego ruszasz, a potem pole docelowe.</p>`;
  const bd=new Board(fresh(u),{fen:f1,side,onTap:s=>{if(done)return;if(!from){from=s;bd.show({marks:[s]});return}if(from===s){from=null;bd.show();return}
   const c=new Chess(f3),m=c.moves({verbose:true}).find(m=>m.from===from&&m.to===s&&m.san.endsWith('#'));from=null;bd.show();if(m)end(m.from+m.to+(m.promotion||''),true);else{miss++;bd.flash(s);u.say.innerHTML='<p class="bad">To nie mat. Wyobraź sobie pozycję jeszcze raz.</p>'+task}}});
  const end=(m,won)=>{done=true;all++;if(won&&!miss)ok++;score(u,ok,all);buttons(u.ctl,[]);bd.set(f2,mv(ms[1]));T.after(800,()=>{bd.set(f3,mv(ms[2]));T.after(800,()=>{bd.set(after(f3,m),mv(m));buttons(u.ctl,[['Następne',next,true]])})});u.say.innerHTML=`<strong class="move ${won?'good':''}">${won?'Mat!':'Tak to szło'}</strong><p>${sanOf(f1,ms[1])} ${sanOf(f2,ms[2])} ${sanOf(f3,m)}</p>`};
  u.say.innerHTML=task;buttons(u.ctl,[['Pokaż',()=>end(ms[3],false)]])};
 score(u,0,0);next();return()=>T.clear()}

// --- Fiszki z debiutów ---
const key=f=>f.split(' ').slice(0,4).join(' ');let cards;
function flash(root,arg){
 cards??=(()=>{const m={};for(const o of openings)for(const l of o.lines){const c=new Chess();l.moves.forEach(([s,t],i)=>{const k=key(c.fen());if(c.turn()===o.side){(m[o.side+k]??={side:o.side,fen:c.fen(),i,last:c.history({verbose:true}).at(-1),ans:{},from:o.name+': '+l.name}).ans[s]??=t}c.move(s)})}return Object.values(m).filter(c=>c.i>=2)})();
 const u=open(root,'Fiszki z debiutów'),pool=arg==='biale'?cards.filter(c=>c.side==='w'):arg==='czarne'?cards.filter(c=>c.side==='b'):cards;let ok=0,all=0;
 const next=()=>{const c=rnd(pool),names=Object.keys(c.ans);let miss=0;const bd=new Board(fresh(u),{fen:c.fen,side:c.side,onMove:m=>{if(names.includes(m.san))return end(m,m.san);miss++;bd.reject(m);u.say.innerHTML=`<p class="bad">${pl(m.san)} to nie ten ruch.</p><p>${miss>1?'Zobacz strzałkę.':'Pomyśl, co tu chcesz osiągnąć.'}</p>`;if(miss>1)hint()}});
  const hint=()=>{const m=new Chess(c.fen).moves({verbose:true}).find(m=>m.san===names[0]);bd.show({arrows:[{uci:m.from+m.to}]})};
  const end=(m,s)=>{all++;if(!miss)ok++;const g=new Chess(c.fen);g.move(s);bd.allow(null);bd.show();bd.set(g.fen(),m);u.say.innerHTML=`<strong class="move good">${pl(s)}</strong><p>${c.ans[s]}</p><p class="muted">${c.from}</p>`;score(u,ok,all);buttons(u.ctl,[['Następna',next,true]])};
  if(c.last)bd.last=c.last;bd.allow(c.side);u.say.innerHTML=`<strong class="move">Grasz ${c.side==='w'?'białymi':'czarnymi'}</strong><p>Jaki ruch pasuje do tego debiutu?</p>`;buttons(u.ctl,[['Podpowiedź',()=>{miss=Math.max(miss,1);hint()}],['Pomiń',next]])};
 score(u,0,0);next();return()=>{}}

export const list=[
['Z trenerem','Trener mówi wprost, co jest źle, dlaczego i co grać zamiast tego.',{ruch:['Znajdź dobry ruch','Zagraj, co chcesz. Każdy ruch dostaje ocenę i powód',anyMove],ukarz:['Za co mnie ukarze?','Właśnie popełniłeś błąd. Znajdź odpowiedź rywala',punish],grozba:['Co on knuje?','Znajdź groźbę rywala, a potem ją zatrzymaj',threat],trzy:['Jeden z trzech','Trzy ruchy, tylko jeden dobry. Trener tłumaczy każdy',three],wymiana:['Bić czy nie bić?','Policz napastników i obrońców, zanim zbijesz',trade],pulapka:['Tu ktoś się pomylił','Pozycje z prawdziwych partii tuż przed błędem',trap]}],
['Partie z trenerem','Grasz z botem, a trener pilnuje każdego ruchu.',{dowiez:['Dowieź wygraną','Masz figurę więcej. Zamień to w mata',convert],podebiucie:['Po debiucie','Zaczynasz tam, gdzie kończy się teoria',onward]}],
['Na wpadki','U początkujących to one przegrywają najwięcej partii.',{'co-wisi':['Co wisi?','Znajdź wszystko, co rywal zostawił bez obrony',hanging],decyzja:['Dobry ruch czy wpadka?','Oceń ruch, zanim go zagrasz',decide],szachy:['Znajdź wszystkie szachy','Wyrabia nawyk sprawdzania wymuszonych ruchów',checks]}],
['Na tempo','Zadania coraz trudniejsze, dopóki dajesz radę.',{sprint:['Sprint 3 minuty','Ile rozwiążesz? Trzy pomyłki i koniec',r=>run(r,{title:'Sprint 3 minuty',time:180000,lives:3,intro:'Trzy minuty, trzy życia. Zadania zaczynają się od łatwych i robią się coraz trudniejsze.'})],
 seria:['Seria do pierwszego błędu','Bez zegara, za to z jednym życiem',r=>run(r,{title:'Seria do błędu',time:0,lives:1,intro:'Nie ma zegara, ale pierwsza pomyłka kończy serię. Ćwiczy cierpliwość i dokładność.'})],
 dzieciol:['Metoda dzięcioła','Ten sam zestaw w kółko, aż wzory wejdą w krew',woodpecker]}],
['Widzenie szachownicy','Krótkie ćwiczenia, idealne w autobusie.',{pola:['Współrzędne','Klikaj wskazane pola przez 30 sekund',coords],kolory:['Jasne czy ciemne?','Kolor pola z pamięci',colors],skoczek:['Droga skoczka','Najkrótsza trasa do celu, także pod ostrzałem hetmana',knight],pamiec:['Zapamiętaj pozycję','Figury znikają, a Ty odpowiadasz',memory],glowa:['Mat w głowie','Dwa ruchy w wyobraźni, trzeci na planszy',blind]}],
['Na wiedzę','Sprawdź, co już umiesz.',{fiszki:['Fiszki z debiutów','Losowa pozycja, jeden ruch z pamięci',flash],ocena:['Kto stoi lepiej?','Białe, czarne czy równo',judge]}]];
export const drills=Object.assign({},...list.map(l=>l[2]));
