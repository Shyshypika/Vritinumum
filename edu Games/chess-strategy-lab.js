(function () {
  const PIECE_SVGS = {
    wP: `<svg viewBox="0 0 45 45"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#fff" stroke="#000" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    wR: `<svg viewBox="0 0 45 45"><g fill="#fff" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" stroke-linecap="butt"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none" stroke-linejoin="miter"/></g></svg>`,
    wN: `<svg viewBox="0 0 45 45"><g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M 22,10 C 32.5,11 38.5,18 38,39 L 15,39 C 15,30 25,32.5 23,18" fill="#fff"/><path d="M 24,18 C 24.38,20.91 18.45,25.37 16,27 C 13,29 13.18,31.34 11,31 C 9.958,30.06 12.41,27.96 11,28 C 10,28 11.19,29.23 10,30 C 9,30 5.997,31 6,26 C 6,24 12,14 12,14 C 12,14 13.89,12.1 14,10.5 C 13.27,9.506 13.5,8.5 13.5,7.5 C 14.5,6.5 16.5,10 16.5,10 L 18.5,10 C 18.5,10 19.28,8.008 21,7 C 22,7 22,10 22,10" fill="#fff"/><path d="M 9.5 25.5 A 0.5 0.5 0 1 1 8.5,25.5 A 0.5 0.5 0 1 1 9.5 25.5 z" fill="#000"/><path d="M 15 15.5 A 0.5 1.5 0 1 1 14,15.5 A 0.5 1.5 0 1 1 15 15.5 z" transform="matrix(0.866,0.5,-0.5,0.866,9.693,-5.173)" fill="#000"/></g></svg>`,
    wB: `<svg viewBox="0 0 45 45"><g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g fill="#fff" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke-linejoin="miter"/></g></svg>`,
    wQ: `<svg viewBox="0 0 45 45"><g fill="#fff" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM24.5 7.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM41 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM16 8.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM33 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0z"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none"/></g></svg>`,
    wK: `<svg viewBox="0 0 45 45"><g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#fff" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#fff"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0"/></g></svg>`,
    bP: `<svg viewBox="0 0 45 45"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#1e293b" stroke="#000" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    bR: `<svg viewBox="0 0 45 45"><g fill="#1e293b" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12.5 32l1.5-2.5h17l1.5 2.5h-20zM12 36v-4h21v4H12z" stroke-linecap="butt"/><path d="M14 29.5v-13h17v13H14z" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z" stroke-linecap="butt"/><path d="M12 35.5h21M13 31.5h19M14 29.5h17M14 16.5h17M11 14h23" fill="none" stroke="#fff" stroke-width="1" stroke-linejoin="miter"/></g></svg>`,
    bN: `<svg viewBox="0 0 45 45"><g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M 22,10 C 32.5,11 38.5,18 38,39 L 15,39 C 15,30 25,32.5 23,18" fill="#1e293b"/><path d="M 24,18 C 24.38,20.91 18.45,25.37 16,27 C 13,29 13.18,31.34 11,31 C 9.958,30.06 12.41,27.96 11,28 C 10,28 11.19,29.23 10,30 C 9,30 5.997,31 6,26 C 6,24 12,14 12,14 C 12,14 13.89,12.1 14,10.5 C 13.27,9.506 13.5,8.5 13.5,7.5 C 14.5,6.5 16.5,10 16.5,10 L 18.5,10 C 18.5,10 19.28,8.008 21,7 C 22,7 22,10 22,10" fill="#1e293b"/><path d="M 9.5 25.5 A 0.5 0.5 0 1 1 8.5,25.5 A 0.5 0.5 0 1 1 9.5 25.5 z" fill="#fff" stroke="#fff"/><path d="M 15 15.5 A 0.5 1.5 0 1 1 14,15.5 A 0.5 1.5 0 1 1 15 15.5 z" transform="matrix(0.866,0.5,-0.5,0.866,9.693,-5.173)" fill="#fff" stroke="#fff"/><path d="M 24.55,10.4 L 24.1,11.85 L 24.6,12 C 27.75,13 30.25,14.49 32.5,18.75 C 34.75,23.01 35.75,29.06 35.25,39 L 35.2,39.5 L 37.45,39.5 L 37.5,39 C 38,28.94 36.62,22.15 34.25,17.66 C 31.88,13.17 28.46,11.02 25.06,10.5 L 24.55,10.4 z" fill="#fff" stroke="none"/></g></svg>`,
    bB: `<svg viewBox="0 0 45 45"><g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g fill="#1e293b" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke="#fff" stroke-linejoin="miter"/></g></svg>`,
    bQ: `<svg viewBox="0 0 45 45"><g fill="#1e293b" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g stroke="none"><circle cx="6" cy="12" r="2.75"/><circle cx="14" cy="9" r="2.75"/><circle cx="22.5" cy="8" r="2.75"/><circle cx="31" cy="9" r="2.75"/><circle cx="39" cy="12" r="2.75"/></g><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11 38.5a35 35 1 0 0 23 0" fill="none" stroke-linecap="butt"/><path d="M11 29a35 35 1 0 1 23 0M12.5 31.5h20M11.5 34.5a35 35 1 0 0 22 0M10.5 37.5a35 35 1 0 0 24 0" fill="none" stroke="#fff"/></g></svg>`,
    bK: `<svg viewBox="0 0 45 45"><g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#1e293b" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#1e293b"/><path d="M20 8h5" stroke-linejoin="miter"/><path d="M32 29.5s8.5-4 6.03-9.65C34.15 14 25 18 22.5 24.5l.01 2.1-.01-2.1C20 18 9.906 14 6.997 19.85c-2.497 5.65 4.853 9 4.853 9M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" stroke="#fff"/></g></svg>`
  };

  const CHESS_OPENINGS = [
    { moves: "e4", eco: "B00", name: "King's Pawn Game" },
    { moves: "e4 e5", eco: "C20", name: "King's Pawn Game: Open Game" },
    { moves: "e4 e5 Nf3", eco: "C40", name: "King's Knight Opening" },
    { moves: "e4 e5 Nf3 Nc6", eco: "C44", name: "King's Knight: Normal Variation" },
    { moves: "e4 e5 Nf3 Nc6 Bb5", eco: "C60", name: "Ruy Lopez (Spanish Game)" },
    { moves: "e4 e5 Nf3 Nc6 Bb5 a6", eco: "C68", name: "Ruy Lopez: Morphy Defense" },
    { moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O", eco: "C84", name: "Ruy Lopez: Closed Defense" },
    { moves: "e4 e5 Nf3 Nc6 Bb5 Nf6", eco: "C65", name: "Ruy Lopez: Berlin Defense" },
    { moves: "e4 e5 Nf3 Nc6 Bc4", eco: "C50", name: "Italian Game" },
    { moves: "e4 e5 Nf3 Nc6 Bc4 Bc5", eco: "C50", name: "Italian Game: Giuoco Piano" },
    { moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 b4", eco: "C51", name: "Evans Gambit" },
    { moves: "e4 e5 Nf3 Nc6 Bc4 Nf6", eco: "C55", name: "Italian Game: Two Knights Defense" },
    { moves: "e4 e5 Nf3 Nc6 d4", eco: "C44", name: "Scotch Game" },
    { moves: "e4 e5 Nf3 Nc6 d4 exd4 Nxd4", eco: "C45", name: "Scotch Game: Classical" },
    { moves: "e4 e5 Nf3 Nc6 Nc3 Nf6", eco: "C46", name: "Four Knights Game" },
    { moves: "e4 e5 Nf3 Nf6", eco: "C42", name: "Petrov's Defense (Russian Game)" },
    { moves: "e4 e5 Nf3 d6", eco: "C41", name: "Philidor Defense" },
    { moves: "e4 e5 f4", eco: "C30", name: "King's Gambit" },
    { moves: "e4 e5 f4 exf4", eco: "C33", name: "King's Gambit Accepted" },
    { moves: "e4 e5 f4 Bc5", eco: "C30", name: "King's Gambit Declined: Classical" },
    { moves: "e4 e5 Bc4", eco: "C23", name: "Bishop's Opening" },
    { moves: "e4 e5 Nc3", eco: "C25", name: "Vienna Game" },
    { moves: "e4 c5", eco: "B20", name: "Sicilian Defense" },
    { moves: "e4 c5 Nf3", eco: "B27", name: "Sicilian Defense: Open" },
    { moves: "e4 c5 Nf3 d6", eco: "B50", name: "Sicilian Defense: Modern Variations" },
    { moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6", eco: "B90", name: "Sicilian Defense: Najdorf Variation" },
    { moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6", eco: "B70", name: "Sicilian Defense: Dragon Variation" },
    { moves: "e4 c5 Nf3 Nc6", eco: "B30", name: "Sicilian Defense: Old Sicilian" },
    { moves: "e4 c5 Nf3 Nc6 Bb5", eco: "B30", name: "Sicilian: Rossolimo Variation" },
    { moves: "e4 c5 Nf3 e6", eco: "B40", name: "Sicilian Defense: French Variation" },
    { moves: "e4 c5 c3", eco: "B22", name: "Sicilian Defense: Alapin Variation" },
    { moves: "e4 c5 Nc3", eco: "B23", name: "Sicilian Defense: Closed" },
    { moves: "e4 e6", eco: "C00", name: "French Defense" },
    { moves: "e4 e6 d4 d5", eco: "C01", name: "French Defense: Normal" },
    { moves: "e4 e6 d4 d5 Nc3", eco: "C03", name: "French Defense: Paulsen / Classical" },
    { moves: "e4 e6 d4 d5 Nd2", eco: "C03", name: "French Defense: Tarrasch Variation" },
    { moves: "e4 e6 d4 d5 e5", eco: "C02", name: "French Defense: Advance Variation" },
    { moves: "e4 e6 d4 d5 exd5", eco: "C01", name: "French Defense: Exchange Variation" },
    { moves: "e4 c6", eco: "B10", name: "Caro-Kann Defense" },
    { moves: "e4 c6 d4 d5", eco: "B12", name: "Caro-Kann Defense: Main Line" },
    { moves: "e4 c6 d4 d5 Nc3", eco: "B15", name: "Caro-Kann: Classical / Tartakower" },
    { moves: "e4 c6 d4 d5 e5", eco: "B12", name: "Caro-Kann: Advance Variation" },
    { moves: "e4 d5", eco: "B01", name: "Scandinavian Defense" },
    { moves: "e4 d5 exd5 Qxd5", eco: "B01", name: "Scandinavian Defense: Mieses-Kotroc" },
    { moves: "e4 d6", eco: "B07", name: "Pirc Defense" },
    { moves: "e4 g6", eco: "B06", name: "Modern Defense" },
    { moves: "e4 Nf6", eco: "B02", name: "Alekhine's Defense" },
    { moves: "d4", eco: "A40", name: "Queen's Pawn Game" },
    { moves: "d4 d5", eco: "D00", name: "Closed Game" },
    { moves: "d4 d5 c4", eco: "D06", name: "Queen's Gambit" },
    { moves: "d4 d5 c4 dxc4", eco: "D20", name: "Queen's Gambit Accepted (QGA)" },
    { moves: "d4 d5 c4 e6", eco: "D30", name: "Queen's Gambit Declined (QGD)" },
    { moves: "d4 d5 c4 c6", eco: "D10", name: "Slav Defense" },
    { moves: "d4 d5 c4 e5", eco: "D08", name: "Albin Countergambit" },
    { moves: "d4 d5 Bf4", eco: "D00", name: "London System" },
    { moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Bf4", eco: "D02", name: "London System (vs King's Indian)" },
    { moves: "d4 Nf6 Bf4", eco: "A45", name: "London System" },
    { moves: "d4 d5 Nf3 Nf6 Bf4", eco: "D02", name: "London System" },
    { moves: "d4 Nf6", eco: "A45", name: "Indian Defense" },
    { moves: "d4 Nf6 c4", eco: "A50", name: "Indian Game" },
    { moves: "d4 Nf6 c4 e6", eco: "E00", name: "Indian Defense: East Indian" },
    { moves: "d4 Nf6 c4 e6 Nc3 Bb4", eco: "E20", name: "Nimzo-Indian Defense" },
    { moves: "d4 Nf6 c4 e6 Nf3 b6", eco: "E12", name: "Queen's Indian Defense" },
    { moves: "d4 Nf6 c4 e6 g3", eco: "E01", name: "Catalan Opening" },
    { moves: "d4 Nf6 c4 g6", eco: "E60", name: "King's Indian Defense" },
    { moves: "d4 Nf6 c4 g6 Nc3 Bg7", eco: "E61", name: "King's Indian Defense: Normal" },
    { moves: "d4 Nf6 c4 g6 Nc3 d5", eco: "D80", name: "Grünfeld Defense" },
    { moves: "d4 Nf6 c4 c5", eco: "A56", name: "Benoni Defense" },
    { moves: "d4 Nf6 c4 c5 d5 b5", eco: "A57", name: "Benko Gambit" },
    { moves: "d4 f5", eco: "A80", name: "Dutch Defense" },
    { moves: "c4", eco: "A10", name: "English Opening" },
    { moves: "c4 e5", eco: "A20", name: "English Opening: Reversed Sicilian" },
    { moves: "c4 c5", eco: "A30", name: "English Opening: Symmetrical" },
    { moves: "c4 Nf6", eco: "A15", name: "English Opening: Anglo-Indian" },
    { moves: "Nf3", eco: "A04", name: "Réti Opening" },
    { moves: "Nf3 d5 c4", eco: "A09", name: "Réti Opening: Advance" },
    { moves: "Nf3 d5 g3", eco: "A07", name: "King's Indian Attack" },
    { moves: "f4", eco: "A02", name: "Bird's Opening" },
    { moves: "b3", eco: "A01", name: "Nimzowitsch-Larsen Attack" },
    { moves: "g3", eco: "A00", name: "Hungarian / Benko Opening" }
  ];

  function loadScriptOnce(src, globalCheck) {
    return new Promise((resolve, reject) => {
      if (globalCheck()) {
        resolve();
        return;
      }
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        existing.addEventListener('load', () => resolve());
        existing.addEventListener('error', () => reject(new Error('Failed to load ' + src)));
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Failed to load ' + src));
      document.head.appendChild(s);
    });
  }

  class SoundEffects {
    constructor() {
      this.enabled = true;
      this.synth = null;
      this.audioCtx = null;
    }
    init() {
      if (!this.synth && typeof window.Tone !== 'undefined') {
        try {
          this.synth = new window.Tone.PolySynth(window.Tone.Synth, {
            oscillator: { type: 'triangle' },
            envelope: { attack: 0.005, decay: 0.1, sustain: 0, release: 0.1 }
          }).toDestination();
          this.synth.volume.value = -8;
        } catch (e) {}
      }
    }
    fallbackBeep(freqs, dur) {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!this.audioCtx) this.audioCtx = new Ctx();
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
        const now = this.audioCtx.currentTime;
        freqs.forEach((f, idx) => {
          const osc = this.audioCtx.createOscillator();
          const gain = this.audioCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, now + idx * 0.04);
          gain.gain.setValueAtTime(0.08, now + idx * 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.04 + dur);
          osc.connect(gain);
          gain.connect(this.audioCtx.destination);
          osc.start(now + idx * 0.04);
          osc.stop(now + idx * 0.04 + dur);
        });
      } catch (e) {}
    }
    play(type) {
      if (!this.enabled) return;
      try {
        if (typeof window.Tone !== 'undefined') {
          if (window.Tone.context.state !== 'running') window.Tone.start();
          this.init();
          if (this.synth) {
            switch (type) {
              case 'move': this.synth.triggerAttackRelease('C4', '32n'); return;
              case 'capture': this.synth.triggerAttackRelease(['E3', 'C3'], '16n'); return;
              case 'castle': this.synth.triggerAttackRelease(['C4', 'G4'], '16n'); return;
              case 'check': this.synth.triggerAttackRelease(['A4', 'E5'], '16n'); return;
              case 'gameOver': this.synth.triggerAttackRelease(['C4', 'E4', 'G4', 'C5'], '4n'); return;
            }
          }
        }
      } catch (e) {}
      switch (type) {
        case 'move': this.fallbackBeep([261.6], 0.08); break;
        case 'capture': this.fallbackBeep([164.8, 130.8], 0.14); break;
        case 'castle': this.fallbackBeep([261.6, 392.0], 0.14); break;
        case 'check': this.fallbackBeep([440.0, 659.3], 0.16); break;
        case 'gameOver': this.fallbackBeep([261.6, 329.6, 392.0, 523.3], 0.35); break;
      }
    }
  }

  class ChessAI {
    constructor() {
      this.pieceValues = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
      this.pst = {
        p: [
          [0, 0, 0, 0, 0, 0, 0, 0],
          [50, 50, 50, 50, 50, 50, 50, 50],
          [10, 10, 20, 30, 30, 20, 10, 10],
          [5, 5, 10, 25, 25, 10, 5, 5],
          [0, 0, 0, 20, 20, 0, 0, 0],
          [5, -5, -10, 0, 0, -10, -5, 5],
          [5, 10, 10, -20, -20, 10, 10, 5],
          [0, 0, 0, 0, 0, 0, 0, 0]
        ],
        n: [
          [-50, -40, -30, -30, -30, -30, -40, -50],
          [-40, -20, 0, 0, 0, 0, -20, -40],
          [-30, 0, 10, 15, 15, 10, 0, -30],
          [-30, 5, 15, 20, 20, 15, 5, -30],
          [-30, 0, 15, 20, 20, 15, 0, -30],
          [-30, 5, 10, 15, 15, 10, 5, -30],
          [-40, -20, 0, 5, 5, 0, -20, -40],
          [-50, -40, -30, -30, -30, -30, -40, -50]
        ],
        b: [
          [-20, -10, -10, -10, -10, -10, -10, -20],
          [-10, 0, 0, 0, 0, 0, 0, -10],
          [-10, 0, 5, 10, 10, 5, 0, -10],
          [-10, 5, 5, 10, 10, 5, 5, -10],
          [-10, 0, 10, 10, 10, 10, 0, -10],
          [-10, 10, 10, 10, 10, 10, 10, -10],
          [-10, 5, 0, 0, 0, 0, 5, -10],
          [-20, -10, -10, -10, -10, -10, -10, -20]
        ],
        r: [
          [0, 0, 0, 0, 0, 0, 0, 0],
          [5, 10, 10, 10, 10, 10, 10, 5],
          [-5, 0, 0, 0, 0, 0, 0, -5],
          [-5, 0, 0, 0, 0, 0, 0, -5],
          [-5, 0, 0, 0, 0, 0, 0, -5],
          [-5, 0, 0, 0, 0, 0, 0, -5],
          [-5, 0, 0, 0, 0, 0, 0, -5],
          [0, 0, 0, 5, 5, 0, 0, 0]
        ],
        q: [
          [-20, -10, -10, -5, -5, -10, -10, -20],
          [-10, 0, 0, 0, 0, 0, 0, -10],
          [-10, 0, 5, 5, 5, 5, 0, -10],
          [-5, 0, 5, 5, 5, 5, 0, -5],
          [0, 0, 5, 5, 5, 5, 0, -5],
          [-10, 5, 5, 5, 5, 5, 0, -10],
          [-10, 0, 5, 0, 0, 0, 0, -10],
          [-20, -10, -10, -5, -5, -10, -10, -20]
        ],
        k: [
          [-30, -40, -40, -50, -50, -40, -40, -30],
          [-30, -40, -40, -50, -50, -40, -40, -30],
          [-30, -40, -40, -50, -50, -40, -40, -30],
          [-30, -40, -40, -50, -50, -40, -40, -30],
          [-20, -30, -30, -40, -40, -30, -30, -20],
          [-10, -20, -20, -20, -20, -20, -20, -10],
          [20, 20, 0, 0, 0, 0, 20, 20],
          [20, 30, 10, 0, 0, 10, 30, 20]
        ]
      };
    }

    evaluateBoard(chessInstance) {
      if (chessInstance.in_checkmate()) {
        return chessInstance.turn() === 'w' ? -99999 : 99999;
      }
      if (chessInstance.in_draw() || chessInstance.in_stalemate() || chessInstance.in_threefold_repetition()) {
        return 0;
      }
      const board = chessInstance.board();
      let totalEvaluation = 0;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const piece = board[r][c];
          if (piece) {
            const val = this.pieceValues[piece.type];
            const pstVal = piece.color === 'w'
              ? this.pst[piece.type][r][c]
              : this.pst[piece.type][7 - r][c];
            totalEvaluation += (piece.color === 'w' ? (val + pstVal) : -(val + pstVal));
          }
        }
      }
      return totalEvaluation;
    }

    orderMoves(moves) {
      return moves.sort((a, b) => {
        let scoreA = 0, scoreB = 0;
        if (a.captured) scoreA += 10 * this.pieceValues[a.captured] - this.pieceValues[a.piece];
        if (b.captured) scoreB += 10 * this.pieceValues[b.captured] - this.pieceValues[b.piece];
        if (a.promotion) scoreA += this.pieceValues[a.promotion];
        if (b.promotion) scoreB += this.pieceValues[b.promotion];
        return scoreB - scoreA;
      });
    }

    minimax(chessInstance, depth, alpha, beta, isMaximizing) {
      if (depth === 0 || chessInstance.game_over()) {
        return this.evaluateBoard(chessInstance);
      }
      const moves = this.orderMoves(chessInstance.moves({ verbose: true }));
      if (isMaximizing) {
        let maxEval = -Infinity;
        for (let i = 0; i < moves.length; i++) {
          chessInstance.move(moves[i]);
          const ev = this.minimax(chessInstance, depth - 1, alpha, beta, false);
          chessInstance.undo();
          maxEval = Math.max(maxEval, ev);
          alpha = Math.max(alpha, ev);
          if (beta <= alpha) break;
        }
        return maxEval;
      } else {
        let minEval = Infinity;
        for (let i = 0; i < moves.length; i++) {
          chessInstance.move(moves[i]);
          const ev = this.minimax(chessInstance, depth - 1, alpha, beta, true);
          chessInstance.undo();
          minEval = Math.min(minEval, ev);
          beta = Math.min(beta, ev);
          if (beta <= alpha) break;
        }
        return minEval;
      }
    }

    getBestMove(chessInstance, difficulty) {
      const moves = chessInstance.moves({ verbose: true });
      if (moves.length === 0) return null;

      if (difficulty === 1 && Math.random() < 0.65) {
        return moves[Math.floor(Math.random() * moves.length)];
      }

      const depth = difficulty === 1 ? 1 : (difficulty === 2 ? 2 : 3);
      const isMaximizing = chessInstance.turn() === 'w';
      let bestMove = null;
      let bestValue = isMaximizing ? -Infinity : Infinity;
      const orderedMoves = this.orderMoves(moves);

      for (let i = 0; i < orderedMoves.length; i++) {
        const move = orderedMoves[i];
        chessInstance.move(move);
        const jitter = (Math.random() - 0.5) * 8;
        const boardValue = this.minimax(chessInstance, depth - 1, -Infinity, Infinity, !isMaximizing) + jitter;
        chessInstance.undo();

        if (isMaximizing) {
          if (boardValue > bestValue) {
            bestValue = boardValue;
            bestMove = move;
          }
        } else {
          if (boardValue < bestValue) {
            bestValue = boardValue;
            bestMove = move;
          }
        }
      }
      return bestMove || moves[0];
    }
  }

  function injectStyles() {
    if (document.getElementById('gm-chess-lab-styles')) return;
    const style = document.createElement('style');
    style.id = 'gm-chess-lab-styles';
    style.textContent = `
      .gm-chess-root {
        background: radial-gradient(circle at top, #131c31 0%, #0b1120 75%);
        border: 1px solid #1e293b;
        border-radius: 20px;
        padding: 20px;
        color: #f8fafc;
        user-select: none;
        box-shadow: 0 24px 60px rgba(0,0,0,0.55);
        position: relative;
      }
      .gm-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 18px;
        padding-bottom: 14px;
        border-bottom: 1px solid #1e293b;
      }
      .gm-brand {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .gm-brand-icon {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        background: linear-gradient(135deg, #10b981, #0f766e);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.45rem;
        box-shadow: 0 8px 20px rgba(16, 185, 129, 0.3);
      }
      .gm-title {
        margin: 0;
        font-family: Georgia, "Playfair Display", serif;
        font-size: 1.55rem;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: #ffffff;
      }
      .gm-subtitle {
        margin: 2px 0 0;
        font-size: 0.76rem;
        color: #94a3b8;
      }
      .gm-top-controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .gm-select, .gm-btn {
        background: #1e293b;
        border: 1px solid #334155;
        color: #f8fafc;
        border-radius: 10px;
        padding: 8px 12px;
        font-size: 0.82rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .gm-btn:hover, .gm-select:hover {
        border-color: #10b981;
        background: #263348;
      }
      .gm-btn:active {
        transform: translateY(1px);
      }
      .gm-btn-primary {
        background: linear-gradient(135deg, #10b981, #0d9488);
        border: 1px solid #34d399;
        color: #fff;
        font-weight: 700;
      }
      .gm-btn-primary:hover {
        background: linear-gradient(135deg, #059669, #0f766e);
      }
      .gm-arena {
        display: grid;
        grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.95fr);
        gap: 22px;
        align-items: start;
      }
      @media (max-width: 900px) {
        .gm-arena {
          grid-template-columns: 1fr;
        }
      }
      .gm-board-col {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 100%;
      }
      .gm-player-bar {
        width: 100%;
        max-width: 500px;
        background: rgba(30, 41, 59, 0.88);
        border: 1px solid rgba(51, 65, 85, 0.9);
        border-radius: 12px;
        padding: 9px 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.25);
      }
      .gm-player-bar.top { margin-bottom: 10px; }
      .gm-player-bar.bottom { margin-top: 10px; }
      .gm-player-left {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .gm-avatar {
        width: 36px;
        height: 36px;
        border-radius: 9px;
        background: #334155;
        border: 1px solid #475569;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.05rem;
        flex-shrink: 0;
      }
      .gm-avatar.you {
        background: rgba(16, 185, 129, 0.18);
        border-color: rgba(16, 185, 129, 0.45);
      }
      .gm-player-name {
        font-weight: 700;
        font-size: 0.9rem;
        color: #f1f5f9;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .gm-thinking-pill {
        display: inline-block;
        margin-left: 6px;
        font-size: 0.68rem;
        font-weight: 700;
        background: rgba(16, 185, 129, 0.2);
        color: #6ee7b7;
        border: 1px solid rgba(16, 185, 129, 0.4);
        padding: 1px 7px;
        border-radius: 999px;
        animation: gmPulse 1.2s infinite;
      }
      @keyframes gmPulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.45; }
      }
      .gm-captured-row {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 2px;
        min-height: 18px;
        margin-top: 2px;
        font-size: 0.75rem;
      }
      .gm-cap-piece {
        width: 16px;
        height: 16px;
        display: inline-flex;
      }
      .gm-clock {
        background: #0f172a;
        border: 1px solid #334155;
        padding: 6px 12px;
        border-radius: 9px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 1.05rem;
        font-weight: 800;
        color: #94a3b8;
        flex-shrink: 0;
      }
      .gm-clock.active {
        border-color: #10b981;
        color: #ffffff;
        box-shadow: 0 0 12px rgba(16, 185, 129, 0.25);
      }
      .gm-board {
        aspect-ratio: 1 / 1;
        width: 100%;
        max-width: 500px;
        display: grid;
        grid-template-columns: repeat(8, 1fr);
        grid-template-rows: repeat(8, 1fr);
        border: 6px solid #1e293b;
        border-radius: 14px;
        overflow: hidden;
        box-shadow: 0 22px 45px rgba(0, 0, 0, 0.65);
      }
      .gm-square {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: background-color 0.12s ease;
      }
      .theme-emerald .gm-square.light { background-color: #eeeed2; }
      .theme-emerald .gm-square.dark  { background-color: #769656; }
      .theme-wood .gm-square.light    { background-color: #f0d9b5; }
      .theme-wood .gm-square.dark     { background-color: #b58863; }
      .theme-slate .gm-square.light   { background-color: #cbd5e1; }
      .theme-slate .gm-square.dark    { background-color: #475569; }

      .gm-square.selected {
        background-color: rgba(246, 246, 105, 0.82) !important;
      }
      .gm-square.last-move {
        background-color: rgba(246, 246, 105, 0.46) !important;
      }
      .gm-square.in-check {
        background: radial-gradient(circle, rgba(239, 68, 68, 0.92) 0%, rgba(185, 28, 28, 0.85) 100%) !important;
      }
      .gm-legal-dot {
        width: 30%;
        height: 30%;
        background-color: rgba(0, 0, 0, 0.24);
        border-radius: 50%;
        pointer-events: none;
      }
      .gm-legal-capture {
        position: absolute;
        width: 84%;
        height: 84%;
        border: 5px solid rgba(0, 0, 0, 0.24);
        border-radius: 50%;
        pointer-events: none;
      }
      .gm-legal-stalemate-dot {
        width: 34%;
        height: 34%;
        background-color: rgba(249, 115, 22, 0.9);
        border: 2px solid #fff;
        border-radius: 50%;
        pointer-events: none;
        box-shadow: 0 0 8px rgba(249, 115, 22, 0.85);
      }
      .gm-legal-stalemate-capture {
        position: absolute;
        width: 84%;
        height: 84%;
        border: 5px solid rgba(249, 115, 22, 0.9);
        border-radius: 50%;
        pointer-events: none;
      }
      .gm-stalemate-badge {
        position: absolute;
        top: 2px;
        right: 2px;
        background-color: #ea580c;
        color: #fff;
        font-size: 0.52rem;
        font-weight: 800;
        padding: 1px 4px;
        border-radius: 4px;
        z-index: 20;
        pointer-events: none;
        box-shadow: 0 1px 3px rgba(0,0,0,0.5);
      }
      .gm-piece {
        width: 84%;
        height: 84%;
        z-index: 10;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.14s cubic-bezier(0.2, 0, 0, 1);
        filter: drop-shadow(0 3px 3px rgba(0,0,0,0.35));
        pointer-events: none;
      }
      .gm-piece svg {
        width: 100%;
        height: 100%;
      }
      .gm-square:hover .gm-piece {
        transform: scale(1.06);
      }
      .gm-coord-rank {
        position: absolute;
        top: 2px;
        left: 4px;
        font-size: 0.62rem;
        font-weight: 800;
        pointer-events: none;
        opacity: 0.82;
      }
      .gm-coord-file {
        position: absolute;
        bottom: 1px;
        right: 4px;
        font-size: 0.62rem;
        font-weight: 800;
        pointer-events: none;
        opacity: 0.82;
      }
      .gm-square.light .gm-coord-rank, .gm-square.light .gm-coord-file { color: #334155; }
      .gm-square.dark .gm-coord-rank, .gm-square.dark .gm-coord-file   { color: #f8fafc; }

      .gm-move-badge {
        position: absolute;
        top: 2px;
        right: 2px;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        font-size: 0.62rem;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 30;
        pointer-events: none;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.65);
        border: 1.5px solid #0f172a;
        animation: gmBadgePop 0.24s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      }
      @keyframes gmBadgePop {
        0% { transform: scale(0); }
        100% { transform: scale(1); }
      }
      .gm-badge-brilliant  { background: #06b6d4; color: #ffffff; }
      .gm-badge-great      { background: #3b82f6; color: #ffffff; }
      .gm-badge-inaccuracy { background: #eab308; color: #0f172a; }
      .gm-badge-mistake    { background: #f97316; color: #ffffff; }
      .gm-badge-blunder    { background: #ef4444; color: #ffffff; }

      .gm-actions-row {
        width: 100%;
        max-width: 500px;
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 8px;
        margin-top: 12px;
      }
      .gm-action-btn {
        background: #1e293b;
        border: 1px solid #334155;
        color: #e2e8f0;
        padding: 9px 8px;
        border-radius: 10px;
        font-size: 0.8rem;
        font-weight: 600;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        transition: all 0.14s ease;
      }
      .gm-action-btn:hover { background: #293548; border-color: #64748b; }
      .gm-action-btn.hint { color: #fbbf24; }
      .gm-action-btn.resign { color: #f87171; }
      .gm-action-btn.resign:hover { background: rgba(127, 29, 29, 0.45); border-color: #991b1b; }

      .gm-side-col {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .gm-panel {
        background: rgba(30, 41, 59, 0.85);
        border: 1px solid #334155;
        border-radius: 14px;
        padding: 16px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
      }
      .gm-panel-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
      }
      .gm-label-xs {
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #94a3b8;
      }
      .gm-mode-pill {
        font-size: 0.72rem;
        font-weight: 700;
        background: rgba(99, 102, 241, 0.2);
        color: #c7d2fe;
        border: 1px solid rgba(99, 102, 241, 0.38);
        padding: 2px 9px;
        border-radius: 999px;
      }
      .gm-status-line {
        font-size: 1.08rem;
        font-weight: 800;
        color: #ffffff;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .gm-turn-dot {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        display: inline-block;
      }
      .gm-eval-wrap {
        margin-top: 12px;
      }
      .gm-eval-head {
        display: flex;
        justify-content: space-between;
        font-size: 0.74rem;
        color: #94a3b8;
        margin-bottom: 5px;
      }
      .gm-eval-track {
        width: 100%;
        height: 10px;
        background: #020617;
        border: 1px solid #334155;
        border-radius: 999px;
        overflow: hidden;
      }
      .gm-eval-fill {
        height: 100%;
        background: #f1f5f9;
        transition: width 0.3s ease;
      }
      .gm-opening-row {
        margin-top: 12px;
        padding-top: 10px;
        border-top: 1px solid rgba(51, 65, 85, 0.8);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 0.76rem;
      }
      .gm-history-box {
        height: 295px;
        overflow-y: auto;
        padding-right: 4px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 0.82rem;
      }
      .gm-move-row {
        display: grid;
        grid-template-columns: 38px 1fr 1fr;
        align-items: center;
        padding: 5px 8px;
        border-radius: 7px;
      }
      .gm-move-row:hover { background: rgba(51, 65, 85, 0.45); }
      .gm-move-row.latest { background: rgba(51, 65, 85, 0.32); }
      .gm-rules-bar {
        background: rgba(15, 23, 42, 0.75);
        border: 1px solid #1e293b;
        border-radius: 12px;
        padding: 10px 12px;
        font-size: 0.73rem;
        color: #94a3b8;
        display: flex;
        flex-wrap: wrap;
        gap: 10px 14px;
        justify-content: center;
      }

      /* Modals inside Chess Lab */
      .gm-modal-overlay {
        position: fixed;
        inset: 0;
        background: rgba(2, 6, 23, 0.82);
        backdrop-filter: blur(6px);
        z-index: 90;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .gm-modal-overlay.open {
        display: flex;
      }
      .gm-modal-card {
        background: #1e293b;
        border: 1px solid #475569;
        border-radius: 18px;
        padding: 22px;
        max-width: 420px;
        width: 100%;
        box-shadow: 0 25px 60px rgba(0, 0, 0, 0.7);
      }
      .gm-opt-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
      .gm-opt-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
      .gm-opt-grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
      .gm-pill-opt {
        background: #334155;
        border: 1px solid #475569;
        color: #cbd5e1;
        padding: 9px 10px;
        border-radius: 10px;
        font-size: 0.8rem;
        font-weight: 700;
        cursor: pointer;
        text-align: center;
      }
      .gm-pill-opt.active {
        background: #059669;
        border-color: #34d399;
        color: #ffffff;
      }
      .gm-promo-choice {
        background: #334155;
        border: 1px solid #64748b;
        border-radius: 12px;
        padding: 8px;
        cursor: pointer;
        aspect-ratio: 1 / 1;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .gm-promo-choice:hover {
        background: #059669;
        border-color: #6ee7b7;
      }
      .gm-toast {
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #0f172a;
        border: 1px solid rgba(16, 185, 129, 0.55);
        color: #f8fafc;
        padding: 10px 16px;
        border-radius: 12px;
        font-size: 0.83rem;
        font-weight: 600;
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5);
        z-index: 100;
        opacity: 0;
        transform: translateY(16px);
        pointer-events: none;
        transition: all 0.25s ease;
      }
      .gm-toast.show {
        opacity: 1;
        transform: translateY(0);
      }
    `;
    document.head.appendChild(style);
  }

  class GrandmasterChessController {
    constructor(host) {
      this.host = host;
      this.game = new window.Chess();
      this.ai = new ChessAI();
      this.sfx = new SoundEffects();

      this.mode = 'ai';
      this.difficulty = 2;
      this.playerColor = 'w';
      this.boardOrientation = 'w';
      this.timeLimit = 600;
      this.boardTheme = 'theme-emerald';

      this.selectedSquare = null;
      this.legalMovesForSelected = [];
      this.lastMove = null;
      this.hintMove = null;
      this.pendingPromotion = null;
      this.isAiThinking = false;
      this.gameOver = false;
      this.moveAnnotations = [];

      this.whiteTime = 600;
      this.blackTime = 600;
      this.timerInterval = null;
      this.toastTimeout = null;

      this.tempSettings = { mode: 'ai', diff: 2, color: 'w' };

      this.renderShell();
      this.cacheElements();
      this.bindEvents();
      this.startNewGame();
    }

    renderShell() {
      this.host.innerHTML = `
        <div class="gm-chess-root" id="gmChessRoot">
          <div class="gm-header">
            <div class="gm-brand">
              <div class="gm-brand-icon">♞</div>
              <div>
                <h2 class="gm-title">Grandmaster Chess</h2>
                <p class="gm-subtitle">Full Rules &bull; Minimax Alpha-Beta AI &bull; ECO Opening Book &bull; Move Analysis</p>
              </div>
            </div>
            <div class="gm-top-controls">
              <select id="gmThemeSelect" class="gm-select" title="Board Theme">
                <option value="theme-emerald">Emerald Board</option>
                <option value="theme-wood">Classic Wood</option>
                <option value="theme-slate">Modern Slate</option>
              </select>
              <button id="gmSoundToggle" class="gm-btn" title="Toggle Sound Effects">🔊 Sound On</button>
              <button id="gmSettingsBtn" class="gm-btn gm-btn-primary">＋ New Game</button>
            </div>
          </div>

          <div class="gm-arena">
            <!-- Left Column: Player Bars + Board + Controls -->
            <div class="gm-board-col">
              <div class="gm-player-bar top">
                <div class="gm-player-left">
                  <div id="gmTopAvatar" class="gm-avatar">🤖</div>
                  <div style="min-width:0;">
                    <div style="display:flex; align-items:center;">
                      <span id="gmTopName" class="gm-player-name">Grandmaster Bot (Medium)</span>
                      <span id="gmAiThinking" class="gm-thinking-pill" style="display:none;">Thinking...</span>
                    </div>
                    <div id="gmTopCaptured" class="gm-captured-row"></div>
                  </div>
                </div>
                <div id="gmTopClock" class="gm-clock">10:00</div>
              </div>

              <div id="gmBoard" class="gm-board theme-emerald"></div>

              <div class="gm-player-bar bottom">
                <div class="gm-player-left">
                  <div id="gmBottomAvatar" class="gm-avatar you">👤</div>
                  <div style="min-width:0;">
                    <div class="gm-player-name" id="gmBottomName">You (White)</div>
                    <div id="gmBottomCaptured" class="gm-captured-row"></div>
                  </div>
                </div>
                <div id="gmBottomClock" class="gm-clock active">10:00</div>
              </div>

              <div class="gm-actions-row">
                <button id="gmFlipBtn" class="gm-action-btn">🔄 Flip</button>
                <button id="gmUndoBtn" class="gm-action-btn">↩️ Undo</button>
                <button id="gmHintBtn" class="gm-action-btn hint">💡 Hint</button>
                <button id="gmResignBtn" class="gm-action-btn resign">🏳️ Resign</button>
              </div>
            </div>

            <!-- Right Column: Match Status, Eval, Opening Book, PGN History -->
            <div class="gm-side-col">
              <div class="gm-panel">
                <div class="gm-panel-top">
                  <span class="gm-label-xs">Match Status</span>
                  <span id="gmModeBadge" class="gm-mode-pill">vs AI (Medium)</span>
                </div>
                <div id="gmStatusText" class="gm-status-line">
                  <span class="gm-turn-dot" style="background:#fff;"></span> White to move
                </div>

                <div class="gm-eval-wrap">
                  <div class="gm-eval-head">
                    <span>Material &amp; Positional Eval</span>
                    <span id="gmEvalScore" style="font-family:monospace; font-weight:700; color:#e2e8f0;">0.0</span>
                  </div>
                  <div class="gm-eval-track">
                    <div id="gmEvalBarWhite" class="gm-eval-fill" style="width:50%;"></div>
                  </div>
                </div>

                <div class="gm-opening-row">
                  <span style="color:#94a3b8; font-weight:600; flex-shrink:0;">📖 Opening:</span>
                  <span id="gmOpeningName" style="color:#6ee7b7; font-weight:700; text-align:right; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="Starting Position">
                    Starting Position
                  </span>
                </div>
              </div>

              <div class="gm-panel" style="display:flex; flex-direction:column;">
                <div class="gm-panel-top" style="padding-bottom:8px; border-bottom:1px solid #334155;">
                  <span style="font-size:0.84rem; font-weight:700; color:#e2e8f0;">📜 Move History (PGN)</span>
                  <button id="gmCopyPgnBtn" class="gm-btn" style="padding:4px 9px; font-size:0.74rem;">Copy PGN</button>
                </div>
                <div id="gmMoveHistory" class="gm-history-box">
                  <div style="color:#64748b; text-align:center; font-style:italic; margin-top:40px; font-size:0.78rem;">
                    No moves played yet. Make your first move!
                  </div>
                </div>
              </div>

              <div class="gm-rules-bar">
                <span><strong style="color:#34d399;">✓</strong> Castling</span>
                <span><strong style="color:#34d399;">✓</strong> En Passant</span>
                <span><strong style="color:#34d399;">✓</strong> Promotion</span>
                <span><strong style="color:#34d399;">✓</strong> 3-Fold Repetition</span>
                <span><strong style="color:#34d399;">✓</strong> 50-Move Rule</span>
              </div>
            </div>
          </div>

          <!-- Promotion Modal -->
          <div id="gmPromotionModal" class="gm-modal-overlay">
            <div class="gm-modal-card" style="max-width:340px; text-align:center;">
              <h3 style="margin:0 0 4px; font-family:Georgia, serif; font-size:1.3rem;">Pawn Promotion</h3>
              <p style="margin:0 0 14px; font-size:0.78rem; color:#94a3b8;">Choose a piece to promote your pawn into:</p>
              <div id="gmPromotionChoices" class="gm-opt-grid-4"></div>
            </div>
          </div>

          <!-- New Match Setup Modal -->
          <div id="gmSettingsModal" class="gm-modal-overlay">
            <div class="gm-modal-card">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
                <h3 style="margin:0; font-family:Georgia, serif; font-size:1.4rem;">New Match Setup</h3>
                <button id="gmCloseSettingsBtn" style="background:none; border:none; color:#94a3b8; font-size:1.3rem; cursor:pointer;">&times;</button>
              </div>

              <div style="display:flex; flex-direction:column; gap:14px;">
                <div>
                  <div class="gm-label-xs" style="margin-bottom:6px;">Game Mode</div>
                  <div class="gm-opt-grid-2">
                    <button type="button" data-mode="ai" class="gm-pill-opt active gm-mode-opt">🤖 vs Computer</button>
                    <button type="button" data-mode="pvp" class="gm-pill-opt gm-mode-opt">👥 Pass &amp; Play</button>
                  </div>
                </div>

                <div id="gmAiOptions" style="display:flex; flex-direction:column; gap:14px;">
                  <div>
                    <div class="gm-label-xs" style="margin-bottom:6px;">Computer Difficulty</div>
                    <div class="gm-opt-grid-3">
                      <button type="button" data-diff="1" class="gm-pill-opt gm-diff-opt">Easy</button>
                      <button type="button" data-diff="2" class="gm-pill-opt active gm-diff-opt">Medium</button>
                      <button type="button" data-diff="3" class="gm-pill-opt gm-diff-opt">Hard</button>
                    </div>
                  </div>
                  <div>
                    <div class="gm-label-xs" style="margin-bottom:6px;">Play As</div>
                    <div class="gm-opt-grid-3">
                      <button type="button" data-color="w" class="gm-pill-opt active gm-color-opt">White</button>
                      <button type="button" data-color="b" class="gm-pill-opt gm-color-opt">Black</button>
                      <button type="button" data-color="random" class="gm-pill-opt gm-color-opt">Random</button>
                    </div>
                  </div>
                </div>

                <div>
                  <div class="gm-label-xs" style="margin-bottom:6px;">Time Control</div>
                  <select id="gmTimeControlSelect" class="gm-select" style="width:100%; padding:10px;">
                    <option value="0">Unlimited (No Clock)</option>
                    <option value="180">3 Minutes (Blitz)</option>
                    <option value="300">5 Minutes (Blitz)</option>
                    <option value="600" selected>10 Minutes (Rapid)</option>
                    <option value="900">15 Minutes (Rapid)</option>
                  </select>
                </div>

                <button id="gmStartMatchBtn" class="gm-btn gm-btn-primary" style="width:100%; padding:11px; font-size:0.95rem; margin-top:4px;">
                  Start Match
                </button>
              </div>
            </div>
          </div>

          <!-- Game Over Modal -->
          <div id="gmGameOverModal" class="gm-modal-overlay">
            <div class="gm-modal-card" style="max-width:360px; text-align:center;">
              <div style="width:56px; height:56px; border-radius:50%; background:rgba(16,185,129,0.18); border:1px solid rgba(16,185,129,0.45); display:flex; align-items:center; justify-content:center; font-size:1.75rem; margin:0 auto 10px;">
                🏆
              </div>
              <h3 id="gmGameOverTitle" style="margin:0 0 4px; font-family:Georgia, serif; font-size:1.45rem;">Checkmate!</h3>
              <p id="gmGameOverReason" style="margin:0 0 18px; font-size:0.86rem; color:#cbd5e1;">White wins the match.</p>
              <div class="gm-opt-grid-2">
                <button id="gmReviewBoardBtn" class="gm-btn">Inspect Board</button>
                <button id="gmPlayAgainBtn" class="gm-btn gm-btn-primary">New Game</button>
              </div>
            </div>
          </div>

          <div id="gmToast" class="gm-toast">Notification</div>
        </div>
      `;
    }

    cacheElements() {
      const q = (id) => this.host.querySelector('#' + id);
      this.boardEl = q('gmBoard');
      this.statusTextEl = q('gmStatusText');
      this.moveHistoryEl = q('gmMoveHistory');
      this.topClockEl = q('gmTopClock');
      this.bottomClockEl = q('gmBottomClock');
      this.topNameEl = q('gmTopName');
      this.bottomNameEl = q('gmBottomName');
      this.topAvatarEl = q('gmTopAvatar');
      this.bottomAvatarEl = q('gmBottomAvatar');
      this.topCapturedEl = q('gmTopCaptured');
      this.bottomCapturedEl = q('gmBottomCaptured');
      this.aiThinkingEl = q('gmAiThinking');
      this.evalBarWhiteEl = q('gmEvalBarWhite');
      this.evalScoreEl = q('gmEvalScore');
      this.openingNameEl = q('gmOpeningName');
    }

    bindEvents() {
      const q = (id) => this.host.querySelector('#' + id);

      q('gmThemeSelect').addEventListener('change', (e) => {
        this.boardTheme = e.target.value;
        this.boardEl.className = `gm-board ${this.boardTheme}`;
      });

      q('gmSoundToggle').addEventListener('click', (e) => {
        this.sfx.enabled = !this.sfx.enabled;
        e.currentTarget.textContent = this.sfx.enabled ? '🔊 Sound On' : '🔇 Muted';
        this.showToast(this.sfx.enabled ? 'Sound effects enabled' : 'Sound effects muted');
      });

      q('gmFlipBtn').addEventListener('click', () => {
        this.boardOrientation = this.boardOrientation === 'w' ? 'b' : 'w';
        this.updatePlayerBars();
        this.renderBoard();
      });

      q('gmUndoBtn').addEventListener('click', () => this.undoMove());
      q('gmHintBtn').addEventListener('click', () => this.showHint());
      q('gmResignBtn').addEventListener('click', () => this.resignGame());

      q('gmCopyPgnBtn').addEventListener('click', () => {
        const pgn = this.game.pgn();
        if (!pgn) {
          this.showToast('No moves to copy yet');
          return;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(pgn).then(() => this.showToast('PGN copied to clipboard!'));
        } else {
          const ta = document.createElement('textarea');
          ta.value = pgn;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          this.showToast('PGN copied to clipboard!');
        }
      });

      const settingsModal = q('gmSettingsModal');
      q('gmSettingsBtn').addEventListener('click', () => settingsModal.classList.add('open'));
      q('gmCloseSettingsBtn').addEventListener('click', () => settingsModal.classList.remove('open'));
      settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) settingsModal.classList.remove('open');
      });

      this.host.querySelectorAll('.gm-mode-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.host.querySelectorAll('.gm-mode-opt').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          this.tempSettings.mode = btn.dataset.mode;
          q('gmAiOptions').style.display = this.tempSettings.mode === 'ai' ? 'flex' : 'none';
        });
      });

      this.host.querySelectorAll('.gm-diff-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.host.querySelectorAll('.gm-diff-opt').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          this.tempSettings.diff = parseInt(btn.dataset.diff, 10);
        });
      });

      this.host.querySelectorAll('.gm-color-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.host.querySelectorAll('.gm-color-opt').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          this.tempSettings.color = btn.dataset.color;
        });
      });

      q('gmStartMatchBtn').addEventListener('click', () => {
        this.mode = this.tempSettings.mode;
        this.difficulty = this.tempSettings.diff;
        this.playerColor = this.tempSettings.color === 'random'
          ? (Math.random() < 0.5 ? 'w' : 'b')
          : this.tempSettings.color;
        this.boardOrientation = this.mode === 'ai' ? this.playerColor : 'w';
        this.timeLimit = parseInt(q('gmTimeControlSelect').value, 10);

        settingsModal.classList.remove('open');
        this.startNewGame();
      });

      q('gmReviewBoardBtn').addEventListener('click', () => {
        q('gmGameOverModal').classList.remove('open');
      });
      q('gmPlayAgainBtn').addEventListener('click', () => {
        q('gmGameOverModal').classList.remove('open');
        settingsModal.classList.add('open');
      });
    }

    startNewGame() {
      this.game.reset();
      this.selectedSquare = null;
      this.legalMovesForSelected = [];
      this.lastMove = null;
      this.hintMove = null;
      this.pendingPromotion = null;
      this.isAiThinking = false;
      this.gameOver = false;
      this.moveAnnotations = [];

      this.whiteTime = this.timeLimit;
      this.blackTime = this.timeLimit;
      this.startTimer();

      const badge = this.host.querySelector('#gmModeBadge');
      const diffLabels = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
      badge.textContent = this.mode === 'ai' ? `vs AI (${diffLabels[this.difficulty]})` : 'Pass & Play';

      this.updatePlayerBars();
      this.updateUI();

      if (this.mode === 'ai' && this.playerColor === 'b') {
        this.triggerAiMove();
      }
    }

    startTimer() {
      if (this.timerInterval) clearInterval(this.timerInterval);
      this.updateClockDisplay();
      if (this.timeLimit === 0) return;

      this.timerInterval = setInterval(() => {
        if (!document.body.contains(this.host)) {
          clearInterval(this.timerInterval);
          return;
        }
        if (this.gameOver) return;
        if (this.game.turn() === 'w') {
          this.whiteTime--;
          if (this.whiteTime <= 0) {
            this.whiteTime = 0;
            this.endGame('Time Out!', 'Black wins on time.');
          }
        } else {
          this.blackTime--;
          if (this.blackTime <= 0) {
            this.blackTime = 0;
            this.endGame('Time Out!', 'White wins on time.');
          }
        }
        this.updateClockDisplay();
      }, 1000);
    }

    formatTime(seconds) {
      if (this.timeLimit === 0) return '∞';
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }

    updateClockDisplay() {
      const topIsWhite = this.boardOrientation === 'b';
      const topTime = topIsWhite ? this.whiteTime : this.blackTime;
      const bottomTime = topIsWhite ? this.blackTime : this.whiteTime;

      this.topClockEl.textContent = this.formatTime(topTime);
      this.bottomClockEl.textContent = this.formatTime(bottomTime);

      const isTopTurn = (topIsWhite && this.game.turn() === 'w') || (!topIsWhite && this.game.turn() === 'b');
      this.topClockEl.className = `gm-clock ${isTopTurn && !this.gameOver ? 'active' : ''}`;
      this.bottomClockEl.className = `gm-clock ${!isTopTurn && !this.gameOver ? 'active' : ''}`;
    }

    updatePlayerBars() {
      const diffLabels = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
      const topIsWhite = this.boardOrientation === 'b';

      if (this.mode === 'ai') {
        const aiName = `Grandmaster Bot (${diffLabels[this.difficulty]})`;
        const humanName = `You (${this.playerColor === 'w' ? 'White' : 'Black'})`;
        const humanOnTop = (topIsWhite && this.playerColor === 'w') || (!topIsWhite && this.playerColor === 'b');

        this.topNameEl.textContent = humanOnTop ? humanName : aiName;
        this.bottomNameEl.textContent = humanOnTop ? aiName : humanName;
        this.topAvatarEl.textContent = humanOnTop ? '👤' : '🤖';
        this.bottomAvatarEl.textContent = humanOnTop ? '🤖' : '👤';
        this.topAvatarEl.className = `gm-avatar ${humanOnTop ? 'you' : ''}`;
        this.bottomAvatarEl.className = `gm-avatar ${!humanOnTop ? 'you' : ''}`;
      } else {
        this.topNameEl.textContent = topIsWhite ? 'Player 1 (White)' : 'Player 2 (Black)';
        this.bottomNameEl.textContent = topIsWhite ? 'Player 2 (Black)' : 'Player 1 (White)';
        this.topAvatarEl.textContent = '👤';
        this.bottomAvatarEl.textContent = '👤';
        this.topAvatarEl.className = 'gm-avatar';
        this.bottomAvatarEl.className = 'gm-avatar you';
      }
      this.updateClockDisplay();
    }

    renderBoard() {
      this.boardEl.innerHTML = '';
      const boardState = this.game.board();
      const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
      const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

      let checkSquare = null;
      if (this.game.in_check()) {
        const turnColor = this.game.turn();
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = boardState[r][c];
            if (p && p.type === 'k' && p.color === turnColor) {
              checkSquare = files[c] + ranks[r];
            }
          }
        }
      }

      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
          const r = this.boardOrientation === 'w' ? row : 7 - row;
          const c = this.boardOrientation === 'w' ? col : 7 - col;

          const squareName = files[c] + ranks[r];
          const isLight = (r + c) % 2 === 0;

          const sqEl = document.createElement('div');
          sqEl.className = `gm-square ${isLight ? 'light' : 'dark'}`;
          sqEl.dataset.square = squareName;

          if (this.selectedSquare === squareName) sqEl.classList.add('selected');
          if (this.lastMove && (this.lastMove.from === squareName || this.lastMove.to === squareName)) {
            sqEl.classList.add('last-move');
          }
          if (this.lastMove && this.lastMove.to === squareName && this.moveAnnotations.length > 0) {
            const lastAnnot = this.moveAnnotations[this.moveAnnotations.length - 1];
            if (lastAnnot && lastAnnot.symbol) {
              const badgeEl = document.createElement('div');
              badgeEl.className = `gm-move-badge ${lastAnnot.badgeClass}`;
              badgeEl.textContent = lastAnnot.symbol;
              badgeEl.title = lastAnnot.label;
              sqEl.appendChild(badgeEl);
            }
          }
          if (this.hintMove && (this.hintMove.from === squareName || this.hintMove.to === squareName)) {
            sqEl.style.boxShadow = 'inset 0 0 0 4px #f59e0b';
          }
          if (checkSquare === squareName) sqEl.classList.add('in-check');

          if (col === 0) {
            const rankSpan = document.createElement('span');
            rankSpan.className = 'gm-coord-rank';
            rankSpan.textContent = ranks[r];
            sqEl.appendChild(rankSpan);
          }
          if (row === 7) {
            const fileSpan = document.createElement('span');
            fileSpan.className = 'gm-coord-file';
            fileSpan.textContent = files[c];
            sqEl.appendChild(fileSpan);
          }

          const piece = boardState[r][c];
          if (piece) {
            const pieceKey = piece.color + piece.type.toUpperCase();
            const pieceWrapper = document.createElement('div');
            pieceWrapper.className = 'gm-piece';
            pieceWrapper.innerHTML = PIECE_SVGS[pieceKey];
            sqEl.appendChild(pieceWrapper);
          }

          const legalMove = this.legalMovesForSelected.find((m) => m.to === squareName);
          if (legalMove) {
            const isCapture = Boolean(piece || legalMove.flags.includes('e'));
            const indicator = document.createElement('div');

            if (legalMove.causesStalemate) {
              indicator.className = isCapture ? 'gm-legal-stalemate-capture' : 'gm-legal-stalemate-dot';
              const badge = document.createElement('span');
              badge.className = 'gm-stalemate-badge';
              badge.textContent = 'DRAW';
              badge.title = 'Warning: This move causes a Stalemate!';
              sqEl.appendChild(badge);
            } else {
              indicator.className = isCapture ? 'gm-legal-capture' : 'gm-legal-dot';
            }
            sqEl.appendChild(indicator);
          }

          sqEl.addEventListener('click', () => this.handleSquareClick(squareName));
          this.boardEl.appendChild(sqEl);
        }
      }
    }

    handleSquareClick(square) {
      if (this.gameOver || this.isAiThinking) return;
      if (this.mode === 'ai' && this.game.turn() !== this.playerColor) return;

      const moveObj = this.legalMovesForSelected.find((m) => m.to === square);
      if (moveObj) {
        if (moveObj.flags.includes('p')) {
          this.pendingPromotion = { from: this.selectedSquare, to: square };
          this.openPromotionModal(this.game.turn());
          return;
        }
        this.executeMove({ from: this.selectedSquare, to: square });
        return;
      }

      const piece = this.game.get(square);
      if (piece && piece.color === this.game.turn()) {
        if (this.selectedSquare === square) {
          this.selectedSquare = null;
          this.legalMovesForSelected = [];
        } else {
          this.selectedSquare = square;
          const moves = this.game.moves({ square, verbose: true });
          let stalemateCount = 0;
          moves.forEach((m) => {
            this.game.move(m);
            m.causesStalemate = this.game.in_stalemate();
            if (m.causesStalemate) stalemateCount++;
            this.game.undo();
          });
          this.legalMovesForSelected = moves;
          if (stalemateCount > 0) {
            this.showToast('⚠️ Orange squares cause a Stalemate draw!');
          }
        }
      } else {
        this.selectedSquare = null;
        this.legalMovesForSelected = [];
      }

      this.renderBoard();
    }

    openPromotionModal(color) {
      const modal = this.host.querySelector('#gmPromotionModal');
      const container = this.host.querySelector('#gmPromotionChoices');
      container.innerHTML = '';

      ['q', 'r', 'b', 'n'].forEach((type) => {
        const btn = document.createElement('button');
        btn.className = 'gm-promo-choice';
        const key = color + type.toUpperCase();
        btn.innerHTML = `<div style="width:46px; height:46px;">${PIECE_SVGS[key]}</div>`;
        btn.addEventListener('click', () => {
          modal.classList.remove('open');
          this.executeMove({
            from: this.pendingPromotion.from,
            to: this.pendingPromotion.to,
            promotion: type
          });
          this.pendingPromotion = null;
        });
        container.appendChild(btn);
      });

      modal.classList.add('open');
    }

    executeMove(moveConfig) {
      const moverColor = this.game.turn();
      const bestAltMove = this.ai.getBestMove(this.game, 2);
      let bestEval = 0;
      if (bestAltMove) {
        this.game.move(bestAltMove);
        bestEval = this.ai.minimax(this.game, 1, -Infinity, Infinity, this.game.turn() === 'w');
        this.game.undo();
      }

      const move = this.game.move(moveConfig);
      if (!move) return;

      const actualEval = this.ai.minimax(this.game, 1, -Infinity, Infinity, this.game.turn() === 'w');
      const annotation = this.classifyMove(moverColor, move, bestAltMove, bestEval, actualEval);
      this.moveAnnotations.push(annotation);

      this.lastMove = move;
      this.selectedSquare = null;
      this.legalMovesForSelected = [];
      this.hintMove = null;

      if (this.game.in_checkmate() || this.game.in_draw()) {
        this.sfx.play('gameOver');
      } else if (this.game.in_check()) {
        this.sfx.play('check');
      } else if (move.flags.includes('k') || move.flags.includes('q')) {
        this.sfx.play('castle');
      } else if (move.captured) {
        this.sfx.play('capture');
      } else {
        this.sfx.play('move');
      }

      if (annotation && (annotation.symbol === '!!' || annotation.symbol === '??')) {
        this.showToast(`${annotation.symbol} ${annotation.label}!`);
      }

      this.updateUI();
      this.checkGameStatus();

      if (!this.gameOver && this.mode === 'ai' && this.game.turn() !== this.playerColor) {
        this.triggerAiMove();
      }
    }

    classifyMove(moverColor, move, bestAltMove, bestEval, actualEval) {
      if (this.game.in_checkmate()) {
        return { symbol: '!!', label: 'Checkmate — Brilliant Finish', badgeClass: 'gm-badge-brilliant', color: '#22d3ee' };
      }
      const evalDiff = moverColor === 'w' ? (bestEval - actualEval) : (actualEval - bestEval);
      const pieceVals = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
      const movedVal = pieceVals[move.piece];
      const capturedVal = move.captured ? pieceVals[move.captured] : 0;
      const isBestMove = bestAltMove && bestAltMove.from === move.from && bestAltMove.to === move.to;

      if (evalDiff <= 25 && movedVal >= 320 && movedVal > capturedVal + 100 && (isBestMove || this.game.in_check())) {
        return { symbol: '!!', label: 'Brilliant Move', badgeClass: 'gm-badge-brilliant', color: '#22d3ee' };
      }
      if (evalDiff <= 15 && isBestMove && Math.abs(actualEval) > 120) {
        return { symbol: '!', label: 'Great Move', badgeClass: 'gm-badge-great', color: '#60a5fa' };
      }
      if (evalDiff >= 250) {
        return { symbol: '??', label: 'Blunder', badgeClass: 'gm-badge-blunder', color: '#f87171' };
      }
      if (evalDiff >= 120) {
        return { symbol: '?', label: 'Mistake', badgeClass: 'gm-badge-mistake', color: '#fb923c' };
      }
      if (evalDiff >= 60) {
        return { symbol: '?!', label: 'Inaccuracy', badgeClass: 'gm-badge-inaccuracy', color: '#facc15' };
      }
      return null;
    }

    triggerAiMove() {
      this.isAiThinking = true;
      this.aiThinkingEl.style.display = 'inline-block';

      setTimeout(() => {
        const bestMove = this.ai.getBestMove(this.game, this.difficulty);
        this.isAiThinking = false;
        this.aiThinkingEl.style.display = 'none';
        if (bestMove && !this.gameOver) {
          this.executeMove(bestMove);
        }
      }, 240);
    }

    undoMove() {
      if (this.isAiThinking || this.game.history().length === 0) return;

      if (this.mode === 'ai') {
        this.game.undo();
        this.moveAnnotations.pop();
        if (this.game.turn() !== this.playerColor) {
          this.game.undo();
          this.moveAnnotations.pop();
        }
      } else {
        this.game.undo();
        this.moveAnnotations.pop();
      }

      const history = this.game.history({ verbose: true });
      this.lastMove = history.length > 0 ? history[history.length - 1] : null;
      this.selectedSquare = null;
      this.legalMovesForSelected = [];
      this.hintMove = null;
      this.gameOver = false;

      this.updateUI();
      this.showToast('Move undone');
    }

    showHint() {
      if (this.gameOver || this.isAiThinking) return;
      if (this.mode === 'ai' && this.game.turn() !== this.playerColor) return;

      this.showToast('Calculating best move...');
      setTimeout(() => {
        const best = this.ai.getBestMove(this.game, 2);
        if (best) {
          this.hintMove = best;
          this.renderBoard();
          this.showToast(`Hint: Move ${best.from.toUpperCase()} to ${best.to.toUpperCase()}`);
        }
      }, 40);
    }

    resignGame() {
      if (this.gameOver) return;
      const winner = this.game.turn() === 'w' ? 'Black' : 'White';
      this.sfx.play('gameOver');
      this.endGame('Resignation', `${winner} wins by resignation.`);
    }

    checkGameStatus() {
      if (this.game.in_checkmate()) {
        const winner = this.game.turn() === 'w' ? 'Black' : 'White';
        this.endGame('Checkmate!', `${winner} wins by checkmate.`);
      } else if (this.game.in_stalemate()) {
        this.endGame('Draw — Stalemate', 'No legal moves available, king is not in check.');
      } else if (this.game.in_threefold_repetition()) {
        this.endGame('Draw — Repetition', 'Same position occurred three times.');
      } else if (this.game.insufficient_material()) {
        this.endGame('Draw — Insufficient Material', 'Neither side has enough pieces to checkmate.');
      } else if (this.game.in_draw()) {
        this.endGame('Draw — 50-Move Rule', '50 moves played without a pawn move or capture.');
      }
    }

    endGame(title, reason) {
      this.gameOver = true;
      if (this.timerInterval) clearInterval(this.timerInterval);

      this.host.querySelector('#gmGameOverTitle').textContent = title;
      this.host.querySelector('#gmGameOverReason').textContent = reason;
      this.host.querySelector('#gmGameOverModal').classList.add('open');
      this.updateStatusBanner();
    }

    updateUI() {
      this.renderBoard();
      this.updateStatusBanner();
      this.updateMoveHistory();
      this.updateCapturedPieces();
      this.updateEvaluation();
      this.updateOpeningDisplay();
      this.updateClockDisplay();
    }

    updateOpeningDisplay() {
      const history = this.game.history();
      if (history.length === 0) {
        this.openingNameEl.textContent = 'Starting Position';
        this.openingNameEl.title = 'Starting Position';
        return;
      }

      const currentMovesStr = history.join(' ');
      let bestMatch = null;
      for (let i = 0; i < CHESS_OPENINGS.length; i++) {
        const entry = CHESS_OPENINGS[i];
        if (currentMovesStr === entry.moves || currentMovesStr.startsWith(entry.moves + ' ')) {
          if (!bestMatch || entry.moves.length > bestMatch.moves.length) {
            bestMatch = entry;
          }
        }
      }
      if (bestMatch) {
        const label = `${bestMatch.eco}: ${bestMatch.name}`;
        this.openingNameEl.textContent = label;
        this.openingNameEl.title = label;
      }
    }

    updateStatusBanner() {
      if (this.gameOver) {
        this.statusTextEl.innerHTML = `<span style="color:#fbbf24;">🏁</span> Match Concluded`;
        return;
      }
      const turn = this.game.turn() === 'w' ? 'White' : 'Black';
      const dotStyle = this.game.turn() === 'w'
        ? 'background:#ffffff;'
        : 'background:#020617; border:1px solid #64748b;';
      const checkWarning = this.game.in_check()
        ? `<span style="color:#f87171; font-weight:900; margin-left:4px;">(CHECK!)</span>`
        : '';
      this.statusTextEl.innerHTML = `<span class="gm-turn-dot" style="${dotStyle}"></span> ${turn} to move ${checkWarning}`;
    }

    updateMoveHistory() {
      const history = this.game.history();
      if (history.length === 0) {
        this.moveHistoryEl.innerHTML = `<div style="color:#64748b; text-align:center; font-style:italic; margin-top:40px; font-size:0.78rem;">No moves played yet. Make your first move!</div>`;
        return;
      }

      let html = '';
      for (let i = 0; i < history.length; i += 2) {
        const moveNum = Math.floor(i / 2) + 1;
        const whiteMove = history[i];
        const whiteAnnot = this.moveAnnotations[i];
        const whiteTag = whiteAnnot
          ? `<span style="margin-left:4px; font-weight:900; color:${whiteAnnot.color};" title="${whiteAnnot.label}">${whiteAnnot.symbol}</span>`
          : '';

        const blackMove = history[i + 1] || '';
        const blackAnnot = this.moveAnnotations[i + 1];
        const blackTag = blackMove && blackAnnot
          ? `<span style="margin-left:4px; font-weight:900; color:${blackAnnot.color};" title="${blackAnnot.label}">${blackAnnot.symbol}</span>`
          : '';

        html += `
          <div class="gm-move-row ${i >= history.length - 2 ? 'latest' : ''}">
            <span style="color:#64748b; font-size:0.75rem;">${moveNum}.</span>
            <span style="color:#f1f5f9; font-weight:700;">${whiteMove}${whiteTag}</span>
            <span style="color:#cbd5e1; font-weight:700;">${blackMove}${blackTag}</span>
          </div>
        `;
      }
      this.moveHistoryEl.innerHTML = html;
      this.moveHistoryEl.scrollTop = this.moveHistoryEl.scrollHeight;
    }

    updateCapturedPieces() {
      const history = this.game.history({ verbose: true });
      const capturedByWhite = [];
      const capturedByBlack = [];
      const weights = { p: 1, n: 3, b: 3, r: 5, q: 9 };

      history.forEach((m) => {
        if (m.captured) {
          if (m.color === 'w') capturedByWhite.push(m.captured);
          else capturedByBlack.push(m.captured);
        }
      });

      capturedByWhite.sort((a, b) => weights[a] - weights[b]);
      capturedByBlack.sort((a, b) => weights[a] - weights[b]);

      const renderIcons = (list, colorPrefix) => list.map((type) => {
        const key = colorPrefix + type.toUpperCase();
        return `<span class="gm-cap-piece">${PIECE_SVGS[key]}</span>`;
      }).join('');

      const whiteScore = capturedByWhite.reduce((sum, p) => sum + weights[p], 0);
      const blackScore = capturedByBlack.reduce((sum, p) => sum + weights[p], 0);

      const whiteHtml = renderIcons(capturedByWhite, 'b') +
        (whiteScore > blackScore ? `<span style="margin-left:4px; color:#34d399; font-weight:800;">+${whiteScore - blackScore}</span>` : '');
      const blackHtml = renderIcons(capturedByBlack, 'w') +
        (blackScore > whiteScore ? `<span style="margin-left:4px; color:#34d399; font-weight:800;">+${blackScore - whiteScore}</span>` : '');

      const topIsWhite = this.boardOrientation === 'b';
      this.topCapturedEl.innerHTML = topIsWhite ? whiteHtml : blackHtml;
      this.bottomCapturedEl.innerHTML = topIsWhite ? blackHtml : whiteHtml;
    }

    updateEvaluation() {
      const rawScore = this.ai.evaluateBoard(this.game) / 100;
      const clamped = Math.max(-10, Math.min(10, rawScore));
      const whitePercent = 50 + (clamped / 10) * 45;

      this.evalBarWhiteEl.style.width = `${whitePercent}%`;
      if (this.game.in_checkmate()) {
        this.evalScoreEl.textContent = this.game.turn() === 'w' ? '-M' : '+M';
      } else {
        const sign = rawScore > 0 ? '+' : '';
        this.evalScoreEl.textContent = `${sign}${rawScore.toFixed(1)}`;
      }
    }

    showToast(msg) {
      const toast = this.host.querySelector('#gmToast');
      if (!toast) return;
      toast.textContent = msg;
      toast.classList.add('show');
      clearTimeout(this.toastTimeout);
      this.toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
      }, 2500);
    }
  }

  window.ChessStrategyLab = {
    mount: function (container) {
      injectStyles();
      container.innerHTML = `
        <div style="background:#0f172a; border:1px solid #1e293b; border-radius:18px; padding:36px; text-align:center; color:#cbd5e1;">
          <div style="font-size:2rem; margin-bottom:8px;">♞</div>
          <div style="font-weight:700; font-size:1rem;">Loading Grandmaster Chess Engine...</div>
        </div>
      `;

      // Load chess.js (required) and Tone.js (optional, with Web Audio fallback)
      const loadChess = loadScriptOnce(
        'https://cdnjs.cloudflare.com/ajax/libs/chess.js/0.10.3/chess.min.js',
        () => typeof window.Chess === 'function'
      );
      const loadTone = loadScriptOnce(
        'https://cdnjs.cloudflare.com/ajax/libs/tone/14.8.49/Tone.js',
        () => typeof window.Tone !== 'undefined'
      ).catch(() => {});

      Promise.all([loadChess, loadTone])
        .then(() => {
          window.chessApp = new GrandmasterChessController(container);
        })
        .catch((err) => {
          container.innerHTML = `
            <div style="background:#0f172a; border:1px solid #ef4444; border-radius:14px; padding:24px; color:#fecaca;">
              <h3 style="margin-top:0;">Failed to initialize Chess Engine</h3>
              <p>${err.message}. Check your internet connection so <code>chess.js</code> can load from CDN.</p>
            </div>
          `;
        });
    }
  };
})();