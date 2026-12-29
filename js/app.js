import * as cfg from './settings.js';
import {Board,thumb,around} from './board.js';
import openings from './data/openings2.js';
import games from './data/games.js';
import {lessons as basic,endgames,starts,odds} from './data/lessons2.js';
import course from './data/lessons3.js';
import course2 from './data/lessons4.js';
import {groups,themes} from './data/themes.js';
import glossary from './data/glossary.js';
import {lineView,lessonView,puzzleBoard,puzzleView} from './train.js';
import {gameView,levels} from './game.js';
import {freeView,importView} from './analysis.js';
import {list as drillList,drills} from './drills.js';
import {Chess} from '../vendor/chess.js';
import * as progress from './progress.js';
import {kinds,rules} from './coach.js';
import puzzles from './data/puzzles.js';
import {$,rnd,after} from './ui.js';
const app=$('#app');let stop=null;const lessons=[basic[0],...course,...course2,...basic.slice(1)];
const lastFen=(l,n=99)=>{const c=new Chess();l.moves.slice(0,n).forEach(m=>c.move(m[0]));return c.fen()};
const two=(a,name)=>`<div class="row"><a class="btn" href="${a}/nauka" aria-label="Nauka: ${name}">Nauka</a><a class="btn main" href="${a}/praktyka" aria-label="Praktyka: ${name}">Praktyka</a></div>`;
const link=(h,t,d,pic='')=>`<li><a class="whole${pic?' pic-row':''}" href="${h}">${pic}<span><h3>${t}</h3><p>${d}</p></span></a></li>`;
const row=(pic,t,d,act)=>`<li class="two">${pic}<div class="grow"><h3>${t}</h3><p>${d}</p></div>${act}</li>`;
/** Kafelek: pole szachownicy z figurą */
const tile=p=>`<svg class="tile ${p[0]==='w'?'d':'l'}" viewBox="0 0 40 40" aria-hidden="true"><use href="img/pieces.svg#${p}"/></svg>`;
/** Obrazek motywu: przy macie końcowa pozycja z przewróconym królem, inaczej kluczowy ruch */
const themePic=k=>{const z=puzzles[k].filter(z=>z[3]<1100).at(-1)||puzzles[k][0],ms=z[2].split(' ');let f=z[1];const side=f.split(' ')[1]==='w'?'b':'w';
 const kingOf=(f,c)=>{const g=new Chess(f);return g.findPiece({type:'k',color:c})[0]};
 if(/^mateIn|Mate$/.test(k)){for(const m of ms)f=after(f,m);const g=new Chess(f),kg=kingOf(f,g.turn()),to=ms.at(-1).slice(2,4),b=around([kg,to],side,4);return thumb(f,{side,box:b,king:kg})}
 f=after(f,ms[0]);return thumb(f,{side,arrow:ms[1],box:around([ms[1].slice(0,2),ms[1].slice(2,4)],side,5)})};
const fenPic=(f,side='w')=>thumb(f,{side});
const back=(h,t)=>`<a class="back" href="${h}">← ${t}</a>`;
const playUrl=(c,f)=>`#/graj/partia/${c}/2/1/${encodeURIComponent(f)}`;
const dec=s=>{try{return new Chess(decodeURIComponent(s)).fen()}catch{}};

