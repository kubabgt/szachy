import {lessons as l1,endgames as e1} from './lessons.js';
import {M} from './openings2.js';
const P=(id,name,desc,...steps)=>({id,name,desc,steps});
// krok: [fen, tytuł, tekst, ruch|null, po ruchu, {marks,arrows}]
const s=(fen,title,text,move,done,x={})=>({fen,title,text,move,done,...x});
const K='4k3/8/8/8/8/8/8/4K3';
const start=P('ruchy-figur','Jak ruszają się figury','Zupełne podstawy. Pomiń, jeśli to już wiesz.',
 s('4k3/8/8/8/8/3p4/8/3RK3 w - - 0 1','Wieża','Chodzi prosto: w pionie i w poziomie, ile chce pól. Zbij pionka.','d1d3','Bicie to po prostu wejście na pole przeciwnika.'),
 s('4k3/8/6p1/8/8/3B4/8/4K3 w - - 0 1','Goniec','Chodzi po skosie, dowolnie daleko. Zawsze zostaje na swoim kolorze pól. Zbij pionka.','d3g6','Dlatego warto mieć oba gońce: razem pilnują wszystkich pól.'),
 s('4k3/8/8/7p/8/8/8/3QK3 w - - 0 1','Hetman','Wieża i goniec w jednym. Zbij pionka po skosie.','d1h5','Najsilniejsza figura. Ten ruch dał też szacha.'),
 s('4k3/8/8/3p4/8/4N3/8/4K3 w - - 0 1','Skoczek','Dwa pola prosto i jedno w bok, w kształcie litery L. Jako jedyny przeskakuje figury. Zbij pionka.','e3d5','Skoczek zawsze ląduje na polu innego koloru niż to, z którego ruszył.'),
 s('4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1','Pionek','Idzie o jedno pole do przodu, z pozycji startowej może o dwa. Bije po skosie. Zbij pionka.','e4d5','Pionek nigdy się nie cofa, więc każdy jego ruch przemyśl.'),
 s('4k3/8/8/8/8/8/3q4/4K3 w - - 0 1','Król','Chodzi o jedno pole w każdą stronę, ale nie może wejść pod atak. Zbij hetmana, nikt go nie broni.','e1d2','Król to też figura do walki, zwłaszcza w końcówce.'),
 s('3k4/3Q4/3K4/8/8/8/8/8 b - - 0 1','Mat','Czarny król jest atakowany i nie ma ucieczki. Hetmana nie zbije, bo broni go biały król. To mat, koniec partii.'),
 s('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1','Pat','Tu król nie jest szachowany, ale nie ma żadnego ruchu. To remis! Gdy wygrywasz, zostaw rywalowi jakiś ruch.'));
