import {Chess} from '../vendor/chess.js';
import {Board} from './board.js';
import {think,cancel} from './engine.js';
import {explain,html,brief,watch,nudge,question,purpose,line} from './coach.js';
import {addErrors} from './progress.js';
import {review as runReview} from './review.js';
import {pl,dots,sanOf as san,stage,buttons,timers,moveList,rnd,copyAi,replay} from './ui.js';
// rnd = szansa na losowy ruch, dzięki której niskie poziomy popełniają ludzkie gafy
export const levels=[
 ['Pierwszy raz','często się myli',{rnd:.45,depth:1,skill:0}],['Nowicjusz','podstawia figury',{rnd:.25,depth:1,skill:0}],
 ['Początkujący','łapie proste groźby',{rnd:.12,depth:2,skill:0}],['Amator','rzadko coś oddaje',{rnd:.04,depth:3,skill:2}],
 ['Klubowicz','gra równo',{rnd:0,depth:5,skill:5}],['Mocny','karze błędy',{rnd:0,depth:7,skill:9}],
 ['Ekspert','bardzo trudny',{rnd:0,depth:10,skill:14}],['Maszyna','nie do pokonania',{rnd:0,movetime:800,skill:20}]];
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const arrow=(b,c)=>({uci:b,c});const RED='#b5402c';

