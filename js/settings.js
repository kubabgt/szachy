// Tylko wygląd i dźwięk. Postępu celowo nie zapisujemy.
const KEY='szachy-ustawienia';let s={board:'drewno',sound:false,anim:true};
try{s={...s,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const less=matchMedia('(prefers-reduced-motion:reduce)');
/** true = bez animacji (wybór w ustawieniach albo w systemie) */
export const calm=()=>!s.anim||less.matches;
const apply=()=>{document.documentElement.dataset.board=s.board;document.documentElement.classList.toggle('calm',calm())};apply();less.addEventListener('change',apply);
export const get=()=>s;
export function set(p){s={...s,...p};apply();try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}}
let ac;
export function click(capture){if(!s.sound)return;try{ac??=new AudioContext();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.setValueAtTime(capture?170:280,t);o.frequency.exponentialRampToValueAtTime(80,t+.07);g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.1)}catch{}}
