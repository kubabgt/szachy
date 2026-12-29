// Trener: zamienia wyliczenia silnika na konkretne powody. Mówi tylko to, co da się sprawdzić na szachownicy.
import {Chess} from '../vendor/chess.js';
import {winPct} from './engine.js';
import {pl,mv,sanOf,after as go} from './ui.js';
const V={p:1,n:3,b:3,r:5,q:9,k:0};
// mianownik, biernik, dopełniacz, "bije go/ją", końcówka czasownika
const N={p:['pionek','pionka','pionka','go',''],n:['skoczek','skoczka','skoczka','go',''],b:['goniec','gońca','gońca','go',''],r:['wieża','wieżę','wieży','ją','a'],q:['hetman','hetmana','hetmana','go',''],k:['król','króla','króla','go','']};
const MANY={p:'pionki',n:'skoczki',b:'gońce',r:'wieże',q:'hetmany'};
const nom=t=>N[t][0],acc=t=>N[t][1],gen=t=>N[t][2],Up=s=>s[0].toUpperCase()+s.slice(1);
const opp=c=>c==='w'?'b':'w',uci=m=>m.from+m.to+(m.promotion||'');
const and=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' i '+a.at(-1);
/** Ta sama pozycja, ale ruch ma druga strona */
export const flip=fen=>{const f=fen.split(' ');f[1]=opp(f[1]);f[3]='-';return f.join(' ')};
const pieces=(g,c)=>g.board().flat().filter(p=>p&&p.color===c);

// Liczenie na jednej planszy: chess.js przy pełnym opisie ruchu buduje FEN dla każdego z nich, co jest kilkanaście razy wolniejsze
const raw=g=>g._moves({legal:true}),name=n=>'abcdefgh'[n&15]+(8-(n>>4)),num=q=>(8-q[1])*16+q.charCodeAt(0)-97;
const tryOut=(g,m,f)=>{g._makeMove(m);const r=f();g._undoMove();return r};
/** Ile zyskuje strona na ruchu, zaczynając bicia na danym polu (0, gdy się nie opłaca) */
function seeOn(g,n){let a=null;for(const m of raw(g))if(m.to===n&&m.captured&&(!a||(V[m.piece]||99)<(V[a.piece]||99)))a=m;
 return a?Math.max(0,V[a.captured]+(a.promotion?V[a.promotion]-1:0)-tryOut(g,a,()=>seeOn(g,n))):0}
const see=(fen,sq)=>seeOn(new Chess(fen),num(sq));
const gainOn=(g,m)=>(m.captured?V[m.captured]:0)+(m.promotion?V[m.promotion]-1:0)-tryOut(g,m,()=>seeOn(g,m.to));
const gain=m=>(m.captured?V[m.captured]:0)+(m.promotion?V[m.promotion]-1:0)-see(m.after,m.to);
const full=(fen,m)=>new Chess(fen).move({from:name(m.from),to:name(m.to),promotion:m.promotion});
/** Zapamiętuje wyniki dla ostatnich pozycji, bo jedno wyjaśnienie pyta o te same kilka razy */
const memo=f=>{const c=new Map();return k=>{if(c.has(k))return c.get(k);const v=f(k);if(c.size>300)c.clear();c.set(k,v);return v}};
/** Opłacalne bicia strony na ruchu, po jednym na pole, od najlepszego */
export const wins=memo(fen=>{const g=new Chess(fen),by={};for(const m of raw(g))if(m.captured){const v=gainOn(g,m);if(v>0&&(!by[m.to]||v>by[m.to].gain))by[m.to]={m,gain:v}}return Object.values(by).map(x=>({m:full(fen,x.m),gain:x.gain})).sort((a,b)=>b.gain-a.gain)});
const mates=memo(fen=>{const g=new Chess(fen);return raw(g).filter(m=>tryOut(g,m,()=>g.isCheckmate())).map(m=>full(fen,m))});
/** Co zrobiłby rywal, gdybyś oddał ruch. null = jesteś w szachu */
export function threats(fen){if(new Chess(fen).isCheck())return null;const f=flip(fen);return{mate:mates(f)[0]||null,wins:wins(f)}}