function home(){
 app.innerHTML=`<div class="hero"><div><h1>Naucz się szachów, zamiast w kółko dostawać mata</h1><p class="lead">Najpierw nauka z tłumaczeniem każdego ruchu, potem praktyka bez ściągi.</p><p class="status" aria-live="polite"></p><div class="row"><button class="btn" id="nx">Inne zadanie</button><a class="btn main" href="#/plan">Co mam dziś ćwiczyć?</a></div></div><div><div id="hb"></div></div></div>
 <div class="ways"><section><h2>Nauka</h2><p>Strona pokazuje ruchy i mówi, po co są.</p><ul class="list">
 ${link('#/podstawy','Lekcje i końcówki','Od ruchów figur po atak na króla',tile('wk'))}${link('#/debiuty','Debiuty',`${openings.length} otwarć i pułapek, białymi i czarnymi`,tile('wp'))}${link('#/taktyka','Motywy taktyczne',`${Object.keys(themes).length} motywów, od mata w 1 ruchu po zugzwang`,tile('wn'))}${link('#/partie','Słynne partie','Zgaduj ruchy mistrzów',tile('wq'))}${link('#/graj/trener','Gra z trenerem','Mówi, co jest źle, dlaczego i co grać',tile('wr'))}</ul></section>
 <section><h2>Praktyka</h2><p>Bez strzałek i bez litości.</p><ul class="list">
 ${link('#/trening','Trening','Na czas, na wpadki i na widzenie szachownicy',tile('br'))}${link('#/taktyka/mix/praktyka','Zadania mieszane','Nie wiesz, czego szukać, jak w prawdziwej partii',tile('bn'))}${link('#/debiuty/losowo','Odpytywanie z debiutów','Losowy wariant do zagrania z pamięci',tile('bp'))}${link('#/koncowki/losowo','Końcówka przeciw silnikowi','Wygraj wygraną albo uratuj remis',tile('bk'))}${link('#/graj','Partia','Z botem, we dwoje albo analiza Twojej partii',tile('bq'))}</ul></section></div>
 <p class="foot"><a href="#/postep">Twój postęp</a> · <a href="#/slownik">Słowniczek</a> · <a href="#/ustawienia">Ustawienia</a><br>Zadania: otwarta baza Lichess (CC0). Bot: Stockfish.js (GPLv3). Figury: Cburnett (CC BY-SA 3.0).</p>`;
 let p;let first=true;const st=$('.status'),go=()=>{p?.stop();const el=document.createElement('div');$('#hb').replaceChildren(el);
  p=puzzleBoard(el,rnd(puzzles.mateIn1.slice(0,45)),e=>{if(e==='ready')st.textContent=(p.side==='w'?'Białe':'Czarne')+' zaczynają i matują w jednym ruchu.';if(e==='wrong')st.innerHTML='<span class="bad">To jeszcze nie mat. Szukaj dalej.</span>';if(e==='solved')st.innerHTML='<span class="good">Mat! Tak się to robi.</span>'},first);first=false};
 $('#nx').onclick=go;go();return()=>p.stop()}

function openingsList(){
 const grp=(s,t)=>`<section class="group"><h2>${t}</h2><div class="ops">${openings.filter(o=>o.side===s).map(o=>`<a class="op" href="#/debiuty/${o.id}"><div class="mini">${thumb(lastFen(o.lines[0],7),{side:o.side})}</div><div><h3>${o.name.replace("…","…\u2060")}</h3><span>${o.tag}</span></div></a>`).join('')}</div></section>`;
 app.innerHTML=`<div class="head"><div><h1>Debiuty</h1><p class="muted">Nie ucz się wszystkich. Na start wystarczą trzy: partia włoska, „Odpowiedź 1…e5” i „Odpowiedź 1…d5”. Do tego „1.e4 na wszystko”, gdy rywal zagra coś innego.</p></div><div class="row"><a class="btn" href="#/trening/fiszki">Fiszki</a><a class="btn main" href="#/debiuty/losowo">Odpytaj mnie losowo</a></div></div>${grp('w','Grasz białymi')}${grp('b','Grasz czarnymi')}`;}

function openingPage(o){
 app.innerHTML=`${back('#/debiuty','Debiuty')}<div class="opening"><div class="pic"><div id="b"></div></div><div><h1>${o.name}</h1><p>${o.about}</p><h3>O co w tym chodzi</h3><ul class="plan">${o.plan.map(x=>`<li>${x}</li>`).join('')}</ul></div></div><h2 style="margin-top:2rem">Warianty</h2><ul class="list">${o.lines.map(l=>row(thumb(lastFen(l),{side:o.side}),l.name,l.desc,two(`#/debiuty/${o.id}/${l.id}`,l.name))).join('')}</ul>`;
 new Board($('#b'),{fen:lastFen(o.lines[0],9),side:o.side})}

