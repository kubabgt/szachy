// Stockfish w Web Workerze. Zapytania idą po kolei, jedno naraz.
let w,ready,chain=Promise.resolve(),epoch=0,sink=null;
function boot(){return ready??=new Promise((ok,no)=>{
 w=new Worker('vendor/stockfish/stockfish-19-lite-single.js');
 const fail=()=>{no(new Error('silnik'));sink?.fail();w.terminate();ready=null;chain=Promise.resolve()};
 w.onerror=fail;const t=setTimeout(fail,45000);
 w.onmessage=e=>{const l=String(e.data);if(l==='uciok')w.postMessage('isready');else if(l==='readyok'){clearTimeout(t);ok()}else sink?.line(l)};
 w.postMessage('uci')})}
/** Zwraca {best,cp,pv} – pv to przewidywany dalszy ciąg (UCI): ocena w setnych pionka z punktu widzenia strony na ruchu */
export function think(fen,{depth,movetime,skill=20}={}){
 const my=epoch;
 const p=chain.catch(()=>{}).then(async()=>{if(my!==epoch)throw new Error('anulowano');await boot();if(my!==epoch)throw new Error('anulowano');
  return new Promise((ok,no)=>{let cp=0,pv=[];sink={fail:()=>no(new Error('silnik')),line:l=>{const m=l.match(/ score (cp|mate) (-?\d+)/);if(m)cp=m[1]==='cp'?+m[2]:(m[2]>0?1:-1)*(10000-Math.abs(m[2]));
    const v=l.match(/ pv (.+)$/);if(v)pv=v[1].trim().split(/\s+/);
    if(l.startsWith('bestmove')){sink=null;const b=l.split(' ')[1];my===epoch?ok({best:b,cp,pv:pv[0]===b?pv:[b]}):no(new Error('anulowano'))}}};
   w.postMessage('setoption name Skill Level value '+skill);w.postMessage('position fen '+fen);w.postMessage('go '+(movetime?'movetime '+movetime:'depth '+depth))})});
 chain=p;return p}
/** Porzuca wszystko, co czeka lub się liczy */
export function cancel(){epoch++;if(sink)w?.postMessage('stop')}
export const winPct=cp=>100/(1+Math.exp(-.00368*Math.max(-1500,Math.min(1500,cp))));