const DIR={b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]]};DIR.q=[...DIR.b,...DIR.r];
/** Figury rywala na jednej linii za sobą, patrząc z pola sq */
function rays(g,sq){const p=g.get(sq),r=[];for(const [dx,dy] of DIR[p?.type]||[]){let x=sq.charCodeAt(0)-97+dx,y=+sq[1]+dy;const hit=[];while(x>=0&&x<8&&y>0&&y<9&&hit.length<2){const s=String.fromCharCode(97+x)+y,q=g.get(s);if(q){if(q.color===p.color)break;hit.push({...q,square:s})}x+=dx;y+=dy}if(hit.length===2)r.push(hit)}return r}
/** Motyw po ruchu m: widełki, związanie albo szpikulec. Tylko gdy figury nie da się po prostu zbić */
function motif(m){const g=new Chess(m.after),me=m.color,T=m.promotion||m.piece;if(see(m.after,m.to)>0)return null;
 const hit=pieces(g,opp(me)).filter(p=>g.attackers(p.square,me).includes(m.to)&&(p.type==='k'||V[p.type]>V[T]||V[p.type]>=3&&!g.attackers(p.square,opp(me)).length));
 if(hit.length>1&&T!=='k'){hit.sort((a,b)=>(b.type==='k'?99:V[b.type])-(a.type==='k'?99:V[a.type]));return{k:'fork',hit:hit.slice(0,3),text:`${nom(T)} z ${m.to} atakuje naraz ${and(hit.slice(0,3).map(p=>acc(p.type)+' na '+p.square))}`}}
 for(const [a,b] of rays(g,m.to)){
  if(b.type==='k'&&V[a.type]>=3)return{k:'pin',hit:[a],text:`${nom(T)} związuje ${acc(a.type)} na ${a.square}: za ${a.type==='r'?'nią':'nim'} stoi król, więc nie wolno ${a.type==='r'?'jej':'mu'} zejść z linii`};
  if((a.type==='k'||V[a.type]>V[b.type]&&V[a.type]>V[T])&&V[b.type]>=3&&!g.attackers(b.square,opp(me)).some(s=>s!==a.square))return{k:'skewer',hit:[a,b],text:`${nom(T)} atakuje ${acc(a.type)}, a gdy ${a.type==='r'?'ona':'on'} ucieknie, pada ${nom(b.type)} na ${b.square}`}}
 return null}

/** Idzie wariantem do spokojnej pozycji i liczy, kto co stracił. lost = straty strony, która NIE zaczyna */
function walk(fen,pv){const g=new Chess(fen),c=g.turn(),take={w:[],b:[]},pts=[];let d=0,promo=false,quiet=null;
 for(let i=0;i<Math.min(pv.length,9);i++){let m;try{m=g.move(mv(pv[i]))}catch{break}
  const s=m.color===c?1:-1;if(m.captured){take[opp(m.color)].push(m.captured);d+=s*V[m.captured]}if(m.promotion){d+=s*(V[m.promotion]-1);promo=true}
  if(g.isCheckmate()||!g.isCheck()&&!wins(g.fen()).length){quiet={n:i+1,d,lost:promo?[]:[...take[opp(c)]],paid:promo?[]:[...take[c]]};pts.push(quiet)}}
 if(!quiet)return{n:0,d:0,lost:[],paid:[]};return pts.find(p=>p.d===quiet.d)}
/** "wieżę za gońca" – równe bicia się skracają */
function deal(lost,paid){const l=[...lost],p=[];for(const x of paid){const i=l.findIndex(y=>V[y]===V[x]);if(i<0)p.push(x);else l.splice(i,1)}
 const f=a=>{const o=[];for(const t of 'qrbnp'){const n=a.filter(x=>x===t).length;if(n)o.push(n===1?acc(t):`${n} ${MANY[t]}`)}return and(o)};return l.length?f(l)+(p.length?' za '+f(p):''):''}
/** Wariant po polsku, np. "Hh5+ Ke7 Hxe5#" */
export function line(fen,pv,n=5){const o=[];let f=fen;for(const u of pv.slice(0,n)){try{o.push(sanOf(f,u));f=go(f,u)}catch{break}}return o.join(' ')}
const mateIn=cp=>Math.max(1,10000-Math.abs(cp));
const early=fen=>+fen.split(' ')[5]<=12&&pieces(new Chess(fen),'w').length+pieces(new Chess(fen),'b').length>=24;

