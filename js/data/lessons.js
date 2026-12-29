// steps: pozycja + tekst; move = oczekiwany ruch UCI (opcjonalnie)
export const lessons=[
{id:'zasady',name:'Pięć zasad otwarcia',desc:'Co robić, gdy nie znasz teorii.',steps:[
 {fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',marks:['d4','e4','d5','e5'],title:'Walcz o środek',text:'Figury ze środka sięgają najdalej. Zacznij od pionka na e4 lub d4. Zagraj e4.',move:'e2e4',done:'Świetnie. Pionek kontroluje d5 i f5, a goniec i hetman mają otwartą drogę.'},
 {fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',title:'Wyprowadzaj lekkie figury',text:'Najpierw skoczki i gońce, hetman później. Rozwiń skoczka tak, żeby od razu atakował e5.',move:'g1f3',done:'Rozwój z groźbą to najlepszy rodzaj rozwoju.'},
 {fen:'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',marks:['f7'],title:'Każdy ruch to nowa figura',text:'Nie ruszaj dwa razy tą samą figurą bez powodu. Postaw gońca na c4, skąd patrzy na słaby punkt f7.',move:'f1c4',done:'Dwie figury w grze po trzech ruchach.'},
 {fen:'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',title:'Zrób roszadę wcześnie',text:'Król na środku to cel. Przesuń króla o dwa pola w prawo, na g1.',move:'e1g1',done:'Król schowany, wieża włączona do gry. Jeden ruch, dwie korzyści.'},
 {fen:'rnb1kbnr/pppp1ppp/8/4p1q1/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',title:'Nie wychodź hetmanem za wcześnie',text:'Czarne wyszły hetmanem i zostawiły go pod biciem. Zabierz go.',move:'f3g5',done:'Hetman jest najcenniejszy, więc wczesne wycieczki kończą się ucieczką albo stratą.'}]},
{id:'ruchy',name:'Ruchy specjalne',desc:'Roszada, bicie w przelocie i promocja.',steps:[
 {fen:'r3k2r/pppq1ppp/2n5/8/8/2N5/PPPQ1PPP/R3K2R w KQkq - 0 1',title:'Roszada',text:'Warunki: król i wieża jeszcze się nie ruszyły, między nimi jest pusto, król nie stoi w szachu i nie przechodzi przez atakowane pole. Zrób długą roszadę: król na c1.',move:'e1c1',done:'Wieża przeskoczyła na d1. W krótkiej roszadzie król idzie na g1.'},
 {fen:'4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1',marks:['d6'],title:'Bicie w przelocie',text:'Czarny pionek właśnie przeskoczył o dwa pola z d7 na d5 i stanął obok Twojego. Możesz go zbić, jakby ruszył się o jedno pole. Zagraj na d6.',move:'e5d6',done:'Pionek z d5 znika. Tak wolno bić tylko od razu, w następnym ruchu.'},
 {fen:'8/4P1k1/8/8/8/8/8/4K3 w - - 0 1',title:'Promocja',text:'Pionek, który dojdzie do końca, zamienia się w inną figurę. Dojdź na e8 i wybierz hetmana.',move:'e7e8q',done:'Prawie zawsze wybieraj hetmana. Wyjątkiem jest sytuacja, w której zrobiłby się pat.'}]},
{id:'nie-trac',name:'Przestań podstawiać figury',desc:'Najszybszy sposób, żeby zacząć wygrywać.',steps:[
 {fen:'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',title:'Ile warte są figury',text:'Pionek 1, skoczek 3, goniec 3, wieża 5, hetman 9. Wymieniaj się tylko wtedy, gdy oddajesz tyle samo albo mniej.'},
 {fen:'r1bqkb1r/pppp1ppp/2n5/4p3/2B1n3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5',arrows:['c3e4'],title:'Co jest niebronione?',text:'Przed każdym ruchem poszukaj figur bez obrony. Czarny skoczek na e4 stoi sam. Zbij go.',move:'c3e4',done:'Uwaga: czarne odpowiedzą d5 i zaatakują dwie Twoje figury naraz. Zawsze sprawdzaj też odpowiedź.'},
 {fen:'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',arrows:['h5f7','c4f7'],title:'Czego chce przeciwnik?',text:'Po każdym ruchu rywala zapytaj: co teraz grozi? Tutaj grozi mat na f7. Zasłoń się pionkiem i zaatakuj hetmana.',move:'g7g6',done:'Mat odparty i to białe muszą teraz uciekać.'},
 {fen:'6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',arrows:['d1d8'],title:'Szachy, bicia, groźby',text:'W tej kolejności szukaj ruchów, u siebie i u rywala. Tu jest szach, który kończy partię.',move:'d1d8',done:'Mat na ostatniej linii. Króla blokują jego własne pionki, więc w swoich partiach zrób mu okienko ruchem h3.'}]}
];
// Końcówki: nauka = linia jak w debiutach, praktyka = gra z pełną siłą silnika
export const endgames=[
{id:'dwie-wieze',name:'Mat dwiema wieżami',side:'w',goal:'win',desc:'Schodki. Najłatwiejszy mat do opanowania.',fen:'8/8/8/4k3/8/8/1R6/R5K1 w - - 0 1',
 practice:['8/8/8/4k3/8/8/1R6/R5K1 w - - 0 1','8/8/3k4/8/8/8/6R1/1K5R w - - 0 1','8/8/2k5/8/8/8/R7/3K3R w - - 0 1'],moves:[
 ['Ra4','Jedna wieża odcina królowi całą czwartą linię. Nie może już wrócić.'],['Kd5',''],['Rb5+','Druga wieża daje szacha i zabiera kolejną linię.'],['Kc6','Król atakuje wieżę.'],
 ['Rh5','Uciekasz daleko na drugą stronę, ale zostajesz na tej samej linii.'],['Kd6',''],['Ra6+','Kolejny schodek.'],['Kd7',''],['Rh7+','I następny.'],['Kd8',''],['Ra8#','Mat na krawędzi.']]},
{id:'hetman',name:'Mat hetmanem',side:'w',goal:'win',desc:'Metoda „odległość skoczka”.',fen:'8/8/3k4/8/8/4K3/8/1Q6 w - - 0 1',
 practice:['8/8/3k4/8/8/4K3/8/1Q6 w - - 0 1','8/8/8/3k4/8/8/8/Q3K3 w - - 0 1','8/2k5/8/8/8/8/6K1/3Q4 w - - 0 1'],moves:[
 ['Qb5','Ustawiasz hetmana o ruch skoczka od króla. Zabiera mu mnóstwo pól bez szacha.'],['Ke6',''],['Qc5','Kopiujesz ruch króla.'],['Kf6',''],['Qd5','Znowu to samo.'],['Kg6',''],['Qe5','Klatka się zmniejsza.'],['Kh6',''],
 ['Qf5','Król jest przy krawędzi.'],['Kg7',''],['Qe6','Dalej kopiujesz.'],['Kh7',''],['Qf6','Zaraz trafi do rogu.'],['Kg8',''],['Qe7','Stop! Król ma już tylko g8 i h8. Bliższy hetman mógłby zrobić pata.'],['Kh8',''],
 ['Kf4','Teraz podchodzisz własnym królem.'],['Kg8',''],['Kg5','Bliżej.'],['Kh8',''],['Kg6','Król wspiera hetmana.'],['Kg8',''],['Qg7#','Mat pod osłoną króla.']]},
{id:'wieza',name:'Mat wieżą',side:'w',goal:'win',desc:'Król i wieża pracują razem.',fen:'4k3/7R/8/3K4/8/8/8/8 w - - 0 1',
 practice:['4k3/7R/8/3K4/8/8/8/8 w - - 0 1','8/8/4k3/8/4K3/8/8/R7 w - - 0 1','8/3k4/8/3K4/8/8/8/7R w - - 0 1'],moves:[
 ['Kd6','Wieża trzyma króla na ostatniej linii, a Twój król podchodzi.'],['Kf8',''],['Ke6','Idziesz za nim.'],['Kg8','Atakuje wieżę.'],['Ra7','Uciekasz na drugą stronę, zostając na siódmej linii.'],['Kf8',''],
 ['Rb7','Ruch na przeczekanie. Czekasz, aż król stanie naprzeciwko Twojego.'],['Ke8','Króle stoją naprzeciw siebie, to jest ten moment.'],['Rb8#','Mat. Twój król zabiera pola d7, e7 i f7.']]},
{id:'krol-pionek',name:'Król i pionek',side:'w',goal:'win',desc:'Jak dojść pionkiem do hetmana.',fen:'4k3/8/8/4K3/4P3/8/8/8 w - - 0 1',
 practice:['4k3/8/8/4K3/4P3/8/8/8 w - - 0 1','3k4/8/3K4/3P4/8/8/8/8 w - - 0 1','2k5/8/2K5/8/2P5/8/8/8 w - - 0 1'],moves:[
 ['Ke6','Król idzie przed pionkiem! To najważniejsza zasada tej końcówki.'],['Kd8','Czarny król musi ustąpić.'],['Kf7','Zabierasz pola przed pionkiem.'],['Kd7',''],['e5','Teraz pionek jest bezpieczny.'],['Kd8',''],
 ['e6','Naprzód.'],['Kc7',''],['e7','Nic go nie zatrzyma.'],['Kd7',''],['e8=Q+','Nowy hetman, broniony przez króla. Dalej matujesz jak w lekcji z hetmanem.']]},
{id:'remis',name:'Ratowanie remisu',side:'b',goal:'draw',desc:'Bronisz się samym królem przeciw pionkowi.',fen:'8/8/3k4/8/3KP3/8/8/8 w - - 0 1',
 practice:['8/8/3k4/8/3KP3/8/8/8 w - - 0 1','8/8/4k3/8/3PK3/8/8/8 w - - 0 1'],moves:[
 ['e5+',''],['Ke6','Stajesz bezpośrednio przed pionkiem.'],['Ke4',''],['Ke7','Cofasz się prosto do tyłu, zostając na linii pionka.'],['Kd5',''],['Kd7','Stajesz naprzeciwko białego króla. To się nazywa opozycja.'],['e6+',''],
 ['Ke7','Znowu przed pionkiem.'],['Ke5',''],['Ke8','Prosto do tyłu! Każdy ruch w bok przegrywa.'],['Kd6',''],['Kd8','Znowu opozycja.'],['e7+',''],['Ke8','Pole promocji zablokowane.'],['Ke6','Pat, czyli remis. Pionek obroniony, ale czarne nie mają ruchu.']]}
];
export const themes={
 mateIn1:{name:'Mat w 1 ruchu',what:'Sprawdź każdy szach. Mat jest wtedy, gdy król nie może uciec, nikt nie zasłoni ataku i nie da się zbić atakującej figury.',look:'Znajdź wszystkie szachy i dla każdego policz pola ucieczki króla.'},
 mateIn2:{name:'Mat w 2 ruchach',what:'Pierwszy ruch zwykle jest szachem albo poświęceniem, które zostawia rywalowi mało odpowiedzi. Drugi kończy partię.',look:'Zacznij od szachów, nawet takich, w których oddajesz figurę.'},
 fork:{name:'Widełki',what:'Jedna figura atakuje dwie naraz, a rywal uratuje tylko jedną. Najgroźniejszy jest w tym skoczek, zwłaszcza gdy daje szacha.',look:'Poszukaj pola, z którego jedna figura uderzy w króla i coś jeszcze.'},
 pin:{name:'Związanie',what:'Figura nie może się ruszyć, bo odsłoniłaby króla albo coś cenniejszego. Związana figura słabo broni, więc można to wykorzystać.',look:'Które figury rywala stoją na jednej linii z jego królem lub hetmanem?'},
 skewer:{name:'Szpila (rożen)',what:'Odwrotność związania: atakujesz cenniejszą figurę, a gdy ucieknie, zabierasz tę stojącą za nią.',look:'Szukaj króla lub hetmana, za którym na tej samej linii stoi coś jeszcze.'},
 discoveredAttack:{name:'Atak z odsłony',what:'Ruszasz jedną figurą i odsłaniasz atak innej. Rywal ma nagle dwa problemy naraz.',look:'Która Twoja figura zasłania drogę wieży, gońcowi lub hetmanowi?'},
 hangingPiece:{name:'Niebroniona figura',what:'Rywal zostawił coś bez opieki. To najczęstszy powód wygranych na początku.',look:'Policz obrońców każdej atakowanej przez Ciebie figury.'},
 backRankMate:{name:'Mat na ostatniej linii',what:'Król zamknięty za własnymi pionkami ginie od wieży lub hetmana na skrajnej linii.',look:'Czy możesz wejść ciężką figurą na ostatnią linię? Kto jej pilnuje?'}
};