function line(o,l,learn,random){
 const base=`#/debiuty/${o.id}`,nx=o.lines[o.lines.indexOf(l)+1];
 return lineView(app,{title:`${o.name}: ${l.name}`,back:random?'#/debiuty':base,backText:random?'Debiuty':o.name,side:o.side,moves:l.moves,learn,practice:`${base}/${l.id}/praktyka`,
  again:()=>show(()=>line(o,l,learn,random)),next:random?()=>show(randomLine):nx&&`${base}/${nx.id}/${learn?'nauka':'praktyka'}`,playOn:f=>playUrl(o.side,f)})}
const randomLine=()=>{const o=rnd(openings);return line(o,rnd(o.lines),false,true)};

function gamesList(){
 app.innerHTML=`<h1>Słynne partie</h1><p class="muted">W nauce strona prowadzi Cię przez najważniejsze ruchy. W praktyce zgadujesz, co zagrał mistrz.</p><ul class="list">${games.map(g=>row(thumb(lastFen(g),{side:g.side}),g.name,`${g.who}. ${g.about}`,two('#/partie/'+g.id,g.name))).join('')}</ul>`}
const famous=(g,learn)=>lineView(app,{title:g.name,back:'#/partie',backText:'Słynne partie',side:g.side,moves:g.moves,auto:g.from,learn,practice:`#/partie/${g.id}/praktyka`,endText:'Koniec partii',doneText:'Teraz spróbuj zgadnąć te ruchy samodzielnie.',again:()=>show(()=>famous(g,learn))});

function tactics(){
 app.innerHTML=`<div class="head"><div><h1>Taktyka</h1><p class="muted">Zacznij od matów, widełek i niebronionych figur. Reszta poczeka.</p></div><div class="row"><a class="btn" href="#/trening/sprint">Sprint 3 minuty</a><a class="btn main" href="#/taktyka/mix/praktyka">Zadania mieszane</a></div></div>${groups.map(([n,d,t],i)=>`<details class="group" ${i<2?'open':''}><summary><h2>${n}</h2><span class="muted">${d}</span></summary><ul class="list">${Object.entries(t).map(([k,t])=>row(`<div class="slot" data-k="${k}"></div>`,t.name,t.what,two('#/taktyka/'+k,t.name))).join('')}</ul></details>`).join('')}`;
 // Obrazki rysujemy dopiero po otwarciu grupy
 const fill=d=>d.open&&d.querySelectorAll('.slot:empty').forEach(n=>n.innerHTML=themePic(n.dataset.k));app.querySelectorAll('details').forEach(d=>{fill(d);d.addEventListener('toggle',()=>fill(d))})}