/** Po co jest ten ruch? Lista prawdziwych powodów, najważniejszy pierwszy */
export function purpose(fen,u,pv=[u],cp=0){const g=new Chess(fen),m=g.move(mv(u)),me=m.color,him=opp(me),out=[],T=m.piece;
 if(g.isCheckmate())return['to mat'];
 if(g.isStalemate()||g.isDraw())return['kończy partię remisem'];
 if(cp>9000){out.push(`prowadzi do mata w ${mateIn(cp)}: ${line(fen,pv,7)}`);return out}
 const th=threats(fen),mine=wins(m.after);let told=false;
 if(m.promotion)out.push(`zamienia pionka w ${acc(m.promotion)}`);
 if(m.captured){const w=gain(m),def=g.attackers(m.to,him).length;if(w>0){told=true;out.push(!def?`zabiera ${acc(m.captured)} bez obrony`:`bije ${acc(m.captured)} i wychodzi na tym na plus`)}else if(w===0)out.push(T===m.captured?`wymienia ${MANY[T]}`:`wymienia ${acc(T)} na ${acc(m.captured)}`)}
 const mo=motif(m);if(mo){out.push(mo.text);if(mo.k==='fork')told=true}
 if(th?.mate&&!mates(m.after).length)out.push(`zatrzymuje mata, którym groził rywal (${pl(th.mate.san)})`);
 if(!g.isCheck()){const mt=mates(flip(m.after))[0];if(mt)out.push(`grozi matem: ${pl(mt.san)}`)}
 if(th)for(const t of th.wins){const at=t.m.to===m.from?m.to:t.m.to,p=t.m.captured;if(V[p]<3&&out.length||t.m.isEnPassant()||m.captured&&!g.get(at)||mine.some(x=>x.m.to===at))continue;if(t.m.to===m.from)out.push(`zabiera ${acc(p)} spod bicia`);else if(g.get(at)?.color===me&&!g.isCheck())out.push(`chroni ${acc(p)} na ${at} przed biciem`);break}
 const w=walk(fen,pv);if(!told&&w.d>=1&&w.n>1){const x=deal(w.lost,w.paid);if(x)out.push(`po kilku ruchach zdobywa ${x}: ${line(fen,pv,w.n)}`)}
 if(!mo&&!g.isCheck()){const old=wins(fen).map(x=>x.m.to),nw=th&&wins(flip(m.after)).find(x=>!old.includes(x.m.to)&&V[x.m.captured]>=3);if(nw&&!mine.some(x=>x.m.to===m.to))out.push(`atakuje ${acc(nw.m.captured)} na ${nw.m.to}`)}
 if(!th&&!out.length)out.push('wychodzi spod szacha');
 if(m.isKingsideCastle()||m.isQueensideCastle())out.push('chowa króla i włącza wieżę do gry');
 const e=early(fen),home=me==='w'?'1':'8';
 if(e&&'nb'.includes(T)&&m.from[1]===home&&m.to[1]!==home)out.push(`rozwija ${acc(T)}`+(T==='n'&&'cf'.includes(m.to[0])||'cdef'.includes(m.to[0])?', bliżej środka':''));
 if(e&&T==='p'&&/^[de][45]$/.test(m.to)&&!m.captured)out.push('zajmuje środek i otwiera drogę figurom');
 if(T==='r'&&!pieces(g,me).concat(pieces(g,him)).some(p=>p.type==='p'&&p.square[0]===m.to[0])&&m.from[0]!==m.to[0])out.push(`ustawia wieżę na otwartej linii ${m.to[0]}`);
 if(T==='p'&&!m.captured&&!m.promotion){const f=m.to.charCodeAt(0),s=me==='w'?1:-1;if(!pieces(g,him).some(p=>p.type==='p'&&Math.abs(p.square.charCodeAt(0)-f)<2&&(+p.square[1]-+m.to[1])*s>0))out.push('pcha wolnego pionka, którego żaden pionek już nie zatrzyma')}
 if(T==='k'&&!e&&!pieces(g,him).some(p=>p.type==='q')&&!m.san.startsWith('O')&&!out.length){const c=q=>Math.abs(q.charCodeAt(0)-100.5)+Math.abs(+q[1]-4.5);if(c(m.to)<c(m.from))out.push('prowadzi króla bliżej środka, bo w końcówce to silna figura')}
 if(g.isCheck()&&!out.length)out.push('daje szacha i zmusza rywala do odpowiedzi');
 return out}