const more=[
P('zapis','Jak czytać zapis partii','Żebyś rozumiał, co znaczy Sf3 albo Hxf7#.',
 s('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1','Nazwa pola','Kolumna to litera od a do h, rząd to cyfra od 1 do 8. Ruch pionka zapisuje się samym polem. Zagraj „e4”.','e2e4','Dokładnie.',{marks:['e4']}),
 s('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2','Litera figury','K król, H hetman, W wieża, G goniec, S skoczek. Po angielsku: K, Q, R, B, N. Zagraj „Sf3”.','g1f3','Skoczek na f3.'),
 s('rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2','Bicie','Bicie oznacza x. Przy pionku podajesz jego kolumnę. Zagraj „exd5”.','e4d5','Pionek z kolumny e bije na d5.'),
 s('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4','Szach i mat','Plus to szach, krzyżyk to mat. O-O to krótka roszada, O-O-O długa. Zagraj „Hxf7#”.','h5f7','Mat szewski. Teraz czytasz zapis partii.')),
P('lista-kontrolna','Lista kontrolna przed ruchem','Cztery pytania, które wycinają większość wpadek.',
 s('r1bqk2r/pppp1ppp/2n2n2/2b1p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 5 4','1. Co grozi?','Skoczek i goniec atakują f7. Gdybyś tego nie zauważył, stracisz wieżę lub hetmana. Zagraj pionkiem na d5 i zasłoń gońca.','d7d5','Tu groźba była poważna. Pytaj o nią po każdym ruchu rywala.',{arrows:['g5f7','c4f7']}),
 s('4k3/pp3ppp/8/3n4/8/2N5/PP3PPP/4K3 w - - 0 1','2. Szachy, bicia, groźby','Najpierw sprawdzasz ruchy, na które trzeba odpowiedzieć. Skoczek d5 nie ma obrony. Zabierz go.','c3d5','Tak wygląda większość wygranych na początku.'),
 s('4k3/pp3ppp/8/8/8/1P6/P4PPP/R3K3 w Q - 0 1','3. Czy mój ruch jest bezpieczny?','Zanim puścisz figurę, spójrz na pole, na które wchodzi: kto je atakuje i kto broni? Zrób długą roszadę.','e1c1','Król bezpieczny, wieża na linii d.'),
 s('6k1/5ppp/8/8/8/5N2/5PPP/6K1 w - - 0 1','4. Co poprawić?','Gdy nic się nie dzieje, znajdź swoją najgorszą figurę i daj jej lepsze pole. Popraw skoczka: postaw go na środku, na e5.','f3e5','Nie potrzebujesz genialnego planu. Wystarczy z każdym ruchem coś poprawić.')),
P('wieze','Wieże i otwarte linie','Gdzie postawić wieże po roszadzie.',
 s('4r1k1/pp3ppp/8/8/8/8/PPR2PPP/6K1 w - - 0 1','Uwaga na ostatnią linię','Otwarta linia to taka bez pionków. Czarna wieża już ją zajęła i grozi matem na e1. Zrób królowi okienko pionkiem h na h3.','h2h3','Teraz możesz spokojnie walczyć o linię.',{arrows:['e8e1']}),
 s('5rk1/pp3ppp/8/8/8/8/PP3PPP/3R2K1 w - - 0 1','Siódma linia','Wieża na siódmej linii atakuje pionki od tyłu i zamyka króla. Wejdź tam.','d1d7','Atakujesz b7, a czarne mają same nieprzyjemne ruchy.'),
 s('6k1/5ppp/8/P7/8/8/r4PPP/1R4K1 w - - 0 1','Wieża za wolnym pionkiem','Swojego wolnego pionka wspieraj od tyłu, a cudzego blokuj z przodu. Tu czarna wieża stoi za Twoim pionkiem, ale jest coś lepszego. Znajdź mata.','b1b8','Zawsze najpierw szachy.')),
P('lekkie-figury','Skoczki i gońce','Które pola są dobre i kiedy się wymieniać.',
 s('r2q1rk1/pp3ppp/3p4/2p5/2P1P3/2N5/PP3PPP/R2Q1RK1 w - - 0 1','Placówka dla skoczka','Placówka to pole, z którego żaden pionek nie przegoni figury. Tu jest nią d5. Zajmij ją.','c3d5','Skoczek na d5 w takim miejscu bywa wart prawie tyle co wieża.',{marks:['d5']}),
 s('4k3/p2b2pp/1p2p3/2ppPp2/3P1P2/2P3P1/PP2B2P/4K3 w - - 0 1','Zły goniec','Czarny goniec z d7 jest zły, bo pionki d5, e6 i f5 stoją na polach jego koloru i zasłaniają mu drogę. Stawiaj pionki na innym kolorze niż Twój goniec albo wymień go.'),
 s('4k3/ppp2ppp/8/8/8/8/PPP2PPP/2B1KB2 w - - 0 1','Para gońców','Dwa gońce kontrolują pola obu kolorów. W otwartej pozycji są zwykle silniejsze niż goniec i skoczek. W zamkniętej lepszy bywa skoczek.',null,'',{arrows:['c1h6','f1a6']})),
P('pionki','Struktura pionków','Skąd wiadomo, co atakować.',
 s('4k3/pp3ppp/8/3p4/8/8/PP3PPP/4K3 w - - 0 1','Izolowany pionek','Pionek d5 nie ma sąsiadów, więc muszą go bronić figury. Zablokuj go i atakuj.',null,'',{marks:['d5']}),
 s('4k3/ppp2ppp/2p5/8/8/8/PPP2PPP/4K3 w - - 0 1','Zdwojone pionki','Dwa pionki na jednej linii nie bronią się nawzajem i wolniej tworzą wolnego pionka. W zamian dają otwartą linię.',null,'',{marks:['c6','c7']}),
 s('6k1/5ppp/8/P7/8/8/5PPP/6K1 w - - 0 1','Wolny pionek','Nie zatrzyma go już żaden pionek. Rywal musi pilnować go figurami. Pchnij go.','a5a6','Czarny król jest za daleko i już nie zdąży.'),
 s('7k/ppp5/8/PPP5/8/8/8/7K w - - 0 1','Przełom','Trzy na trzy, a jednak jeden z pionków przejdzie. Poświęć środkowego.','b5b6','Całą kombinację poćwiczysz w końcówce „Przełom pionkowy”.')),
P('atak-na-krola','Atak na króla po roszadzie','Klasyczne poświęcenie na h7.',
 s('rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1','Kiedy to działa?','Masz gońca na d3, skoczka na f3, hetmana na d1 i pionka na e5, który nie wpuszcza czarnego skoczka na f6. To sygnał. Bij na h7.','d3h7','Poświęcasz gońca, żeby wyciągnąć króla.',{arrows:['d3h7','f3g5','d1h5']}),
 s('rnbq1r2/pppn1ppk/4p3/3pP3/1b1P4/2N2N2/PPP2PPP/R1BQK2R w KQ - 0 2','Skoczek wchodzi','Teraz skoczek z szachem.','f3g5','Król ma tylko złe pola.'),
 s('rnbq1rk1/pppn1pp1/4p3/3pP1N1/1b1P4/2N5/PPP2PPP/R1BQK2R w KQ - 2 3','I hetman','Król cofnął się na g8. Wprowadź hetmana z groźbą mata na h7.','d1h5','Mata da się uniknąć tylko za ogromną cenę. Zapamiętaj kolejność: goniec, skoczek, hetman.')),
P('wymiany','Kiedy się wymieniać','Prosta zasada, która wygrywa partie.',
 s('q5k1/5pp1/7p/8/8/5N2/Q4PP1/6K1 w - - 0 1','Masz więcej? Wymieniaj','Jesteś o skoczka do przodu. Im mniej figur, tym bardziej ta przewaga waży. Wymień hetmany.','a2a8','Wymieniaj figury, a nie pionki, bo pionki są potrzebne, żeby zrobić hetmana.'),
 s('6k1/5ppp/8/8/8/5N2/5PPP/6K1 b - - 0 1','Masz mniej? Komplikuj','Gdy przegrywasz, unikaj wymian figur, wymieniaj za to pionki i stawiaj groźby. Rywal też się myli.'),
 s('r4rk1/ppp2ppp/8/8/1b6/2N5/PPP2PPP/R4RK1 b - - 0 1','Równa wymiana też ma sens','Możesz wziąć skoczka i zepsuć białym pionki. Zrób to.','b4c3','Po biciu b2xc3 białe mają zdwojone pionki na linii c.'))];