const rowsOf=(a,ok=progress.lessonsDone())=>a.map(l=>{const s=l.steps.find(s=>s.move)||l.steps[0],c=s.fen.split(' ')[1];return link('#/podstawy/'+l.id,l.name+(ok.has(l.id)?' <span class="done">Ukończona</span>':''),l.desc,thumb(s.fen,{side:c,arrow:s.move?.slice(0,4),box:s.move?around([s.move.slice(0,2),s.move.slice(2,4)],c,5):undefined}))}).join('');
const left=()=>{const d=progress.lessonsDone();return lessons.filter(l=>!d.has(l.id))};
const count=()=>`Ukończone lekcje: ${lessons.length-left().length} z ${lessons.length}`;
/** Pierwsza nieukończona lekcja z kursu; „Jak ruszają się figury” tylko, gdy ktoś jeszcze nic nie zrobił */
const nextLesson=c=>{const l=left().find((l,i,a)=>a.length===lessons.length||l!==basic[0]);return l?`<a class="${c}" href="#/podstawy/${l.id}">Następna: ${l.name}</a>`:''};
function basics(){
 app.innerHTML=`<div class="head"><div><h1>Lekcje</h1><p class="muted">${count()}. <a href="#/postep">Twój postęp</a></p></div>${nextLesson('btn')}</div><section class="group"><h2>Kurs: jak myśleć przy szachownicy</h2><p class="muted">Od tego zacznij. Każda lekcja kończy się zasadą, którą stosujesz od razu w partii.</p><ul class="list">${rowsOf(course)}</ul></section><section class="group"><h2>Kurs, część 2: teraz w praktyce</h2><p class="muted">Liczenie ruchów, motywy, obrona i końcówka. Większość pozycji pochodzi z prawdziwych partii.</p><ul class="list">${rowsOf(course2)}</ul></section><section class="group"><h2>Podstawy i tematy</h2><p class="muted">Ruszasz figurami, a strona tłumaczy.</p><ul class="list">${rowsOf(basic)}</ul></section><section><h2>Końcówki</h2><p class="muted">W praktyce grasz przeciw silnikowi, który broni się najlepiej, jak się da.</p><ul class="list">${endgames.map(e=>row(fenPic(e.fen,e.side),e.name,e.desc,e.moves?two('#/koncowki/'+e.id,e.name):`<div class="row"><a class="btn main" href="#/koncowki/${e.id}/praktyka">Praktyka</a></div>`)).join('')}</ul></section><p class="foot"><a href="#/slownik">Słowniczek pojęć</a> · <a href="#/partie">Słynne partie</a></p>`}
function endgame(e,learn,random){
 if(learn&&e.moves)return lineView(app,{title:e.name,back:'#/podstawy',backText:'Lekcje',side:e.side,fen:e.fen,moves:e.moves,learn,practice:`#/koncowki/${e.id}/praktyka`,again:()=>show(()=>endgame(e,true))});
 return gameView(app,{title:e.name,back:'#/podstawy',backText:'Lekcje',color:e.side,level:7,fen:rnd(e.practice),goal:e.goal,intro:e.goal==='win'?'Doprowadź do mata. Uważaj na pata.':'Utrzymaj remis.',again:()=>show(random?randomEnd:()=>endgame(e,false))})}
const randomEnd=()=>endgame(rnd(endgames),false,true);

