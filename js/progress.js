// Postęp: ukończone lekcje i rodzaje błędów. Zostaje w tej przeglądarce, nic nie jest nigdzie wysyłane.
const KEY='szachy-postep',MAX=100;
// Czytamy przed każdym zapisem, żeby dwie otwarte karty nie nadpisywały się nawzajem
const load=()=>{let d;try{d=JSON.parse(localStorage.getItem(KEY))}catch{}const ok=d&&typeof d==='object';
 return{lessons:ok&&Array.isArray(d.lessons)?d.lessons:[],errors:ok&&Array.isArray(d.errors)?d.errors:[],games:ok&&Array.isArray(d.games)?d.games:[]}};
const save=d=>{try{localStorage.setItem(KEY,JSON.stringify(d));return true}catch{return false}};
export const lessonsDone=()=>new Set(load().lessons);
export function finishLesson(id){const d=load();if(!d.lessons.includes(id))d.lessons.push(id);return save(d)}
/** Zapamiętuje rodzaje błędów. Liczy się ostatnie sto, więc stare z czasem wypadają */
export function addErrors(kinds){const d=load();d.errors=[...d.errors,...kinds.filter(Boolean)].slice(-MAX);save(d)}
/** Błędy z analizy partii. Ta sama partia liczy się tylko raz */
export function addGame(key,kinds){const d=load();if(d.games.includes(key))return;d.games=[...d.games,key].slice(-60);d.errors=[...d.errors,...kinds.filter(Boolean)].slice(-MAX);save(d)}
/** [[rodzaj, ile razy], …] od najczęstszego */
export const topErrors=()=>{const c={};for(const k of load().errors)c[k]=(c[k]||0)+1;return Object.entries(c).sort((a,b)=>b[1]-a[1])};
export const clear=()=>{try{localStorage.removeItem(KEY)}catch{}};
export const works=()=>{try{localStorage.setItem(KEY+'-test','1');localStorage.removeItem(KEY+'-test');return true}catch{return false}};