export const rules={hang:'Zanim puścisz figurę, sprawdź, kto bije na to pole i kto go broni.',guard:'Zanim ruszysz figurą, sprawdź, czego teraz pilnuje.',open:'Zanim ruszysz, zobacz, jaką linię odsłaniasz za tą figurą.',left:'Po każdym ruchu rywala zadaj pytanie: co on teraz bije?',fork:'Szukaj pól, z których skoczek, pionek albo hetman rywala uderzy w dwie rzeczy naraz.',pin:'Nie stawiaj cennych figur na jednej linii, gdy rywal ma tam gońca, wieżę lub hetmana.',mate:'Najpierw bezpieczeństwo króla: przed ruchem przejrzyj wszystkie szachy rywala.',miss:'W każdej pozycji zacznij od szachów, bić i gróźb. W tej kolejności.',deep:'Gdy figury stoją blisko siebie, policz ruch dalej: ja, on, ja.',stale:'Gdy wygrywasz, przed ruchem sprawdź, czy rywalowi zostaje jakikolwiek ruch.',plan:'Gdy nic nie wisi, popraw najgorzej ustawioną figurę.',king:'Do końca debiutu trzymaj króla bezpiecznie i nie ruszaj nim bez potrzeby.',queen:'W debiucie najpierw skoczki, gońce i roszada, hetman później.'};
/** Nazwy błędów do podsumowania partii i ćwiczenie, które na nie pomaga */
export const kinds={hang:['stawiasz figury pod bicie','wymiana'],guard:['zabierasz obrońcę','co-wisi'],open:['odsłaniasz linie rywalowi','ukarz'],left:['nie zauważasz, co rywal atakuje','grozba'],fork:['wchodzisz w widełki','ukarz'],pin:['ustawiasz figury na jednej linii','ukarz'],mate:['zostawiasz króla bez opieki','grozba'],miss:['przepuszczasz okazje','co-wisi'],deep:['liczysz o ruch za krótko','pulapka'],stale:['dajesz pata','decyzja'],plan:['grasz bez planu','trzy'],king:['ruszasz królem za wcześnie','ruch'],queen:['wyprowadzasz hetmana za wcześnie','ruch']};

/** Skąd wzięła się strata po ruchu m, gdy rywal odpowiada r */
function cause(fen,m,r,w){const me=m.color,b=new Chess(fen),a=new Chess(m.after);
 const mo=motif(r);
 if(r.captured&&(V[r.captured]>=3||!mo||r.to===m.to)){const sq=r.to,t=r.captured,by=`${nom(r.piece)} z ${r.from}`;
  if(sq===m.to&&m.captured&&V[m.captured]>=V[t])return['deep',`Samo bicie na ${sq} jeszcze nie jest stratą, ale gra się na tym nie kończy: ${line(m.after,w.pv,w.n)}. Dopiero po tej serii brakuje Ci materiału.`];
  if(sq===m.to){const d=a.attackers(sq,me).length;return['hang',`${m.captured?`Bijesz ${acc(m.captured)}, ale na ${sq} odbija ${by}`:`Stawiasz ${acc(t)} na ${sq}, a tam bije ${N[t][3]} ${by}`}. ${d?'Możesz odbić, ale oddajesz więcej, niż dostajesz.':'Nie masz tam żadnego obrońcy.'}`]}
  if(b.attackers(sq,me).includes(m.from)&&!a.attackers(sq,me).includes(m.to))return['guard',`${Up(nom(m.piece))} z ${m.from} pilnował${N[m.piece][4]} ${gen(t)} na ${sq}. Po tym ruchu bije tam ${by}.`];
  if(!b.attackers(sq,r.color).includes(r.from)&&a.attackers(sq,r.color).includes(r.from))return['open',`Ruszając z ${m.from}, odsłaniasz linię. Teraz ${by} bije ${acc(t)} na ${sq}.`];
  const th=b.isCheck()?[]:wins(flip(fen));if(th.some(x=>x.m.to===sq))return['left',`${Up(nom(t))} na ${sq} już wcześniej był${N[t][4]} pod biciem (atakuje ${by}), a ten ruch nic z tym nie robi.`];
  return['deep',`Zaczyna się od bicia na ${sq} (${by}), ale liczy się cała seria: ${line(m.after,w.pv,w.n)}. Na końcu brakuje Ci figury albo pionka.`]}
 if(mo)return[mo.k==='fork'?'fork':'pin',`Po ${pl(r.san)} ${mo.text}. Wszystkiego naraz nie obronisz.`.replace(/(linii|na [a-h]\d)\. Wszystkiego naraz nie obronisz\.$/,(x,y)=>mo.k==='fork'?x:y+'.')];
 return['deep',`Po ${pl(r.san)} ${new Chess(r.after).isCheck()?'musisz bronić się przed szachem, a':''} strata przychodzi chwilę później: ${line(m.after,[uci(r),...w.pv.slice(1)],w.n)}.`.replace('  ',' ')]}