const sign=t=>`<svg class="thumb" viewBox="0 0 120 120" aria-hidden="true">${[0,1,2].map(y=>[0,1,2].map(x=>`<rect x="${x*40}" y="${y*40}" width="40.5" height="40.5" class="${(x+y)%2?'d':'l'}"/>`).join('')).join('')}<rect class="plate" x="8" y="36" width="104" height="48" rx="8"/><text x="60" y="71" text-anchor="middle">${t}</text></svg>`;
const mini=(f,o)=>thumb(f+' w - - 0 1',{box:[2,2,3],...o});
const drillPic={grozba:mini('8/8/2q5/8/2N5/8/8/8',{arrow:'c6c4',c:'#b5402c'}),trzy:sign('A B C'),wymiana:mini('8/8/4p3/3n4/2B5/8/8/8',{arrow:'c4d5'}),pulapka:sign('??'),dowiez:mini('8/8/2k5/8/3QK3/8/8/8'),podebiucie:mini('8/8/3p4/4p3/4P3/3P4/8/8'),ruch:mini('8/8/4p3/8/3N4/8/8/8',{arrow:'d4e6'}),ukarz:mini('8/8/2r1k3/8/3N4/8/8/8',{arrow:'d4c6',c:'#b5402c'}),'co-wisi':mini('8/8/2n5/8/2R5/8/8/8',{arrow:'c4c6'}),decyzja:mini('8/8/4p3/3p4/2B5/8/8/8',{arrow:'c4d5',c:'#b5402c'}),szachy:mini('8/8/4k3/8/2Q5/8/8/8',{arrow:'c4e6'}),sprint:sign('3:00'),seria:sign('1 życie'),dzieciol:sign('15 ×'),pola:sign('e4'),kolory:sign('?'),skoczek:mini('8/8/3n4/8/2N5/8/8/8',{arrow:'c4d6'}),pamiec:mini('8/8/2k1r3/8/3P4/8/8/8').replace('class="thumb"','class="thumb ghost"'),glowa:mini('8/8/3k4/3Q4/8/8/8/8').replace('class="thumb"','class="thumb ghost"'),fiszki:mini('8/8/3p4/8/3P4/8/8/8',{arrow:'d4d5'}),ocena:mini('8/8/2q5/8/4Q3/8/8/8')};
function training(){
 app.innerHTML=`<div class="head"><div><h1>Trening</h1><p class="muted">Krótkie ćwiczenia, każde na inną umiejętność.</p></div><div class="row"><a class="btn" href="#/postep">Twój postęp</a><a class="btn main" href="#/plan">Ułóż mi plan na dziś</a></div></div>${drillList.map(([n,d,l])=>`<section class="group"><h2>${n}</h2><p class="muted">${d}</p><div class="cards">${Object.entries(l).map(([k,[t,x]])=>`<a class="card" href="#/trening/${k}">${drillPic[k]}<span><h3>${t}</h3><p>${x}</p></span></a>`).join('')}</div></section>`).join('')}`}

function plan(min=20){
 // Ten sam dzień = ten sam plan na każdym urządzeniu, niezależnie od zapisanego postępu
 const d=new Date(),day=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5),at=(a,k=0)=>a[(day+k)%a.length];
 const T=Object.entries(groups[1][2]).slice(0,8),t=at(T),dr=at(['ukarz','decyzja','ruch','co-wisi','grozba','trzy','wymiana','pulapka']),vis=at(['pola','skoczek','glowa','pamiec','kolory']),fav=openings.filter(o=>['wloska','e5','d5','na-inne-obrony'].includes(o.id)).flatMap(o=>o.lines.map(l=>[o,l])),[o,l]=at(fav),e=at(endgames.filter(e=>e.moves)),g=at(games),les=at(lessons.slice(1));
 const S=[['#/taktyka/mateIn1/praktyka','5 matów w 1 ruchu','Rozgrzewka',2],[`#/trening/${dr}`,drills[dr][0],'5 pozycji. Leczy z wpadek',3],[`#/taktyka/${t[0]}/nauka`,`Motyw dnia: ${t[1].name}`,'8 przykładów, potem kilka zadań',5]];
 if(min>=20)S.push([`#/debiuty/${o.id}/${l.id}/nauka`,`${o.name}: ${l.name}`,'Najpierw nauka, potem raz z pamięci',5],[`#/koncowki/${e.id}/nauka`,`Końcówka: ${e.name}`,'Przejdź linię i zagraj przeciw silnikowi',5]);
 if(min>=45)S.push([`#/podstawy/${les.id}`,`Lekcja: ${les.name}`,les.desc,5],['#/graj/trener','Jedna spokojna partia','Z trenerem. Po niej obejrzyj swoje błędy',15],[`#/trening/${vis}`,drills[vis][0],'Na koniec, dla oka',2],[`#/partie/${g.id}/nauka`,g.name,'Jeśli masz jeszcze siłę',3]);
 app.innerHTML=`<h1>Plan na dziś</h1><p class="muted">Zmienia się codziennie. Ile masz czasu?</p><div class="seg" role="group" aria-label="Czas">${[10,20,45].map(m=>`<button aria-pressed="${m===min}" data-m="${m}">${m} min</button>`).join('')}</div><ol class="list plan-list">${S.map(([h,t,x,m])=>`<li><a class="whole" href="${h}"><h3>${t}</h3><p>${x} · ok. ${m} min</p></a></li>`).join('')}</ol>
 <section class="group advice"><h2>Jak robić postępy</h2><ul><li><b>Krótko i często.</b> 15 minut dziennie da więcej niż trzy godziny w niedzielę.</li><li><b>Zadania i analiza przed samym graniem.</b> Badanie ponad 40 tysięcy graczy z 2026 roku łączy zadania, lekcje i przegląd własnych partii z szybszym postępem niż samo rozgrywanie partii, najmocniej u początkujących.</li><li><b>Najpierw przestań podstawiać figury.</b> To główny powód przegranych na początku.</li><li><b>Mało debiutów.</b> Jeden białymi i dwa czarnymi w zupełności wystarczą.</li><li><b>Graj wolniej.</b> Partie od 10 minut wzwyż uczą, błyskawice głównie utrwalają odruchy.</li></ul></section>`;
 $('.seg').onclick=e=>{const m=e.target.dataset.m;if(m)plan(+m)}}

