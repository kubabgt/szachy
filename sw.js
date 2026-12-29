// Po każdej zmianie plików strony podbij VERSION, inaczej telefon będzie trzymał starą wersję.
const VERSION='6',CORE='szachy-core-'+VERSION,ENGINE='szachy-stockfish-19';
const files=['./','css/style.css','js/app.js','js/ui.js','js/settings.js','js/review.js','js/analysis.js','js/drills.js','js/coach.js','js/progress.js','js/board.js','js/engine.js','js/train.js','js/game.js','js/data/openings.js','js/data/lessons.js','js/data/puzzles.js','js/data/openings2.js','js/data/lessons2.js','js/data/lessons3.js','js/data/lessons4.js','js/data/drills2.js','js/data/themes.js','js/data/games.js','js/data/drills.js','js/data/glossary.js','vendor/chess.js','img/pieces.svg','img/icon.svg','img/icon-192.png','img/icon-512.png','fonts/bricolage-latin.woff2','fonts/bricolage-latin-ext.woff2','manifest.webmanifest'];
const engine=['vendor/stockfish/stockfish-19-lite-single.js','vendor/stockfish/stockfish-19-lite-single.wasm'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 await (await caches.open(CORE)).addAll(files.map(f=>new Request(f,{cache:'reload'})));
 const c=await caches.open(ENGINE);for(const f of engine)if(!await c.match(f))await c.add(f);
 await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('szachy-')&&k!==CORE&&k!==ENGINE)await caches.delete(k);await clients.claim()})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith((async()=>{const o={ignoreSearch:true};return await (await caches.open(CORE)).match(e.request,o)||await (await caches.open(ENGINE)).match(e.request,o)||fetch(e.request)})())});
