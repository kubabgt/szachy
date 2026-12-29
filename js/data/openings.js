// Każdy wariant to lista [ruch SAN, komentarz]. Komentarze ruchów gracza tłumaczą "po co", komentarze przeciwnika są opcjonalne.
export const base=[
{id:'wloska',name:'Partia włoska',side:'w',tag:'Najlepsza na start',
 about:'Szybko wyprowadzasz skoczka i gońca, celujesz w najsłabszy punkt czarnych (f7) i od razu możesz zrobić roszadę. Uczy dobrych nawyków lepiej niż cokolwiek innego.',
 plan:['Goniec na c4 patrzy na f7','Krótka roszada w pierwszych ruchach','Pionki c3 i d3, a później pchnięcie d4'],
 lines:[
 {id:'spokojna',name:'Spokojna włoska',desc:'Najczęstsza odpowiedź: czarne też stawiają gońca na c5.',moves:[
  ['e4','Zajmujesz środek i otwierasz drogę gońcowi oraz hetmanowi.'],['e5','Czarne robią to samo.'],
  ['Nf3','Rozwijasz skoczka i od razu atakujesz pionka e5.'],['Nc6','Broni pionka e5.'],
  ['Bc4','Goniec celuje w f7. Tego pola na początku broni tylko król.'],['Bc5','Czarne odbijają piłeczkę i patrzą na f2.'],
  ['c3','Przygotowujesz pchnięcie d4, żeby przejąć środek.'],['Nf6','Atakuje Twojego pionka e4.'],
  ['d3','Spokojnie bronisz e4 i otwierasz drogę drugiemu gońcowi.'],['d6',''],
  ['O-O','Chowasz króla i wprowadzasz wieżę do gry. Rób to wcześnie w każdej partii.'],['O-O',''],
  ['Re1','Wieża wspiera e4 i przyszłe pchnięcie d4.'],['a6','Robi miejsce, żeby goniec mógł się cofnąć na a7.'],
  ['Bb3','Cofasz gońca, zanim ktoś go zaatakuje przez Sa5 albo b5. Dalej patrzy na f7.'],['Ba7',''],
  ['h3','Nie wpuszczasz gońca na g4, gdzie związałby Twojego skoczka. Teraz plan to Sbd2, Sf1 i Sg3.']]},
 {id:'dwa-skoczki',name:'Dwa skoczki',desc:'Czarne grają Sf6 zamiast gońca. Odpowiadasz solidnie.',moves:[
  ['e4','Środek i otwarte linie dla figur.'],['e5',''],['Nf3','Rozwój z atakiem na e5.'],['Nc6',''],['Bc4','Goniec na f7.'],
  ['Nf6','Czarne atakują e4, zamiast wyprowadzać gońca.'],['d3','Najprostsza odpowiedź: e4 jest obroniony i nie musisz znać długiej teorii.'],['Be7',''],
  ['O-O','Król do schowka.'],['O-O',''],['Re1','Wzmacniasz e4.'],['d6',''],['c3','Szykujesz d4 i dajesz gońcowi pole c2 do ucieczki.'],
  ['Na5','Czarne chcą wymienić Twojego dobrego gońca.'],['Bb5','Goniec ucieka spod ataku. Nie oddawaj go za skoczka bez powodu.'],['a6',''],
  ['Ba4','Znów uciekasz, a goniec zostaje na planszy.'],['b5',''],['Bc2','Goniec jest bezpieczny i wspiera środek. Teraz grasz d4.']]},
 {id:'smazona-watroba',name:'Smażona wątróbka',desc:'Ostry atak na f7, gdy czarne źle odbiją pionka.',moves:[
  ['e4','Środek.'],['e5',''],['Nf3','Atak na e5.'],['Nc6',''],['Bc4','Goniec na f7.'],['Nf6',''],
  ['Ng5','Skoczek i goniec razem atakują f7. Grozi widełkami na hetmana i wieżę.'],['d5','Jedyny dobry sposób, by zasłonić gońca.'],
  ['exd5','Bierzesz pionka.'],['Nxd5','Naturalny ruch, ale błąd. Lepsze było Sa5.'],
  ['Nxf7','Poświęcasz skoczka, żeby wyciągnąć króla na środek planszy.'],['Kxf7',''],
  ['Qf3+','Szach i jednoczesny atak na skoczka d5.'],['Ke6','Król musi bronić skoczka, stojąc na środku.'],
  ['Nc3','Dokładasz kolejną figurę do ataku na d5. Czarny król jest w wielkich kłopotach.']]}]},
{id:'londynski',name:'System londyński',side:'w',tag:'Mało teorii',
 about:'Prawie zawsze ustawiasz figury tak samo, niezależnie od tego, co robi przeciwnik. Idealny, gdy nie chcesz wkuwać wariantów.',
 plan:['Goniec na f4 przed zagraniem e3','Trójkąt pionków c3, d4, e3','Skoczki na f3 i d2, goniec na d3, roszada'],
 lines:[
 {id:'glowny',name:'Ustawienie podstawowe',desc:'Budujesz całą „londyńską piramidę”.',moves:[
  ['d4','Zajmujesz środek pionkiem, którego od razu broni hetman.'],['d5',''],
  ['Bf4','Najpierw goniec. Gdybyś zagrał e3, zostałby zamknięty.'],['Nf6',''],['e3','Wspierasz d4 i otwierasz drugiego gońca.'],['e6',''],
  ['Nf3','Rozwój i kontrola pola e5.'],['c5','Czarne uderzają w Twój środek.'],['c3','Trójkąt gotowy. Jeśli czarne wezmą na d4, odbijesz pionkiem.'],['Nc6',''],
  ['Nbd2','Skoczek na d2, a nie na c3, żeby nie blokować pionka c.'],['Bd6','Propozycja wymiany gońców.'],
  ['Bg3','Nie bierzesz pierwszy. Jeśli czarne wezmą, odbijesz pionkiem h i otworzysz wieżę.'],['O-O',''],
  ['Bd3','Goniec patrzy na h7. Dalej grasz Se5, f4 i atakujesz króla.']]},
 {id:'hetman-b6',name:'Hetman atakuje b2',desc:'Najbardziej irytująca odpowiedź czarnych.',moves:[
  ['d4','Środek.'],['d5',''],['Bf4','Goniec wychodzi przed e3.'],['Nf6',''],['e3','Wspierasz d4.'],['c5',''],['c3','Trójkąt pionków.'],['Nc6',''],['Nf3','Rozwój.'],
  ['Qb6','Atakuje pionka b2, którego opuścił goniec.'],['Qb3','Bronisz b2 i proponujesz wymianę hetmanów.'],['c4','Przegania hetmana.'],
  ['Qc2','Dalej bronisz b2.'],['Bf5','Podchwytliwe! Gdy weźmiesz gońca, hetman zje b2, a potem wieżę.'],
  ['Qc1','Nie dajesz się nabrać. b2 jest obroniony i grasz dalej swoje.'],['e6',''],['Nbd2','Wracasz do znanego ustawienia. Później uderzysz w środek przez e4.']]},
 {id:'krolewsko-indyjskie',name:'Przeciw g6',desc:'Czarne chowają gońca na g7.',moves:[
  ['d4','Środek.'],['Nf6',''],['Bf4','To samo ustawienie co zawsze.'],['g6','Goniec pójdzie na g7.'],['Nf3','Rozwój.'],['Bg7',''],
  ['e3','Wzmacniasz d4, w które patrzy goniec z g7.'],['O-O',''],['Be2','Tu goniec stoi skromniej, bo na g6 odbijałby się od pionków.'],['d6',''],
  ['h3','Robisz gońcowi norkę na h2, gdyby skoczek zagrał Sh5.'],['Nbd7',''],['O-O','Król bezpieczny. Teraz możesz grać c4 i nacierać na skrzydle hetmańskim.']]}]},
{id:'szkocka',name:'Partia szkocka',side:'w',tag:'Otwarta gra',
 about:'Od razu otwierasz środek. Figury szybko wchodzą do walki, a czarne nie mają czasu na spokojne ustawianie się.',
 plan:['Pchnięcie d4 już w trzecim ruchu','Mocny skoczek na d4','Szybki rozwój i roszada'],
 lines:[
 {id:'goniec-c5',name:'Goniec na c5',desc:'Czarne atakują Twojego skoczka.',moves:[
  ['e4','Środek.'],['e5',''],['Nf3','Atak na e5.'],['Nc6',''],['d4','Od razu rozbijasz środek.'],['exd4',''],
  ['Nxd4','Skoczek na środku kontroluje mnóstwo pól.'],['Bc5','Atakuje skoczka.'],['Be3','Bronisz go i rozwijasz figurę.'],['Qf6','Kolejny atak na d4.'],
  ['c3','Trzecia obrona skoczka. Zawsze licz, ile razy pole jest atakowane i bronione.'],['Nge7',''],['Bc4','Goniec na najlepszą przekątną.'],['O-O',''],['O-O','Rozwój skończony, król bezpieczny.']]},
 {id:'skoczek-f6',name:'Skoczek na f6',desc:'Czarne kontratakują e4.',moves:[
  ['e4','Środek.'],['e5',''],['Nf3','Atak na e5.'],['Nc6',''],['d4','Otwierasz środek.'],['exd4',''],['Nxd4','Odbijasz pionka.'],['Nf6','Atak na e4.'],
  ['Nxc6','Wymieniasz się, żeby móc pchnąć e5.'],['bxc6',''],['e5','Przeganiasz skoczka z dobrego pola.'],['Qe7','Wiąże pionka e5 i go atakuje.'],
  ['Qe2','Bronisz e5. Wygląda dziwnie, ale to najlepszy ruch.'],['Nd5',''],['c4','Znów przeganiasz skoczka i zyskujesz przestrzeń.']]},
 {id:'wymiana',name:'Wymiana na d4',desc:'Częsty błąd początkujących z czarnymi.',moves:[
  ['e4','Środek.'],['e5',''],['Nf3','Atak na e5.'],['Nc6',''],['d4','Otwierasz środek.'],['exd4',''],['Nxd4','Odbijasz.'],['Nxd4','Czarne same pomagają Ci w rozwoju.'],
  ['Qxd4','Zwykle hetman nie wychodzi tak wcześnie, ale tu żaden skoczek z c6 już go nie przegoni.'],['d6',''],['Nc3','Rozwój i obrona e4.'],['Nf6',''],['Bc4','Goniec na f7.'],['Be7',''],['O-O','Masz wygodniejszą pozycję i więcej miejsca.']]}]},
{id:'gambit-hetmanski',name:'Gambit hetmański',side:'w',tag:'Klasyka',
 about:'Oferujesz pionka c4, żeby odciągnąć czarne ze środka. Tak naprawdę to nie jest poświęcenie, bo prawie zawsze go odzyskasz.',
 plan:['Nacisk na d5','Skoczek na c3, goniec na g5','Odzyskanie pionka c4 gońcem'],
 lines:[
 {id:'odrzucony',name:'Gambit odrzucony',desc:'Czarne bronią d5 pionkiem e6.',moves:[
  ['d4','Środek pod obroną hetmana.'],['d5',''],['c4','Uderzasz w d5 z boku.'],['e6','Solidna obrona, ale zamyka gońca z c8.'],['Nc3','Kolejny atak na d5.'],['Nf6',''],
  ['Bg5','Wiążesz skoczka, który broni d5.'],['Be7',''],['e3','Goniec już wyszedł, więc można zagrać e3.'],['O-O',''],['Nf3','Rozwój.'],['h6','Pyta gońca, co dalej.'],
  ['Bh4','Utrzymujesz nacisk na f6.'],['b6',''],['Bd3','Ostatnia lekka figura w grze. Teraz roszada.']]},
 {id:'chciwosc',name:'Kara za chciwość',desc:'Czarne biorą c4 i próbują utrzymać pionka.',moves:[
  ['d4','Środek.'],['d5',''],['c4','Oferujesz pionka.'],['dxc4','Przyjęte.'],['e3','Goniec już patrzy na c4.'],['b5','Czarne chcą zatrzymać pionka. To błąd.'],
  ['a4','Podważasz łańcuch pionków.'],['c6',''],['axb5','Otwierasz linię.'],['cxb5',''],['Qf3','Atak na wieżę a8 po otwartej przekątnej. Czarne muszą oddać figurę.'],['Nc6','Najmniejsza strata.'],['Qxc6+','Masz dodatkowego skoczka i wygraną pozycję.']]},
 {id:'przyjety',name:'Gambit przyjęty',desc:'Czarne biorą i grają rozsądnie.',moves:[
  ['d4','Środek.'],['d5',''],['c4','Oferujesz pionka.'],['dxc4',''],['Nf3','Najpierw nie pozwalasz na e5.'],['Nf6',''],['e3','Otwierasz gońca na c4.'],['e6',''],
  ['Bxc4','Pionek odzyskany, a goniec stoi świetnie.'],['c5',''],['O-O','Król bezpieczny.'],['a6','Szykuje b5 z atakiem na gońca.'],['Bb3','Schodzisz z drogi, zanim padnie b5.']]},
 {id:'slowianska',name:'Obrona słowiańska',desc:'Czarne bronią d5 pionkiem c6.',moves:[
  ['d4','Środek.'],['d5',''],['c4','Nacisk na d5.'],['c6','Broni d5 i nie zamyka gońca.'],['Nf3','Rozwój.'],['Nf6',''],['Nc3','Więcej nacisku na d5.'],['dxc4',''],
  ['a4','Nie pozwalasz na b5, więc pionek c4 wróci do Ciebie.'],['Bf5',''],['e3','Goniec idzie po pionka.'],['e6',''],['Bxc4','Odzyskany.'],['Bb4',''],['O-O','Dobry rozwój i bezpieczny król.']]}]},
{id:'caro-kann',name:'Caro-Kann',side:'b',tag:'Solidna na e4',
 about:'Odpowiedź na 1.e4, po której trudno szybko przegrać. Masz mocną strukturę pionków i gońca, który wychodzi przed zamknięciem.',
 plan:['c6 i d5 w pierwszych ruchach','Goniec z c8 wychodzi przed e6','Kontra c5 w środku'],
 lines:[
 {id:'klasyczny',name:'Wariant klasyczny',desc:'Białe bronią e4 skoczkiem.',moves:[
  ['e4',''],['c6','Szykujesz d5 ze wsparciem pionka.'],['d4',''],['d5','Uderzasz w środek.'],['Nc3',''],['dxe4','Wymieniasz, żeby otworzyć drogę gońcowi.'],['Nxe4',''],
  ['Bf5','Goniec wychodzi z atakiem na skoczka. O to chodzi w Caro-Kann.'],['Ng3','Atakuje gońca.'],['Bg6','Cofasz się na bezpieczne pole.'],['h4','Grozi h5 i złapaniem gońca!'],
  ['h6','Robisz gońcowi pole h7. Zapamiętaj ten ruch.'],['Nf3',''],['Nd7','Nie wpuszczasz skoczka na e5.'],['h5',''],['Bh7','Norka się przydała.'],['Bd3',''],
  ['Bxd3','Wymieniasz gońca, który zrobił swoje.'],['Qxd3',''],['e6','Solidna pozycja. Dalej Sgf6, Ge7 i roszada.']]},
 {id:'pchniecie',name:'Pchnięcie e5',desc:'Białe zabierają przestrzeń.',moves:[
  ['e4',''],['c6','Szykujesz d5.'],['d4',''],['d5','Uderzenie w środek.'],['e5','Białe zamykają środek.'],['Bf5','Goniec wychodzi, zanim zagrasz e6.'],['Nf3',''],
  ['e6','Teraz można, goniec jest już na zewnątrz.'],['Be2',''],['c5','Atakujesz podstawę białego łańcucha pionków.'],['Be3',''],['cxd4','Wymiana otwiera Ci grę.'],['Nxd4',''],
  ['Ne7','Skoczek idzie tędy, bo pole f6 kontroluje pionek z e5.'],['O-O',''],['Nbc6','Naciskasz na d4 i e5.']]},
 {id:'wymienny',name:'Wariant wymienny',desc:'Białe od razu biją na d5.',moves:[
  ['e4',''],['c6','Szykujesz d5.'],['d4',''],['d5','Środek.'],['exd5',''],['cxd5','Odbijasz pionkiem w stronę środka.'],['Bd3','Nie wpuszcza gońca na f5.'],
  ['Nc6','Rozwój z atakiem na d4.'],['c3',''],['Nf6','Druga lekka figura.'],['Bf4',''],['Bg4','Skoro f5 zajęte, goniec wychodzi tędy.'],['Qb3','Atakuje b7 i d5.'],
  ['Qd7','Jednym ruchem bronisz b7, a d5 trzyma skoczek.'],['Nd2',''],['e6','Wzmacniasz d5. Goniec znowu jest już poza łańcuchem.'],['Ngf3',''],
  ['Bxf3','Oddajesz gońca za dobrego skoczka.'],['Nxf3',''],['Bd6','Wymieniasz aktywnego gońca białych. Potem roszada.']]}]},
{id:'e5',name:'Odpowiedź 1…e5',side:'b',tag:'Obrona przed szybkim matem',
 about:'Klasyczna odpowiedź na 1.e4. Nauczysz się tu bronić przed matem szewskim i włoską, czyli tym, co na początku spotkasz najczęściej.',
 plan:['Skoczki na c6 i f6','Nie panikuj, gdy hetman wychodzi wcześnie','Szybka krótka roszada'],
 lines:[
 {id:'szewski',name:'Obrona przed matem szewskim',desc:'Biały hetman wychodzi od razu na h5.',moves:[
  ['e4',''],['e5','Zajmujesz środek.'],['Qh5','Atakuje e5 i patrzy na f7.'],['Nc6','Bronisz e5 i rozwijasz figurę.'],['Bc4','Teraz grozi mat na f7!'],
  ['g6','Zasłaniasz f7 i atakujesz hetmana.'],['Qf3','Znów grozi mat na f7.'],['Nf6','Zasłaniasz linię f. Białe zmarnowały czas na hetmana.'],['Ne2',''],
  ['Bg7','Goniec wchodzi do gry i szykujesz roszadę. Masz lepszy rozwój.']]},
 {id:'goniec-c4',name:'Szybki goniec c4',desc:'Białe celują w f7 bez skoczka.',moves:[
  ['e4',''],['e5','Środek.'],['Bc4',''],['Nf6','Atak na e4. Przy okazji odcinasz hetmana od h5.'],['d3',''],['c6','Szykujesz d5 z atakiem na gońca.'],['Nf3',''],
  ['d5','Przejmujesz środek.'],['Bb3',''],['Bd6','Bronisz e5 i zaraz robisz roszadę.']]},
 {id:'wloska-czarne',name:'Włoska z drugiej strony',desc:'Najspokojniejszy układ.',moves:[
  ['e4',''],['e5','Środek.'],['Nf3',''],['Nc6','Bronisz e5.'],['Bc4',''],['Bc5','Goniec patrzy na f2.'],['c3',''],['Nf6','Atak na e4 i przygotowanie roszady.'],['d3',''],
  ['d6','Bronisz e5 i otwierasz drugiego gońca.'],['O-O',''],['O-O','Pozycja równa i wygodna.']]},
 {id:'skok-g5',name:'Obrona przed Sg5',desc:'Białe chcą zrobić Ci smażoną wątróbkę.',moves:[
  ['e4',''],['e5','Środek.'],['Nf3',''],['Nc6','Bronisz e5.'],['Bc4',''],['Nf6','Atak na e4.'],['Ng5','Podwójny atak na f7.'],['d5','Jedyny dobry sposób: zasłaniasz gońca.'],['exd5',''],
  ['Na5','Nie bijesz na d5! Atakujesz gońca.'],['Bb5+',''],['c6','Oddajesz pionka za szybki rozwój.'],['dxc6',''],['bxc6','Odbijasz z atakiem na gońca.'],['Be2',''],
  ['h6','Przeganiasz skoczka.'],['Nf3',''],['e4','I jeszcze raz!'],['Ne5',''],['Bd6','Masz aktywne figury w zamian za pionka.']]},
 {id:'hiszpanska',name:'Przeciw hiszpańskiej',desc:'Białe grają gońcem na b5.',moves:[
  ['e4',''],['e5','Środek.'],['Nf3',''],['Nc6','Bronisz e5.'],['Bb5',''],['a6','Pytasz gońca, czy chce się wymienić.'],['Ba4',''],['Nf6','Rozwój i atak na e4.'],['O-O',''],
  ['Be7','Szykujesz roszadę.'],['Re1','Teraz naprawdę grozi zabranie pionka e5.'],['b5','Przeganiasz gońca w porę.'],['Bb3',''],['d6','Bronisz e5.'],['c3',''],['O-O','Solidna pozycja, w której grają nawet mistrzowie świata.']]}]},
{id:'skandynawska',name:'Obrona skandynawska',side:'b',tag:'Prosta na e4',
 about:'Od pierwszego ruchu uderzasz w pionka e4. Mało wariantów do zapamiętania i zawsze podobne ustawienie figur.',
 plan:['1…d5 od razu','Hetman na a5','Figury na f6 i f5, pionki c6 i e6'],
 lines:[
 {id:'hetman-a5',name:'Hetman na a5',desc:'Główny wariant.',moves:[
  ['e4',''],['d5','Od razu atakujesz e4.'],['exd5',''],['Qxd5','Odbijasz hetmanem.'],['Nc3','Atakuje hetmana.'],['Qa5','Bezpieczne pole, z którego hetman wiąże skoczka, gdy ruszy pionek d.'],['d4',''],
  ['Nf6','Rozwój.'],['Nf3',''],['c6','Robisz hetmanowi drogę odwrotu na c7 lub d8.'],['Bc4',''],['Bf5','Goniec wychodzi przed e6.'],['Bd2','Szykuje odkryty atak na hetmana.'],
  ['e6','Wzmacniasz pozycję. Gdy skoczek z c3 ruszy z groźbą, hetman wraca na d8.']]},
 {id:'skoczek-f3',name:'Białe grają Sf3',desc:'Białe nie atakują hetmana.',moves:[
  ['e4',''],['d5','Atak na e4.'],['exd5',''],['Qxd5','Odbijasz.'],['Nf3',''],['Bg4','Wiążesz skoczka.'],['Be2',''],['Nc6','Rozwój i przygotowanie długiej roszady.'],['d4',''],
  ['O-O-O','Król bezpieczny, a wieża od razu naciska na d4.']]},
 {id:'pchniecie',name:'Białe grają e5',desc:'Białe nie chcą wymiany.',moves:[
  ['e4',''],['d5','Atak na e4.'],['e5',''],['Bf5','Goniec wychodzi przed zamknięciem pionków. Masz Caro-Kann z zyskanym ruchem.'],['d4',''],['e6','Solidny łańcuch.'],['Nf3',''],['c5','Uderzasz w podstawę białego środka.']]}]},
{id:'d5',name:'Odpowiedź 1…d5',side:'b',tag:'Obrona na d4',
 about:'Potrzebujesz czegoś na 1.d4 i to jest najprostszy wybór. Trzymasz środek pionkami i spokojnie się rozwijasz.',
 plan:['Pionki d5 i e6','Skoczek f6, goniec e7, roszada','Goniec z c8 przez b7'],
 lines:[
 {id:'gambit',name:'Przeciw gambitowi hetmańskiemu',desc:'Najczęstsze ustawienie białych.',moves:[
  ['d4',''],['d5','Środek.'],['c4',''],['e6','Bronisz d5 pionkiem.'],['Nc3',''],['Nf6','Druga obrona d5.'],['Bg5','Wiąże skoczka.'],['Be7','Znosisz związanie.'],['e3',''],
  ['O-O','Król bezpieczny.'],['Nf3',''],['h6','Pytasz gońca o plany.'],['Bh4',''],['b6','Goniec z c8 dostaje przekątną przez b7.'],['cxd5',''],['Nxd5','Odbijasz skoczkiem i ułatwiasz sobie grę wymianami.']]},
 {id:'londyn',name:'Przeciw londyńskiemu',desc:'Bardzo popularny na niższych poziomach.',moves:[
  ['d4',''],['d5','Środek.'],['Bf4',''],['Nf6','Rozwój.'],['e3',''],['c5','Od razu uderzasz w d4.'],['c3',''],['Nc6','Kolejny atak na d4.'],['Nd2',''],['e6','Otwierasz drugiego gońca.'],['Ngf3',''],
  ['Bd6','Proponujesz wymianę najlepszej figury białych.'],['Bg3',''],['O-O','Równa pozycja i jasny plan w środku.']]},
 {id:'pulapka-sloniowa',name:'Pułapka słoniowa',desc:'Białe chciwie zabierają pionka i tracą figurę.',moves:[
  ['d4',''],['d5','Środek.'],['c4',''],['e6','Bronisz d5.'],['Nc3',''],['Nf6','Rozwój.'],['Bg5',''],['Nbd7','Wygląda, jakbyś zostawił d5 bez opieki. To przynęta.'],['cxd5',''],['exd5','Odbijasz.'],
  ['Nxd5','Białe myślą, że skoczek f6 jest związany.'],['Nxd5','A jednak nie! Oddajesz hetmana na chwilę.'],['Bxd8',''],['Bb4+','Szach, i białe mogą się zasłonić tylko hetmanem.'],['Qd2',''],
  ['Bxd2+','Odzyskujesz hetmana. Bierzesz go od razu.'],['Kxd2',''],['Kxd8','Masz całą figurę więcej.']]}]},
{id:'pulapki',name:'Pułapki na początkujących',side:'w',tag:'Dla frajdy',
 about:'Dwa klasyczne szybkie maty. Warto je znać głównie po to, żeby samemu się na nie nie złapać.',
 plan:['Traktuj jako ciekawostkę','Lepsi gracze się obronią','Po nieudanej pułapce graj normalnie'],
 lines:[
 {id:'mat-szewski',name:'Mat szewski',desc:'Mat w 4 ruchach. Działa tylko, gdy ktoś nie uważa.',moves:[
  ['e4','Otwierasz drogę hetmanowi i gońcowi.'],['e5',''],['Qh5','Atak na e5 i f7. Zwykle zły nawyk, bo hetman da się przegonić.'],['Nc6',''],['Bc4','Teraz hetman i goniec razem patrzą na f7.'],
  ['Nf6','Atakuje hetmana, ale przegapia mata. Trzeba było zagrać g6.'],['Qxf7#','Mat. Goniec broni hetmana, więc król nie może go zbić.']]},
 {id:'legal',name:'Mat Legala',desc:'Oddajesz hetmana i matujesz lekkimi figurami.',moves:[
  ['e4','Środek.'],['e5',''],['Nf3','Atak na e5.'],['d6',''],['Bc4','Goniec na f7.'],['Bg4','Wiąże skoczka z hetmanem.'],['Nc3','Kolejna figura do gry.'],['g6','Strata czasu.'],
  ['Nxe5','Skoczek mimo związania rusza! Jeśli czarne wezmą go pionkiem, Ty zabierzesz gońca g4.'],['Bxd1','Czarne łapią hetmana.'],['Bxf7+','Szach.'],['Ke7','Jedyny ruch.'],['Nd5#','Mat trzema lekkimi figurami.']]}]}
];