export const lessons=[start,...l1,...more];
const E=(id,name,side,goal,desc,fen,practice,moves)=>({id,name,side,goal,desc,fen,practice:practice||[fen],moves:moves&&M(moves)});
export const endgames=[...e1,
E('opozycja','Opozycja i pionek','w','win','Najważniejszy pojedynek królów.','8/8/4k3/8/8/4K3/4P3/8 w - - 0 1',null,
 'Ke4 Stajesz naprzeciwko. To jest opozycja: kto musi ruszyć, ten ustępuje.|Kd6|Kf5 Rywal poszedł w lewo, Ty obchodzisz z prawej.|Ke7|Ke5 Znowu opozycja.|Kd7|Kf6 I znowu obejście.|Ke8|Ke6 Opozycja.|Kd8|e4 Król zajął dobre pole, więc teraz pionek.|Ke8|e5 Ruch na przeczekanie.|Kd8|Kf7 Pilnujesz pola promocji.|Kd7|e6+ Pionek już przejdzie.|Kd6|e7 Zaraz hetman.'),
E('kwadrat','Zasada kwadratu','w','win','Czy król dogoni pionka?','8/8/8/8/P6k/8/8/K7 w - - 0 1',['8/8/8/8/P6k/8/8/K7 w - - 0 1','8/7k/8/8/1P6/8/8/K7 w - - 0 1'],
 'a5 Narysuj w głowie kwadrat od pionka do pola promocji. Król poza nim nie zdąży.|Kg5|a6 Nawet nie pomagasz królem.|Kf6|a7 Jeszcze jedno.|Ke7|a8=Q Hetman. Tę zasadę liczysz w sekundę, bez wariantów.'),
E('przelom','Przełom pionkowy','w','win','Trzy pionki na trzy i jeden przechodzi.','7k/ppp5/8/PPP5/8/8/8/7K w - - 0 1',null,
 'b6 Poświęcasz środkowego.|axb6|c6 Poświęcasz drugiego! Gdyby czarne wzięły pionkiem c, zagrałbyś a6.|bxc6|a6 Droga wolna.|Kg7|a7 Nikt go nie złapie.|Kf6|a8=Q Kosztował Cię dwa pionki, dał hetmana.'),
E('pionek-brzegowy','Obrona: pionek na brzegu','b','draw','Brzegowy pionek prawie zawsze daje remis.','k7/8/K7/P7/8/8/8/8 w - - 0 1',['k7/8/K7/P7/8/8/8/8 w - - 0 1','8/1k6/8/K7/P7/8/8/8 w - - 0 1'],
 'Kb6|Kb8 Zostajesz przy rogu. To wszystko, czego potrzebujesz.|a6|Ka8 Do rogu.|a7 Pat, czyli remis. Pamiętaj: brzegowy pionek i król w rogu to remis.'),
E('lucena','Pozycja Luceny','w','win','Budowa mostu. Najważniejsza wygrana w końcówkach wieżowych.','1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1',null,
 'Rd1+ Odganiasz króla o jedną linię dalej.|Ke7|Rd4 Budujesz most: wieża na czwartej linii osłoni króla przed szachami.|Ra1|Kc7 Król wychodzi.|Rc1+|Kb6 Idzie w stronę mostu.|Rb1+|Kc6 Dalej.|Rc1+|Kb5 Już blisko.|Rb1+|Rb4 Most gotowy. Szachy się skończyły, a pionek przechodzi.'),
E('philidor','Obrona Philidora','b','draw','Jak zremisować, mając pionka mniej.','4k3/R7/7r/3KP3/8/8/8/8 w - - 0 1',null,
 'e6|Rh1 Wieża trzymała szóstą linię, a gdy pionek na nią wszedł, uciekasz na sam dół.|Kd6|Rd1+ Szachujesz od tyłu. Król nie ma się już za czym schować.|Ke5|Re1+ I tak w kółko.|Kf6|Rf1+ Remis przez wieczne szachy.'),
E('hetman-pionek','Hetman kontra pionek','w','win','Pionek o krok od promocji. Tylko praktyka.','8/8/1K6/8/8/8/3pk3/7Q w - - 0 1'),
E('dwa-gonce','Mat dwoma gońcami','w','win','Trudniejszy mat. Zepchnij króla do rogu. Tylko praktyka.','8/8/8/4k3/8/8/8/2B1KB2 w - - 0 1'),
E('wieza-pionki','Wieża i dwa pionki więcej','w','win','Zamień przewagę na punkt. Tylko praktyka.','6k1/5ppp/8/PP6/8/8/1r3PPP/R5K1 w - - 0 1')
];
// Pozycje startowe do gry z botem
export const starts=[
['','Normalna partia','od pierwszego ruchu'],
['4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1','Wojna pionków','same króle i pionki'],
['r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1','Wieże i pionki','nauka otwartych linii'],
['1nb1kbn1/pppppppp/8/8/8/8/PPPPPPPP/1NB1KBN1 w - - 0 1','Lekkie figury','skoczki i gońce'],
['rnb1kbnr/pppppppp/8/8/8/8/PPPPPPPP/RNB1KBNR w KQkq - 0 1','Bez hetmanów','spokojniejsza gra']];
export const odds=[['','Równo'],['n','Skoczek więcej'],['r','Wieża więcej'],['q','Hetman więcej']];