/**
 * Ocena i wyjaśnienie ruchu.
 * before = wynik silnika przed ruchem, after = po ruchu (z perspektywy rywala; pomiń, gdy partia się skończyła)
 */
export function explain({fen,move,before,after}){const g=new Chess(fen),m=g.move(mv(move)),same=before.best===move;
 const end=g.isCheckmate()?-10000:g.isGameOver()?0:null,a=end===null?after:{cp:end,pv:[],best:null};
 const loss=same||end===-10000?0:Math.max(0,winPct(before.cp)-(100-winPct(a.cp)));
 const lost9=before.cp<9000&&a.cp>9000&&before.cp>-9000,big=loss>=20||lost9&&loss>=5,level=big?3:loss>=10?2:loss>=4?1:0;
 const best={u:before.best,san:sanOf(fen,before.best),why:purpose(fen,before.best,before.pv,before.cp),pv:before.pv};
 const r={fen,m,san:pl(m.san),same,loss,level,best,kind:null,what:'',why:'',rule:'',reply:a.pv,refute:a.best,title:['Dobry ruch','Można lepiej','Błąd','Duży błąd'][level]};
 r.good=purpose(fen,move,same?before.pv:[move,...a.pv],same?before.cp:-a.cp);
 if(level<2)return r;
 if(g.isStalemate()){r.kind='stale';r.what='To pat, czyli remis.';r.why='Rywal nie jest szachowany, ale nie ma żadnego ruchu. Wygrana przepada.'}
 else if(a.cp>9000){const n=mateIn(a.cp);r.kind='mate';r.what=`Dostajesz mata w ${n}: ${line(m.after,a.pv,7)}.`;const f=new Chess(m.after).move(mv(a.best));r.why=n===1?`${Up(nom(f.piece))} z ${f.from} wchodzi na ${f.to} i Twój król nie ma dokąd uciec.`:`Po ${pl(f.san)} król nie ma już spokoju, każda odpowiedź przegrywa.`}
 else{const w=a.pv.length?{...walk(m.after,a.pv),pv:a.pv}:{d:0,n:0,lost:[],paid:[]},got=m.captured?[m.captured]:[],net=w.d-(m.captured?V[m.captured]:0)-(m.promotion?V[m.promotion]-1:0);
  if(net>=1&&w.n){const f=new Chess(m.after).move(mv(a.pv[0])),x=deal(w.lost,[...w.paid,...got]);[r.kind,r.why]=cause(fen,m,f,w);r.what=`Rywal zagra ${pl(f.san)}${x?` i tracisz ${x}`:' i zyskuje materiał'}.`}
  else{const bw=walk(fen,before.pv);if(before.cp>9000||bw.d+net>=1&&bw.d>=1){r.kind='miss';r.what=before.cp>9000?'Przepuszczasz mata.':'Przepuszczasz okazję.';const x=deal(bw.lost,bw.paid);r.why=before.cp>9000?`${best.san} ${best.why[0]}.`:`Po ${best.san} ${x?`zdobywasz ${x}`:'zyskujesz materiał'}: ${line(fen,before.pv,bw.n)}.`}
   else{const e=early(fen);
    if(e&&m.piece==='k'&&!m.san.startsWith('O')&&/[KQkq]/.test(fen.split(' ')[2])){r.kind='king';r.what='Tracisz prawo do roszady.';r.why='Król zostaje na środku, gdzie najłatwiej go zaatakować.'}
    else if(e&&m.piece==='q'&&+fen.split(' ')[5]<=8){r.kind='queen';r.what='Hetman wychodzi za wcześnie.';r.why='Rywal będzie rozwijał figury, atakując go, a Ty będziesz tracić ruchy na ucieczki.'}
    else if(a.pv.length&&new Chess(m.after).move(mv(a.pv[0])).captured){r.kind='deep';r.what=`Rywal zagra ${sanOf(m.after,a.pv[0])} i na wymianach wychodzisz gorzej, niż mogłeś.`;r.why=`Policz całą serię: ${line(m.after,a.pv,6)}.`}
    else{r.kind='plan';r.what=a.cp>200?'Nie widać tu jednej prostej straty, ale rywal przejmuje wyraźną przewagę.':'Nie widać tu jednej prostej straty, ale oddajesz to, co miałeś lepszego.';r.why=a.pv.length?`Najmocniejsza odpowiedź to ${sanOf(m.after,a.pv[0])}: ${purpose(m.after,a.pv[0],a.pv,a.cp)[0]||'rywal przejmuje inicjatywę'}.`:''}}}}
 r.rule=rules[r.kind];return r}

