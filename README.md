# ♟️ Szachy od zera

Strona do nauki szachów po polsku, od ruchów figur po debiuty i końcówki. Każdy dział albo uczy, albo odpytuje, więc nie da się tylko biernie przeklikać. Działa na telefonie i laptopie, a po pierwszym wczytaniu także bez internetu.

### 👉 [Otwórz Szachy](https://kubabgt.github.io/szachy/)

## ✨ Co tu jest

- lekcje, debiuty, taktyka i końcówki
- słynne partie, w których zgadujesz kolejne ruchy
- zadania i ćwiczenia na czas
- gra z botem
- analiza własnych partii

Ukończone lekcje i najczęstsze błędy zapisują się w Twojej przeglądarce, bez konta i bez wysyłania czegokolwiek.

## 📁 Co jest w folderach

| Gdzie | Co tam jest |
| --- | --- |
| `js/` | cała strona: szachownica, gra z botem, treningi i analiza |
| `js/data/openings.js`, `openings2.js` | debiuty |
| `js/data/lessons.js`, `lessons2.js`, `lessons3.js`, `lessons4.js` | lekcje i końcówki |
| `js/data/themes.js`, `puzzles.js` | motywy taktyczne i zadania |
| `js/data/games.js` | słynne partie |
| `js/drills.js` | ćwiczenia |
| `js/coach.js` | wyjaśnienia trenera |
| `js/progress.js` | zapis postępu w przeglądarce |
| `css/`, `fonts/`, `img/` | wygląd, czcionka, ikony i figury |
| `vendor/` | cudze biblioteki: Stockfish i chess.js |
| `sw.js` | dzięki temu strona działa offline |

## 🚀 Jak odpalić u siebie

```
npx http-server -c-1 .
```

i otwórz podany adres. Niczego nie trzeba budować.

Ważne: po każdej zmianie podbij `VERSION` w `sw.js`, inaczej telefony dalej będą pokazywać starą wersję.

## 📜 Licencje

Nie wszystko tu jest moje, więc uczciwie:

- Stockfish.js 19 (GPLv3), [kod źródłowy](https://github.com/nmrugg/stockfish.js), treść licencji w `vendor/stockfish/Copying.txt`
- chess.js (BSD-2-Clause)
- Figury: Cburnett i Rfc1394, CC BY-SA 3.0, przez cm-chessboard
- Zadania: baza Lichess (CC0)
- Font Bricolage Grotesque (SIL OFL)