export function gameView(root,o){
 const fen0=o.fen||START,lv=levels[o.level][2],T=timers(),me=o.color;
 const u=stage(root,{back:o.back||'#/graj',backText:o.backText||'Nowa gra',title:o.title||`Bot: ${levels[o.level][0]}`});
 let g=new Chess(fen0),over=false,alive=true,turn=0,note='',tip=0;
 const bd=new Board(u.b,{fen:fen0,side:me,deal:true,onMove:played});
 const last=()=>g.history({verbose:true}).at(-1)||null;
 const draw=()=>{bd.set(g.fen(),last());const f=fen0.split(' ');u.extra.innerHTML=`<div class="moves">${moveList(g.history(),f[1],+f[5]||1)}</div>`;const m=u.extra.firstChild;m.scrollTop=m.scrollHeight};
 const say=h=>u.say.innerHTML=h;
 const ctl=()=>buttons(u.ctl,[['Podpowiedź',hint,false,g.turn()!==me],['Cofnij',undo,false,g.history().length<(me===fen0.split(' ')[1]?1:2)],['Obróć',()=>bd.flip()],['Poddaj się',()=>finish('Poddajesz partię.',false)]]);
 // Każda zmiana pozycji zwiększa turn, więc spóźnione odpowiedzi silnika są ignorowane
 async function ask(fen,opt){const t=turn;try{const r=await think(fen,opt);return alive&&t===turn?r:null}catch(e){if(alive&&t===turn&&e.message==='silnik'){say('<p class="bad">Nie udało się uruchomić bota.</p><p>Sprawdź internet i spróbuj ponownie. Po pierwszym wczytaniu działa też offline.</p>');buttons(u.ctl,[['Spróbuj ponownie',()=>next(),true]])}return null}}
 function next(){turn++;tip=0;draw();
  if(g.isGameOver()){const d=g.isDraw()||g.isStalemate();return g.isCheckmate()?finish(g.turn()===me?'Mat. Tym razem wygrał bot.':'Mat! Wygrywasz.',g.turn()!==me):finish(g.isStalemate()?'Pat, czyli remis. Król nie jest szachowany, ale nie ma żadnego ruchu.':d&&g.isThreefoldRepetition()?'Remis przez trzykrotne powtórzenie pozycji.':'Remis.',null)}
  ctl();
  if(g.turn()===me){bd.allow(me);say(g.isCheck()?'<strong class="move bad">Szach!</strong><p>Uciekaj królem, zasłoń się albo zbij atakującą figurę.</p>':`<strong class="move">Twój ruch</strong><p>${o.intro&&g.history().length<2?o.intro:'Zanim ruszysz, sprawdź, czego chce przeciwnik.'}</p>`);
   if(o.coach){const l=last();say(`${o.intro&&g.history().length<2?`<p>${o.intro}</p>`:''}${note?`<div class="them">${note}</div>`:''}<strong class="move">${l?`Rywal zagrał ${pl(l.san)}`:'Zaczynasz'}</strong>${watch(g.fen())}`)}}
  else bot()}
 async function bot(){bd.allow(null);say(`${o.coach&&note?`<p>${note}</p>`:''}<p class="muted">Bot myśli ${dots}</p>`);const t0=Date.now(),t=turn;let m;
  if(Math.random()<lv.rnd)m=rnd(g.moves({verbose:true}));
  else{const r=await ask(g.fen(),lv);if(!r)return;m={from:r.best.slice(0,2),to:r.best.slice(2,4),promotion:r.best[4]}}
  T.after(Math.max(0,500-(Date.now()-t0)),()=>{if(t!==turn)return;bd.show();g.move({from:m.from,to:m.to,promotion:m.promotion});next()})}
 async function played(m){const before=g.fen();note='';bd.show();g.move(m);turn++;
  if(!o.coach||g.isGameOver())return next();
  draw();bd.allow(null);say(`<p class="muted">Trener sprawdza ruch ${dots}</p>`);buttons(u.ctl,[]);
  const a=await ask(before,{depth:11});if(!a)return;const b=await ask(g.fen(),{depth:11});if(!b)return;
  const fa=g.fen(),r=explain({fen:before,move:m.from+m.to+(m.promotion||''),before:a,after:b});if(r.level<2){note=brief(r);return next()}
  addErrors([r.kind]);
  const stop=()=>{bd.show({arrows:[arrow(b.best,RED)]});say(html(r));
  buttons(u.ctl,[['Cofnij i pomyśl',()=>{bd.show();g.undo();next()},true],['Pokaż, co się stanie',()=>{buttons(u.ctl,[]);replay(bd,T,fa,b.pv,stop)}],['Zapytaj AI',e=>copyAi(e.currentTarget,question(before,r))],['Gram dalej',()=>{bd.show();next()}]])};stop()}
 async function hint(){const f=g.fen();if(!tip)say('<p class="muted">Szukam dobrego ruchu…</p>');const r=await ask(g.fen(),{depth:13});if(!r)return;
  if(!tip++){const n=nudge(f,r);bd.show({marks:[n.mark]});say(`<strong class="move">Wskazówka</strong><p>${n.text}</p><p class="muted">Naciśnij Podpowiedź jeszcze raz, a pokażę ruch.</p>`);return}
  const w=purpose(f,r.best,r.pv,r.cp);bd.show({arrows:[arrow(r.best)]});say(`<strong class="move">Dobry ruch: ${san(f,r.best)}</strong>${w.length?`<p><b>Po co:</b></p><ul>${w.slice(0,3).map(x=>`<li>${x}</li>`).join('')}</ul>`:''}<p class="muted">Możliwy dalszy ciąg: ${line(f,r.pv,5)}</p>`)}
 function undo(){note='';cancel();T.clear();bd.show();g.undo();if(g.turn()!==me)g.undo();next()}
 function finish(msg,won){if(over)return;over=true;turn++;cancel();T.clear();bd.allow(null);bd.show();
  const pass=o.goal?(o.goal==='win'?won===true:won!==false):won;
  say(`<strong class="move ${pass?'good':pass===false?'bad':''}">${msg}</strong><p>${o.goal?(pass?'Zadanie wykonane.':o.goal==='win'?'Tu dało się wygrać. Spróbuj jeszcze raz.':'Tu dało się zremisować. Spróbuj jeszcze raz.'):g.history().length>1?'Zobacz, gdzie partia się przechyliła.':''}</p>`);
  buttons(u.ctl,[g.history().length>1&&['Pokaż moje błędy',review,!o.goal],['Jeszcze raz',()=>o.again(),!!o.goal]])}
 const review=()=>runReview({u,bd,hist:g.history({verbose:true}),fen0,me,ask,alive:()=>alive,again:()=>o.again(),counted:!!o.coach});
 next();
 return()=>{alive=false;T.clear();cancel()}}