/** 1 raz, 2 razy */
const times=n=>n===1?'1 raz':n+' razy';
function progressPage(){const err=progress.topErrors(),sum=err.reduce((s,e)=>s+e[1],0),n=lessons.length-left().length,any=n||sum;
 app.innerHTML=`<h1>Twój postęp</h1>${progress.works()?'':'<p class="bad">Ta przeglądarka blokuje zapisywanie, więc postęp zniknie po zamknięciu strony. Sprawdź, czy to nie tryb prywatny.</p>'}
 <section class="group"><h2>Lekcje</h2><p>${count()}</p><progress max="${lessons.length}" value="${n}" aria-label="Ukończone lekcje"></progress><div class="row">${nextLesson('btn main')}<a class="btn" href="#/podstawy">Wszystkie lekcje</a></div></section>
 <section class="group"><h2>Najczęstsze błędy</h2>${sum?`<p class="muted">${sum>=100?'Z ostatnich 100 błędów':'Zapisane błędy: '+sum}. Nowe wypierają stare, więc lista pokazuje, co psujesz teraz.</p><ul class="list">${err.filter(([k])=>Object.hasOwn(kinds,k)).slice(0,5).map(([k,c])=>`<li class="two err-row"><div class="grow"><h3>${kinds[k][0][0].toUpperCase()+kinds[k][0].slice(1)}</h3><p><b>${times(c)}.</b> ${rules[k]}</p></div><div class="row"><a class="btn" href="#/trening/${kinds[k][1]}" aria-label="Poćwicz: ${kinds[k][0]}">Poćwicz</a></div></li>`).join('')}</ul>`:'<p class="muted">Jeszcze pusto. Zagraj partię z trenerem albo wklej swoją do analizy, a pokażę, na czym tracisz najwięcej.</p><div class="row"><a class="btn" href="#/graj/trener">Zagraj z trenerem</a><a class="btn" href="#/graj/import">Przeanalizuj partię</a></div>'}</section>
 <p class="foot">Zapisuje się tylko w tej przeglądarce, na tym urządzeniu. Nic nie jest wysyłane.</p>${any?'<div class="row"><button class="btn" id="wipe">Wyczyść postęp</button></div>':''}`;
 const w=$('#wipe');if(w){let sure=false;w.onclick=()=>{if(sure){progress.clear();progressPage()}else{sure=true;w.textContent='Na pewno wyczyścić? Tego nie da się cofnąć'}}}}
function dictionary(){app.innerHTML=`<h1>Słowniczek</h1><label class="field">Szukaj<input type="search"></label><dl class="dict">${glossary.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="muted" id="none" hidden>Nie ma takiego pojęcia.</p>`;
 $('input',app).oninput=e=>{const q=e.target.value.toLowerCase();let n=0;app.querySelectorAll('.dict div').forEach(d=>{d.hidden=!d.textContent.toLowerCase().includes(q);n+=!d.hidden});$('#none').hidden=n>0}}