const because=w=>w.length?`, bo ${w.slice(0,2).join(' oraz ')}`:'';
const more=r=>r.kind==='miss'?'':because(r.best.why)||(r.best.pv.length>1?`. Dalej mogłoby być: ${line(r.fen,r.best.pv,4)}`:'');
/** Pełne wyjaśnienie jako HTML */
export function html(r){if(r.level<2)return `<strong class="move ${r.level?'':'good'}">${r.title}: ${r.san}</strong>${r.good.length?`<p>Ten ruch ${r.good.slice(0,2).join(' oraz ')}.</p>`:''}${r.same?'<p class="muted">Silnik zagrałby tak samo.</p>':r.level?`<p><b>Lepiej:</b> ${r.best.san}${more(r)}.</p>`:''}`;
 return `<strong class="move bad">${r.title}: ${r.san}</strong><p><b>Co się stanie:</b> ${r.what}</p>${r.why?`<p><b>Dlaczego:</b> ${r.why}</p>`:''}<p><b>Lepiej:</b> ${r.best.san}${more(r)}.</p><p class="rule"><b>Zapamiętaj:</b> ${r.rule}</p>`}

/** Jedno zdanie o dobrym ruchu, do pokazania obok następnego */
export const brief=r=>r.level?`<b>${r.san}</b>: można lepiej. Dokładniejsze było ${r.best.san}${because(r.best.why.slice(0,1))}.`:`<b class="good">${r.san}: dobrze.</b>${r.good.length?` Ten ruch ${r.good.slice(0,2).join(' oraz ')}.`:''}`;
/** Dlaczego rozwiązanie zadania działa. pv zaczyna się od Twojego ruchu */
export function solution(fen,pv){const g=new Chess(fen);for(const u of pv)g.move(mv(u));const mate=g.isCheckmate(),w=mate?null:walk(fen,pv),x=w&&w.d>0?deal(w.lost,w.paid):'',y=purpose(fen,pv[0],pv.slice(0,1))[0];
 return `<p><b>Dlaczego to działa:</b> ${sanOf(fen,pv[0])}${y&&!(mate&&pv.length===1)?' '+y:''}${mate?(pv.length===1?' to mat: król nie ma ucieczki, nikt nie zasłoni i nie zbije atakującego':', a każda odpowiedź kończy się matem'):''}.${x?` W sumie zyskujesz ${x}.`:''}</p>${pv.length>1?`<p class="muted">Całość: ${line(fen,pv,9)}</p>`:''}`}
