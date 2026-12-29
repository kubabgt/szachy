import {Chess} from '../vendor/chess.js';
import {Board} from './board.js';
import {think,cancel} from './engine.js';
import {review} from './review.js';
import {explain,html,brief,purpose,line} from './coach.js';
import {$,pl,sanOf,stage,buttons,moveList} from './ui.js';
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const score=(cp,t)=>{const v=t==='w'?cp:-cp;if(Math.abs(v)>9000)return `mat w ${Math.max(1,10000-Math.abs(v))} dla ${v>0?'białych':'czarnych'}`;return (v>0?'+':'')+(v/100).toFixed(1).replace('.',',')};
const result=g=>g.isCheckmate()?`Mat. Wygrywają ${g.turn()==='w'?'czarne':'białe'}.`:g.isStalemate()?'Pat, remis.':g.isDraw()?'Remis.':'';

/** Swobodna szachownica: duo = gra we dwoje na jednym urządzeniu, inaczej analiza z silnikiem */
export function freeView(root,{duo,fen}){
 const u=stage(root,{back:'#/graj',backText:'Graj',title:duo?'Gra we dwoje':'Szachownica do analizy'});
 let g=new Chess(fen||START),base=g.fen(),on=!duo,spin=duo,alive=true,turn=0;
 const seen=new Map();const bd=new Board(u.b,{fen:g.fen(),onMove:m=>{g.move(m);next()}});
 u.extra.innerHTML='<div class="moves"></div>'+(duo?'':'<label class="field">Pozycja (FEN)<input type="text" spellcheck="false" autocomplete="off"></label><p class="legend bad" id="fe"></p>');
 const fe=$('input',u.extra);
 if(fe)fe.onchange=()=>{try{const n=new Chess(fe.value.trim());g=n;base=g.fen();$('#fe').textContent='';next()}catch{$('#fe').textContent='To nie jest poprawna pozycja FEN.'}};
 async function next(){const t=++turn;cancel();const f=base.split(' '),h=g.history({verbose:true});bd.show();if(spin)bd.side=g.turn();bd.set(g.fen(),h.at(-1)||null);if(spin)bd.flip(g.turn());
  bd.allow(g.isGameOver()?null:'*');$('.moves',u.extra).innerHTML=moveList(g.history(),f[1],+f[5]);if(fe)fe.value=g.fen();
  const back=()=>{g.undo();next()},reset=()=>{g=new Chess(base);next()};
  buttons(u.ctl,[['Cofnij',back,false,!h.length],['Obróć',()=>{spin=false;bd.flip()}],duo&&[spin?'Nie obracaj sam':'Obracaj po ruchu',()=>{spin=!spin;next()}],!duo&&[on?'Wyłącz silnik':'Włącz silnik',()=>{on=!on;next()}],!duo&&!g.isGameOver()&&['Graj stąd z botem',`#/graj/partia/${g.turn()}/2/1/${encodeURIComponent(g.fen())}`],['Od nowa',reset,false,!h.length],duo&&h.length>1&&['Pokaż błędy',()=>{turn++;bd.allow(null);review({u,bd,hist:h,fen0:base,me:'*',ask,alive:()=>alive,again:()=>freeAgain()})}]]);
  const end=result(g),who=`<strong class="move">${g.turn()==='w'?'Ruch białych':'Ruch czarnych'}</strong>`;
  if(end){u.say.innerHTML=`<strong class="move">${end}</strong>`;return}
  if(!on){u.say.innerHTML=who+(g.isCheck()?'<p class="bad">Szach!</p>':duo?'<p>Podajcie sobie telefon.</p>':'<p>Ruszaj obiema stronami.</p>');return}
  u.say.innerHTML=who+'<p class="muted">Liczę…</p>';
  try{const r=await think(g.fen(),{depth:14});if(!alive||t!==turn)return;seen.set(g.fen(),r);const l=h.at(-1),p=l&&seen.get(l.before);let was='';if(p){const e=explain({fen:l.before,move:l.from+l.to+(l.promotion||''),before:p,after:r});was=e.level<2?`<div class="them">${brief(e)}</div>`:`<div class="them">${html(e)}</div>`}const w=purpose(g.fen(),r.best,r.pv,r.cp);u.say.innerHTML=was+who+`<p>Ocena: <b>${score(r.cp,g.turn())}</b> (plus to przewaga białych).</p><p>Najlepszy ruch: <b>${sanOf(g.fen(),r.best)}</b>${w.length?`, bo ${w.slice(0,2).join(' oraz ')}`:''}.</p><p class="muted">Dalej: ${line(g.fen(),r.pv,6)}</p>`;bd.show({arrows:[{uci:r.best}]})}
  catch(e){if(alive&&t===turn&&e.message==='silnik')u.say.innerHTML=who+'<p class="bad">Silnik się nie wczytał. Sprawdź internet i odśwież stronę.</p>'}}
 const ask=async(f,o)=>{try{const r=await think(f,o);return alive?r:null}catch{return null}};
 const freeAgain=()=>{alive=false;cancel();freeView(root,{duo,fen})};
 next();return()=>{alive=false;cancel()}}

/** Wklej PGN z chess.com lub Lichess i zobacz błędy */
export function importView(root){
 root.innerHTML=`<form class="setup"><a class="back" href="#/graj">← Graj</a><h1>Przeanalizuj swoją partię</h1><p>Na chess.com: otwórz partię → Udostępnij → PGN → kopiuj. Na Lichess: dół strony analizy → PGN. Wklej całość tutaj, nic nie jest nigdzie wysyłane.</p>
 <label class="field">Zapis partii (PGN)<textarea rows="8" required spellcheck="false" placeholder="1. e4 e5 2. Nf3 Nc6 …"></textarea></label><p class="bad" role="alert"></p>
 <fieldset><legend>Grałeś jako</legend><div class="row">${[['w','Białe'],['b','Czarne'],['*','Pokaż obie strony']].map(([v,t],i)=>`<label class="opt"><input type="radio" name="c" value="${v}" ${i?'':'checked'}><span>${t}</span></label>`).join('')}</div></fieldset><button class="btn main">Analizuj</button></form>`;
 let alive=true;
 $('form',root).onsubmit=e=>{e.preventDefault();const t=$('textarea',root).value.trim(),me=new FormData(e.target).get('c'),g=new Chess();
  try{g.loadPgn(t)}catch{try{g.loadPgn(t.replace(/\{[^}]*\}/g,'').replace(/\$\d+/g,''))}catch{g.reset()}}
  const h=g.history({verbose:true});if(!h.length){$('[role=alert]',root).textContent='Nie udało się odczytać partii. Skopiuj cały PGN, razem z numerami ruchów.';return}
  const fen0=h[0].before,u=stage(root,{back:'#/graj',backText:'Graj',title:'Analiza partii'}),bd=new Board(u.b,{fen:fen0,side:me==='b'?'b':'w',onMove:()=>{}});
  review({u,bd,hist:h,fen0,me,alive:()=>alive,again:()=>{cancel();importView(root)},ask:async(f,o)=>{try{return await think(f,o)}catch(e){if(alive&&e.message==='silnik')u.say.innerHTML='<p class="bad">Silnik się nie wczytał. Sprawdź internet.</p>';return null}}})};
 return()=>{alive=false;cancel()}}