function settings(){const s=cfg.get();app.innerHTML=`<div class="opening"><div class="pic"><div id="b"></div></div><form><h1>Ustawienia</h1><fieldset><legend>Szachownica</legend><div class="row">${[['drewno','Drewno'],['zielen','Zieleń'],['blekit','Błękit'],['szarosc','Szarość']].map(([v,t])=>`<label class="opt"><input type="radio" name="board" value="${v}" ${v===s.board?'checked':''}><span>${t}</span></label>`).join('')}</div></fieldset><fieldset><legend>Animacje</legend><div class="row">${[['1','Włączone'],['0','Wyłączone']].map(([v,t])=>`<label class="opt"><input type="radio" name="anim" value="${v}" ${(v==='1')===s.anim?'checked':''}><span>${t}</span></label>`).join('')}</div></fieldset><fieldset><legend>Dźwięk ruchów</legend><div class="row">${[['0','Wyłączony'],['1','Włączony']].map(([v,t])=>`<label class="opt"><input type="radio" name="sound" value="${v}" ${(v==='1')===s.sound?'checked':''}><span>${t}</span></label>`).join('')}</div></fieldset><p class="muted">Zapisuje się tylko na tym urządzeniu.</p></form></div>`;
 new Board($('#b'),{fen:'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4'});
 $('form').onchange=()=>{const d=new FormData($('form'));cfg.set({board:d.get('board'),sound:d.get('sound')==='1',anim:d.get('anim')==='1'});cfg.click()}}

const opts=(name,a,on)=>a.map(([v,t,d],i)=>`<label class="opt"><input type="radio" name="${name}" value="${v}" ${i===on?'checked':''}><span>${t}${d?`<small>${d}</small>`:''}</span></label>`).join('');
function setup(coach){
 app.innerHTML=`<div class="playpage"><form class="setup"><h1>Zagraj z botem</h1><p class="muted">Zacznij od niskiego poziomu. Jak wygrasz trzy razy z rzędu, idź wyżej.</p>
 <fieldset><legend>Poziom</legend><div class="levels">${opts('l',levels.map(([n,d],i)=>[i,`<svg class="lv" viewBox="0 0 40 40" aria-hidden="true"><use href="img/pieces.svg#${['wp','wp','wn','wb','wr','wr','wq','wk'][i]}"/></svg>${n}`,d]),1)}</div></fieldset>
 <fieldset><legend>Twój kolor</legend><div class="row">${opts('c',[['w','Białe'],['b','Czarne'],['r','Losowo']],0)}</div></fieldset>
 <fieldset><legend>Tryb</legend><div class="row">${opts('t',[['1','Nauka','trener tłumaczy każdy ruch'],['0','Praktyka','grasz sam, analiza po partii']],coach?0:1)}</div></fieldset>
 <details><summary>Więcej opcji</summary><fieldset><legend>Od czego zaczynacie</legend><div class="row">${opts('s',starts.map((s,i)=>[i,s[1],s[2]]),0)}</div></fieldset><fieldset><legend>Fory dla Ciebie (w normalnej partii)</legend><div class="row">${opts('o',odds,0)}</div></fieldset></details>
 <button class="btn main">Zaczynamy</button></form><section><h2>Bez bota</h2><ul class="list">${link('#/graj/import','Przeanalizuj swoją partię','Wklej zapis z chess.com lub Lichess i zobacz błędy')}${link('#/graj/analiza','Szachownica do analizy','Ruszaj dowolnie, silnik ocenia')}${link('#/graj/dwoje','Gra we dwoje','Jeden telefon, dwóch graczy')}</ul></section></div>`;
 $('form').onsubmit=e=>{e.preventDefault();const d=new FormData(e.target),c=d.get('c')==='r'?rnd(['w','b']):d.get('c');let f=starts[+d.get('s')][0];const o=d.get('o');
  if(!f&&o){const g=new Chess(),bot=c==='w'?'b':'w',r=bot==='w'?1:8;g.remove(({n:'b',r:'a',q:'d'})[o]+r);f=g.fen()}
  location.hash=`#/graj/partia/${c}/${d.get('l')}/${d.get('t')}${f?'/'+encodeURIComponent(f):''}`}}