/** Na co uważać, zanim ruszysz. fen: Ty na ruchu */
export function watch(fen){const g=new Chess(fen);if(g.isCheck()){const n=g.moves().length;return `<p><b>Szach.</b> Możesz uciec królem, zasłonić się albo zbić atakującą figurę. ${n===1?'Masz tylko jeden legalny ruch.':`Legalnych ruchów: ${n}.`}</p>`}
 const t=threats(fen),o=wins(fen),L=[];
 if(t.mate)L.push(`<p class="bad"><b>Uwaga, grozi Ci mat:</b> ${pl(t.mate.san)}.</p>`);
 const w=t.wins.filter(x=>V[x.m.captured]>=3||!t.wins.some(y=>V[y.m.captured]>=3))[0];
 if(w){const p=w.m.captured,d=new Chess(fen).attackers(w.m.to,g.turn()).length;L.push(`<p><b>Rywal atakuje</b> ${acc(p)} na ${w.m.to} (bije ${nom(w.m.piece)} z ${w.m.from}). ${d?'Obrona jest za słaba.':`Nikt ${p==='r'?'jej':'go'} nie broni.`}</p>`)}
 if(mates(fen).length)L.push('<p><b>Masz tu mata w jednym ruchu.</b> Sprawdź wszystkie szachy.</p>');
 else if(o[0]?.gain>=2)L.push('<p><b>Sprawdź bicia.</b> Coś może tu stać za darmo.</p>');
 return L.join('')||(early(fen)?'<p>Nic Ci nie wisi. Rozwijaj skoczki i gońce, walcz o środek i szykuj roszadę.</p>':'<p>Nic Ci teraz nie wisi. Popraw najgorzej ustawioną figurę albo króla.</p>')}

/** Podpowiedź bez zdradzania ruchu: która figura i w jakim celu */
export function nudge(fen,r){const m=new Chess(fen).move(mv(r.best)),why=purpose(fen,r.best,r.pv,r.cp)[0]||'';
 const k=new Chess(fen).isCheck()?'Jesteś w szachu. Uciekaj, zasłoń się albo zbij atakującego.':/^wymienia/.test(why)?'Pora na wymianę.':/mat/.test(why)&&!/zatrzymuje/.test(why)?'Szukaj mata, zacznij od szachów.':/naraz|związuje|, a gdy/.test(why)?'Jeden ruch uderza w dwie rzeczy albo przygważdża figurę.':/^zabiera .* bez obrony|na plus/.test(why)?'Coś rywala można zbić z zyskiem.':/spod bicia|chroni|zatrzymuje/.test(why)?'Najpierw zajmij się tym, co atakuje rywal.':/zdobywa/.test(why)?'Policz dwa, trzy ruchy do przodu, jest tu coś do zdobycia.':'Nie ma tu nic do zbicia. Popraw ustawienie.';
 return{mark:m.from,text:`${k} Ruszyć powinien ${nom(m.piece)==='wieża'?'się wieża':nom(m.piece)} z ${m.from}.`.replace('powinien się wieża','powinna wieża')}}

/** Gotowe pytanie do dowolnego czatu AI, z faktami z silnika, żeby nie zgadywał wariantów */
export function question(fen,r){const c=fen.split(' ')[1]==='w'?'białymi':'czarnymi';
 return `Jestem początkującym szachistą, gram ${c}. Wytłumacz mi po polsku, prosto i konkretnie, jeden ruch.\n\nPozycja (FEN): ${fen}\nZagrałem: ${r.m.san}\n${r.reply.length?`Najlepsza odpowiedź rywala według Stockfisha: ${eng(r.m.after,r.reply)}\n`:''}Lepszy ruch według Stockfisha: ${new Chess(fen).move(mv(r.best.u)).san}\n${r.level>1?`Co ustalił trener: ${r.what} ${r.why}\n`:''}\nOprzyj się na tych wariantach i nie licz własnych, bo łatwo o pomyłkę. Napisz:\n1. Co było nie tak z moim pomysłem.\n2. Po co jest ten lepszy ruch.\n3. Po czym poznam taką sytuację w następnej partii.`}
const eng=(fen,pv)=>{const g=new Chess(fen),o=[];for(const u of pv.slice(0,6)){try{o.push(g.move(mv(u)).san)}catch{break}}return o.join(' ')};