const game=([,,c,l,t,f])=>gameView(app,{color:c==='b'?'b':'w',level:levels[l]?+l:1,coach:t==='1',fen:f&&dec(f),again:route});

function pick(p){const [a,b,c,d]=p,mode=['nauka','praktyka'];
 if(a==='debiuty'){if(!b)return openingsList;if(b==='losowo')return randomLine;const o=openings.find(x=>x.id===b),l=o?.lines.find(x=>x.id===c);if(l&&mode.includes(d))return()=>line(o,l,d==='nauka');if(o)return()=>openingPage(o);return openingsList}
 if(a==='taktyka')return b==='mix'?()=>puzzleView(app,'mix',false):Object.hasOwn(themes,b||'')&&mode.includes(c)?()=>puzzleView(app,b,c==='nauka'):tactics;
 if(a==='podstawy'){const i=lessons.findIndex(x=>x.id===b);return i<0?basics:()=>lessonView(app,lessons[i],lessons[i+1]&&'#/podstawy/'+lessons[i+1].id)}
 if(a==='koncowki'){if(b==='losowo')return randomEnd;const e=endgames.find(x=>x.id===b);return e?()=>endgame(e,c==='nauka'):basics}
 if(a==='partie'){const g=games.find(x=>x.id===b);return g&&mode.includes(c)?()=>famous(g,c==='nauka'):gamesList}
 if(a==='trening')return Object.hasOwn(drills,b||'')?()=>drills[b][2](app,c):training;
 if(a==='graj')return b==='partia'?()=>game(p):b==='analiza'?()=>freeView(app,{fen:c&&dec(c)}):b==='dwoje'?()=>freeView(app,{duo:true}):b==='import'?()=>importView(app):()=>setup(b==='trener');
 return {postep:progressPage,plan:()=>plan(),slownik:dictionary,ustawienia:settings}[a]||home}
function show(f){stop?.();stop=null;stop=f()||null}
function route(){const p=location.hash.replace(/^#\/?/,'').split('/');show(pick(p));
 const sec={koncowki:'podstawy',partie:'podstawy',slownik:'podstawy',plan:'trening',postep:'podstawy'}[p[0]]||p[0];document.querySelectorAll('nav a').forEach(a=>{const on=a.hash==='#/'+sec;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 const h=$('h1',app);document.title=(p[0]&&h?h.textContent+' · ':'')+'Szachy od zera'}
// Płynne przejścia: miniatura debiutu rośnie w dużą szachownicę i z powrotem
let here=location.hash;
const pin=h=>{document.querySelectorAll('[style*=view-transition-name]').forEach(n=>n.style.viewTransitionName='');const big=app.querySelector('.stage .b>.board,.stage .b.board,.pic>.board,#hb>.board'),m=big||[...app.querySelectorAll('.op')].find(a=>a.hash===h)?.querySelector('.mini');if(m)m.style.viewTransitionName='plansza'};
addEventListener('hashchange',()=>{const from=here,to=here=location.hash,go=()=>{route();scrollTo(0,0);app.focus({preventScroll:true})};
 if(!document.startViewTransition||cfg.calm()||document.hidden)return go();
 pin(to);const t=document.startViewTransition(()=>{go();pin(from)});for(const p of [t.ready,t.finished,t.updateCallbackDone])p.catch(()=>{})});route();
if('serviceWorker'in navigator&&(location.protocol==='https:'))navigator.serviceWorker.register('sw.js').catch(()=>{});
