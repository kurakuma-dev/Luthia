// Añade tus canciones aquí.
// Cada nota: NOTA + (# b n opcional) + OCTAVA + "/" + DURACIÓN + (. opcional)
//   Notas: Do Re Mi Fa Sol La Si  (también vale C D E F G A B)
//   Duraciones: 1 redonda, 2 blanca, 4 negra, 8 corchea, 16 semicorchea, 32 fusa; un punto al final = con puntillo (2. = blanca con puntillo)
//   Silencio: R/4      Ejemplos: Do5/4  Fa#5/8  Sib4/2  La5/2.  R/4
//   Una nota ligada: añade ~ a la primera (Fa5/2~ Fa5/8). Se dibuja el arco y suena sin volver a atacar.
//   Respiración: añade una coma pegada a la nota tras la cual se respira (Fa5/2, ) o suelta entre dos notas (Fa5/2 , Sol5/4).
//   Se dibuja una coma entre las dos notas, la nota se acorta un poco y se oye la inhalación. Si la nota está ligada, va en la última.
// Secciones: escribe == (o ==Nombre, con _ en vez de espacios) para abrir una sección nueva.
//   Se numeran solas (Sección 1, 2, 3…), cada una empieza en una línea nueva y termina con doble barra.
//   Lo que haya antes de la primera marca cuenta como sección 1. Si pones la marca a mitad de compás,
//   la sección empieza en el compás siguiente. Sin marcas, la canción se dibuja como siempre.
//   Ejemplo: "==Estrofa Do5/4 Re5/4 ... ==Estribillo Mi5/4 ..."
// Ficha de cada obra (para el panel "Repertorio"): origen (juego, serie o banda), origenCard (versión larga, opcional),
//   categoria (Videojuegos | Anime | Rock | Técnica | Originales), dificultad (1 a 3) y tonalidad (texto libre).
//   Si falta alguno, la obra sigue funcionando: solo aparece en "Todas" o sin ese dato.
// privada: true = obra oculta del repertorio hasta introducir el código de acceso (5 clics seguidos en el título LUTHIA).
// variacionDe: título EXACTO de la obra base. La obra deja de salir suelta en el repertorio y pasa a ser un botón bajo el título de su base.
//   variacion: nombre corto del botón (por defecto, el título). La obra base se muestra como "Original" (o como pongas en su campo variacion).
// "bemoles": letras de la armadura (ej. "BEA" = Si, Mi, La bemol). Con armadura, Si5 ya es Si♭5;
//   para el natural escribe Sin5. Sin armadura, escribe el bemol en cada nota (Sib5).
// "anacrusa": tiempos del compás incompleto del inicio. "compas": tiempos por compás. "tempo": negras por minuto.
// Tu ocarina va de La4 a Fa6 (Do5 = el Do más grave de la ocarina).

// --- Tapion's Ocarina Theme ---
const _P  = "Do5/8 Do5/8";
const _X  = "Fa5/2 Fa5/8 Do6/8 Si5/8 La5/8";
const _Y  = "Si5/2. Fa5/8 Sol5/8";
const _Z  = "La5/2 La5/8 La5/8 Si5/8 La5/8";
const _W  = "Sol5/2. Do5/8 Do5/8";
const _V  = "La5/4. La5/8 Sol5/8 Sol5/8 Fa5/8 Mi5/8";
const _T1 = "Fa5/2. Do5/8 Do5/8";   // 1ª casilla
const _T2 = "Fa5/2. R/4";           // 2ª casilla
const _A  = [_X,_Y,_Z,_W,_X,_Y,_V].join(" ");

// --- Bolero of Fire (ritmo: partitura de flauta, 3/4, ♩=60; notas: tu tabla de digitaciones) ---
// Tono original (Re menor). El compás 4 va una octava arriba, como en tu tabla (La5 Fa5... Fa6).
// "~" al final de una nota la liga con la siguiente (misma altura).
const _f1 = "Fa5/16 Re5/16 Fa5/16 Re5/16 La5/16 Fa5/16 La5/16 Fa5/16~ Fa5/4";
const _f3 = "Sol5/16 Mi5/16 Sol5/16 Mi5/16 Sib5/16 Sol5/16 Sib5/16 Sol5/16~ Sol5/4";
const _f4 = "La5/16 Fa5/16 La5/16 Fa5/16 Re6/16 Do6/16 Re6/16 Do6/16 Fa6/16 Re6/16 Fa6/16 Re6/16";
const _f5 = "La5/16 Mi5/16 La5/16 Mi5/16 Sol5/16 Do#5/16 Sol5/16 Do#5/16 Fa5/16 Mi5/16 Re5/8";   // ritmo de las 3 últimas notas: supuesto

// --- No merezco ---
// Compás de 3 tiempos, con armadura de Si♭ (Si5 = Si♭5). Las notas que cruzan la barra van ligadas con ~.
// Tempo estimado del audio: 114 negras por minuto.
const _n1 = "Do5/4 Do5/4 Do6/4 Re6/4 Do6/2 Do6/4 Do6/2 La5/4 La5/2 La5/4";
const _n2 = "Re6/2 Re6/2 Do6/4 Re6/4 Do6/4 Do6/4~ Do6/2 Si5/4 La5/2 Si5/4 Si5/2";
const _n3 = "Do6/4 Do6/4 Do6/2 Re6/4 Si5/2 Si5/4 La5/4 Sol5/4~ Sol5/4 Sol5/4 Sol5/4~ Sol5/4 Fa5/4 Re5/4 Fa5/4 Re5/4 Fa5/4 Re5/4 Fa5/4 Re5/4 Sol5/1 R/2";   // Sol5 dura 2 tiempos: el tercero lo ocupa la anacrusa Do5 de la 2ª parte
// 2ª parte (versión corregida): anacrusa de 1 tiempo (Do5/4) y luego compases de 3 tiempos; acaba en La5 (4 tiempos).
// Las notas largas que cruzan la barra van partidas con ~ (el sonido es el mismo).
const _n4 = [
  "Do5/4  Do5/2.  Re6/4 Do6/2  Do6/2.  Do6/2 Si5/4  La5/2 La5/4~",
  "La5/2.  Mi6/4 Re6/4 Re6/4~  Re6/4 Re6/2~  Re6/4 R/2  Re6/2.  Mi6/4 Re#6/4 Do#6/4",
  "Do6/4 Do6/2  Do6/4 Do6/4 Si5/4  La5/4 La5/2  La5/2 Do6/4~  Do6/2 Do6/4~  Do6/2 Si5/4",
  "La5/4 La5/4 Do6/4  Do6/4 Re6/4 La5/4~  La5/2."
].join(" ");

// --- no merezo tanto ---
// Otra versión de "No merezco". 3/4, armadura de Si♭ (Si5 = Si♭5), 40 compases exactos, sin anacrusa.
// Las notas que cruzan la barra van partidas con ~ (el sonido es el mismo).
const _m = [
  "Do5/4 Sol5/4 La5/4  Re6/4 Do6/2~  Do6/4 La5/2  La5/4 Sol5/2  Fa5/4 Re6/2  Do6/2 La5/4",
  "Re6/4 Do6/4 La5/4~  La5/2 Si5/4  La5/2 Sol5/4  Si5/2 Do6/4~  Do6/4 La5/4 Do6/4~  Do6/4 Re6/4 Si5/4~",
  "Si5/2 La5/4  Sol5/2 Fa5/4  Sol5/2 Fa5/4  Re5/4 Fa5/4 Re5/4  Fa5/4 Re5/4 Fa5/4  Re5/4 Sol5/2~",
  "Sol5/2 R/4  R/4 Sol5/4 La5/4~  La5/2 Re6/4  Do6/2.  La5/2 Do6/4~  Do6/4 Si5/4 La5/4~",
  "La5/4 Fa5/2~  Fa5/2 Mi6/4  Re6/4 Do6/2  Re6/2.  R/2.  Re6/2.",
  "Mi6/4 Re#6/4 Do#6/4  Do6/2 La5/4  Do6/4 Si5/4 La5/4~  La5/4 Sol5/2  La5/2 Do6/4~  Do6/2 La5/4~",
  "La5/2 Si5/4  La5/2 Sol5/4~  Sol5/4 Fa5/2~  Fa5/2 R/4"
].join(" ");

// --- Escala de Do Mayor & Calentamiento ---
// 4/4, sin armadura. Tres secciones: escala ascendente y descendente, arpegio y terceras.
const _e1 = "Do5/4 Re5/4 Mi5/4 Fa5/4  Sol5/4 La5/4 Si5/4 Do6/4  Do6/4 Si5/4 La5/4 Sol5/4  Fa5/4 Mi5/4 Re5/4 Do5/4";
const _e2 = "Do5/4 Mi5/4 Sol5/4 Do6/4  Sol5/4 Mi5/4 Do5/2";
const _e3 = "Do5/8 Mi5/8 Re5/8 Fa5/8 Mi5/8 Sol5/8 Fa5/8 La5/8  Sol5/8 Si5/8 La5/8 Do6/8 Si5/8 Re6/8 Do6/4";

// --- Serenade of Water (notas: tu tabla de digitaciones; ritmo: partitura de flauta, 4/4) ---
// El tempo no viene en la partitura: es una suposición, cámbialo a gusto.
const _s1 = "Re5/4 Fa5/4 La5/4 La5/4";
const _s2 = "Si5/4 R/4 Re5/4 Fa5/4";
const _s3 = "La5/4 La5/4 Si5/4 R/4";
const _s4 = "La5/4 Re5/4 Fa5/4 Sol5/8 Fa5/8";
const _s5 = "Mi5/4 Sol5/4 Fa#5/4~ Fa#5/4~";
const _s6 = "Fa#5/2 R/2";

// --- Song of Time (notas: tu tabla de digitaciones; ritmo: partitura de flauta, 4/4, ♩=90) ---
// La partitura enviada llega hasta el compás 15 de la flauta (el arpa presenta el tema en los compases 1-5).
const _t1 = "La5/4 Re5/2 Fa5/4";
const _t3 = "La5/8 Do6/8 Si5/4 Sol5/4 Fa5/8 Sol5/8";
const _t4 = "La5/4 Re5/4 Do5/8 Mi5/8 Re5/4~";
const _t5 = "Re5/2. R/4";
const _t6 = "Re5/8 Do5/8 Mi5/4 Do5/4 Mi5/8 Fa5/8";
const _t7 = "Re5/1";
const _t8 = "Re5/8 Do5/8 Mi5/4 Do5/4 Fa5/8 Sol5/8";
const _t9 = "La5/8 Do6/8 Si5/4 Do6/4 La5/4";

// --- Zelda's Lullaby (ritmo y notas: partitura de ocarina, 3/4, 24 compases; coincide con tu tabla de digitaciones) ---
// Un compás por línea. "~" liga el Sol5 del compás 15 con el 16 y el Do6 del 23 con el 24.
// Tempo: 104 negras por minuto (dato tuyo).
const _z = [
  "Mi5/2 Sol5/4",
  "Re5/2 Do5/8 Re5/8",
  "Mi5/2 Sol5/4",
  "Re5/2.",
  "Mi5/2 Sol5/4",
  "Re6/2 Do6/4",
  "Sol5/2 Fa5/8 Mi5/8",
  "Re5/2.",
  "Mi5/2 Sol5/4",
  "Re5/2 Do5/8 Re5/8",
  "Mi5/2 Sol5/4",
  "Re5/2.",
  "Mi5/2 Sol5/4",
  "Re6/2 Do6/4",
  "Sol5/2.~",
  "Sol5/4 R/2",
  "Sol5/2 Fa5/8 Mi5/8",
  "Fa5/8 Mi5/8 Do5/2",
  "Fa5/2 Mi5/8 Re5/8",
  "Mi5/8 Re5/8 Do5/2",
  "Sol5/2 Fa5/8 Mi5/8",
  "Fa5/8 Mi5/8 Do5/4 Fa5/4",
  "Do6/2.~",
  "Do6/4 R/2"
].join(" ");

// --- Song of Storms (ritmo: partitura de piano, 3/4; notas y octavas: tabla de digitaciones de Music Forever, leída con código) ---
// Un compás por línea. El tempo no viene en ninguna de las dos fuentes: es una suposición, cámbialo a gusto.
// El ritmo del último compás (La negra + Re blanca) es supuesto: la tabla solo dice que acaba en La Re.
const _st = [
  "Re5/8 Fa5/8 Re6/2",
  "Re5/8 Fa5/8 Re6/2",
  "Mi6/4. Fa6/8 Mi6/8 Fa6/8",
  "Mi6/8 Do6/8 La5/2",
  "La5/4 Re5/4 Fa5/8 Sol5/8",
  "La5/2.",
  "La5/4 Re5/4 Fa5/8 Sol5/8",
  "Mi5/2.",
  "Re5/8 Fa5/8 Re6/2",
  "Re5/8 Fa5/8 Re6/2",
  "Mi6/4. Fa6/8 Mi6/8 Fa6/8",
  "Mi6/8 Do6/8 La5/2",
  "La5/4 Re5/4 Fa5/8 Sol5/8",
  "La5/2.",
  "La5/4 Re5/2"
].join(" ");

// --- Song of Double Time (variación de Song of Time; 6/8, ♩.=80 → 120 negras por minuto) ---
// Un compás por línea (6 corcheas = 3 tiempos). Notas en la octava de tu ocarina (la partitura usa clave de sol con 8 arriba).
// La partitura pide "accel." al inicio y "molto rit." en el compás 4: el programa no los reproduce.
const _dt = [
  "La5/8 La5/8 Re5/8 Re5/8 Fa5/8 Fa5/8",
  "La5/8 La5/8 Re5/8 Re5/8 Fa5/8 Fa5/8",
  "Sib5/8 Sib5/8 Mi5/8 Mi5/8 Sol5/8 Sol5/8",
  "Do#6/8 Do#6/8 La5/8 La5/8 Mi6/8 Mi6/8",
  "Fa6/2."
].join(" ");

// --- Inverted Song of Time (variación de Song of Time; partitura de piano, 4/4, ♩=100, anacrusa de 1 tiempo) ---
// El piano dobla la melodía en dos octavas: usé la grave (Fa5 Re5 La5...), que es la que cabe en tu ocarina.
// Un compás por línea. El Mi5 del compás 2 se liga con el primero del 3; el Si4 final es la nota más grave de la obra.
const _it = [
  "Fa5/4",
  "Re5/2 La5/4 Fa5/4",
  "Re5/2 La5/4 Mi5/4~",
  "Mi5/8 Mib5/8 Re5/8 Reb5/8 Do5/4 Si4/4~",
  "Si4/1"
].join(" ");

const CANCIONES = [
  {
    titulo: "Serenade of Water",
    origen: "Zelda: Ocarina of Time",
    origenCard: "The Legend of Zelda: OoT",
    categoria: "Videojuegos",
    dificultad: 2,
    tonalidad: "Re Menor",
    compas: 4,
    tempo: 90,
    notas: [_s1,_s2,_s3,_s4,_s5,_s6].join(" ")
  },

  {
    titulo: "Song of Time",
    origen: "Zelda: Ocarina of Time",
    origenCard: "The Legend of Zelda: OoT",
    categoria: "Videojuegos",
    dificultad: 1,
    tonalidad: "Re Menor",
    compas: 4,
    tempo: 90,
    notas: [_t1,_t1,_t3,_t4,_t5,_t6,_t7,_t8,_t7,_t9].join(" ")
  },

  {
    titulo: "Zelda's Lullaby",
    origen: "Zelda: Ocarina of Time",
    origenCard: "The Legend of Zelda: OoT",
    categoria: "Videojuegos",
    dificultad: 1,
    tonalidad: "Do Mayor",
    compas: 3,
    tempo: 104,
    notas: _z
  },

  {
    titulo: "Song of Storms",
    origen: "Zelda: Ocarina of Time",
    origenCard: "The Legend of Zelda: OoT",
    categoria: "Videojuegos",
    dificultad: 2,
    tonalidad: "Re Menor",
    compas: 3,
    tempo: 180,
    notas: _st
  },

  {
    titulo: "Song of Double Time",
    variacionDe: "Song of Time",
    variacion: "Double Time",
    origen: "Zelda: Majora's Mask",
    origenCard: "The Legend of Zelda: Majora's Mask",
    categoria: "Videojuegos",
    dificultad: 1,
    tonalidad: "Re Menor",
    compas: 3,
    tempo: 180,
    notas: _dt
  },

  {
    titulo: "Inverted Song of Time",
    variacionDe: "Song of Time",
    variacion: "Inverted",
    origen: "Zelda: Majora's Mask",
    origenCard: "The Legend of Zelda: Majora's Mask",
    categoria: "Videojuegos",
    dificultad: 2,
    tonalidad: "Re Menor",
    compas: 4,
    anacrusa: 1,
    tempo: 180,
    notas: _it
  },

  {
    titulo: "Tapion's Ocarina Theme",
    origen: "Dragon Ball Z",
    categoria: "Anime",
    dificultad: 2,
    tonalidad: "Fa Menor",
    compas: 4,
    anacrusa: 1,
    tempo: 82,
    bemoles: "BEA",
    // La repetición está escrita completa: primera vez (casilla 1) y segunda vez (casilla 2).
    notas: [_P,_A,_T1,_A,_T2].join(" ")
  },

  {
    titulo: "Bolero of Fire",
    origen: "Zelda: Ocarina of Time",
    origenCard: "The Legend of Zelda: OoT",
    categoria: "Videojuegos",
    dificultad: 3,
    tonalidad: "Re Menor",
    compas: 3,
    tempo: 60,
    bemoles: "B",
    notas: [_f1,_f1,_f3,_f4,_f5].join(" ")
  },

  {
    titulo: "No Merezco Tanto Silencio",
    privada: true,
    origen: "Prototipo (versión extendida)",
    origenCard: "Prototipo, versión extendida",
    dificultad: 2,
    tonalidad: "Re Menor",
    compas: 3,
    tempo: 210,
    bemoles: "B",
    notas: _m
  },

  {
    titulo: "No merezco",
    privada: true,
    origen: "Prototipo",
    origenCard: "Prototipo en desarrollo",
    dificultad: 2,
    tonalidad: "Re Menor",
    compas: 3,
    tempo: 210,
    bemoles: "B",
    notas: ["==",_n1,_n2,_n3,"==",_n4].join(" ")
  },
  {
  titulo: "Green Hill Zone",
  origen: "Sonic The Hedgehog",
  origenCard: "Sonic The Hedgehog (Mega Drive)",
  categoria: "Videojuegos",
  dificultad: 3,
  tonalidad: "Do Mayor",
  compas: 4,
  tempo: 152,
  notas: `
    ==Intro
    La5/16 Fa5/16 La5/16 Fa5/16 Si5/16 Sol5/16 Si5/16 Sol5/16 Do6/16 La5/16 Do6/16 La5/16 Re6/16 Si5/16 Re6/16 Si5/16
    Do6/4. La5/4. Do6/4~ Do6/8 Si5/4. Do6/4 Si5/4
    Sol5/1~ Sol5/1
    La5/4. Si5/4. Do6/4
    Si5/4. Sol5/4. Mi5/4
    La5/4. Si5/4. Do6/4
    Si5/4 Sol5/4~ Sol5/2~ Sol5/1

    ==Tema_A
    R/2 Do6/8 La5/4 Do6/8
    Si5/4 Do6/8 Si5/4 Sol5/4.
    R/4 R/8 La5/8 Fa6/8 Mi6/4 Do6/8
    Si5/4 Do6/8 Si5/4 Sol5/4.
    R/2 Do6/8 La5/4 Do6/8
    Si5/4 Do6/8 Si5/4 Sol5/4.
    R/4 R/8 La5/8 La5/8 Fa5/4 La5/8
    Sol5/4 La5/8 Sol5/4 Do5/4.

    ==Tema_B
    R/2 Do6/8 La5/4 Do6/8
    Si5/4 Do6/8 Si5/4 Sol5/4.
    R/4 R/8 La5/8 Fa6/8 Mi6/4 Do6/8
    Si5/4 Do6/8 Si5/4 Sol5/4.
    R/2 Do6/8 La5/4 Do6/8
    Si5/4 Do6/8 Si5/4 Sol5/4.
    R/4 R/8 La5/8 La5/8 Fa5/4 La5/8
    Sol5/4 La5/8 Sol5/4 Do5/8 Do5/8 Fa5/8

    ==Puente
    Sib5/4. La5/4. Sol5/4~
    Sol5/8 La5/8 Sol5/4 Fa5/8 Do5/8 Re5/8 Mi5/8
    Fa5/4. Sol5/4. La5/4~
    La5/8 Si5/4. Do6/4 Fa5/4
    Sol#5/4. Soln5/4. Fa5/4~
    Fa5/8 Mi5/4. Mib5/8 Do5/8 Re5/8 Mib5/8
    Fa5/8 Sol5/8 Fa5/4 Fa5/8 Sol5/8 Mi5/4
    Mi5/8 Fa5/8 Mi5/8 Sol5/8 Mi5/8 Mi5/8 Do5/4

        ==Final
    La5/16 La5/16 Do6/8 La5/4 Sol5/8 Fa5/4 La5/8~
    La5/8 Sol5/4 Fa5/16 Fa5/16 La5/8 Fa5/8 Sol5/4~
    Sol5/2 Fa5/16 Sol5/16 Mi5/16 Fa5/8.~ Fa5/8~
    Fa5/1
  `
  },
  {
  titulo: "Lamento Boliviano",
  origen: "Enanitos Verdes",
  origenCard: "Enanitos Verdes (Big Bang, 1994)",
  categoria: "Rock",
  dificultad: 1,
  tonalidad: "Mi Menor",
  compas: 4,
  tempo: 124,
  notas: `
    ==Intro
    Mi5/1 Si5/1 La5/1 Mi5/1 Si4/2. R/8 Si4/8

    ==Estrofa
    Sol5/8 Sol5/8 Fa#5/8 Sol5/8 Mi5/4. Si4/8
    Sol5/8 Sol5/8 Fa#5/8 Sol5/8 Re5/2
    Re5/8 Re5/8 Re5/8 Re5/8 Fa#5/4 Mi5/8 Re5/8~
    Re5/8 Re5/8 Re5/8 Re5/8 Fa#5/4 Mi5/8 Re5/8
    Mi5/8 Re5/8 Re5/8 Mi5/8 Do5/4. Si4/8~
    Si4/8 Do5/8 Si4/8 Do5/8 La4/2
    R/8 Mi5/8 Mi5/8 Mi5/8 Fa#5/4 Mi5/8 Re5/8~
    Re5/8 Mi5/8 R/4 R/4 R/8 Si4/8~

    ==Estrofa_2
    Si4/8 Sol5/8 Fa#5/8 Sol5/8 Mi5/4. Si4/8
    Sol5/8 Sol5/8 Fa#5/8 Sol5/8 Re5/2
    Re5/8 Re5/8 Re5/8 Re5/8 Fa#5/4 Mi5/8 Re5/8~
    Re5/8 Re5/8 Re5/8 Re5/8 Fa#5/4 Mi5/8 Re5/8
    Mi5/8 Re5/8 Re5/8 Mi5/8 Do5/4. Si4/8~
    Si4/8 Do5/8 Si4/8 Do5/8 La4/2
    R/8 Mi5/8 Mi5/8 Mi5/8 Fa#5/4 Mi5/8 Re5/8~
    Re5/8 Mi5/8 R/2.

    ==Estribillo
    Si5/1~
    Si5/2 R/4 Si5/4
    Do6/2. Si5/8 La5/8~
    La5/2. R/4
    La5/2. Sol5/8 Fa#5/8~
    Fa#5/2 R/4 R/8 Re6/8~
    Re6/8 Si5/8~ Si5/2.
    R/2 Si4/8 Mi5/8 Sol5/8 Fa#5/8
    Mi5/4 R/4 R/2

    ==Estribillo_Cont
    R/4 R/4 Si5/8 Fa#5/8 Fa#5/8 Mi6/8~
    Mi6/8 Re6/4 R/8 R/2
    R/2 La5/8 Sol5/8 La5/8 Sol5/8
    Do6/4. La5/8 Sol5/8 La5/4.
    R/2 La5/8 Sol5/8 La5/8 Sol5/8
    Si5/1
    R/2 Si5/8 Si5/8 Mi6/8 Si5/8

    ==Estribillo_Rep
    R/4 R/4 Si5/8 Fa#5/8 Fa#5/8 Mi6/8~
    Mi6/8 Re6/4 R/8 R/2
    R/2 La5/8 Sol5/8 La5/8 Sol5/8
    La5/8 Sol5/8 La5/8 Mi5/8 Sol5/8 La5/4.
    R/8 Sol5/8 La5/8 Sol5/8 La5/8 Si5/4.
    Sol5/8 Sol5/4 Sol5/8~ Sol5/8 Sol5/4 Sol5/8~
    Sol5/8 Fa#5/4. R/2

    ==Solo
    R/1 R/1 R/1 R/1 R/1 R/1 R/1

    ==Coda
    Sol5/8 Fa#5/4. Si5/8 Si5/8 Mi6/8 Si5/8
    Mi6/4 R/4 R/2
    R/4 R/4 Si5/8 Fa#5/8 Fa#5/8 Mi6/8~
    Mi6/8 Re6/4 R/8 R/2
    R/2 La5/8 Sol5/8 La5/8 Sol5/8
    Do6/4. La5/8 Sol5/8 La5/4.
    R/2 La5/8 Sol5/8 La5/8 Sol5/8
    Si5/1
  `
},
{
  titulo: "Bohemian Rhapsody",
  origen: "Queen",
  origenCard: "Queen (A Night at the Opera, 1975)",
  categoria: "Rock",
  dificultad: 2,
  tonalidad: "Do Mayor",
  compas: 4,
  tempo: 71,
  notas: `
    ==Intro_Piano
    Do5/8 Sol5/8 Do6/8 Mi6/8 La5/4 Sol5/4
    Do5/8 Sol5/8 Do6/8 Mi6/8 La5/4 Sol5/4

    ==Balada_1
    Mi5/8 Mi5/2~ Mi5/8 R/8 Do5/8
    Re5/8 Mi5/8 Mi5/2 Re5/8 Mi5/8
    Fa5/8 Sol5/8 Fa5/8 Mi5/8 Re5/4 Re5/8 Mi5/8
    Fa5/8 Sol5/8 Fa5/8 Mi5/8 Re5/4 R/4

    ==Balada_2
    Mi5/8 Mi5/2~ Mi5/8 Mi5/8 Sol5/8
    Si5/8 La5/8 La5/2 R/8 La5/8
    Do6/8 Do6/8 Do6/8 Do6/8 Do6/8 La5/8 Fa5/8 Mi5/8
    Re5/2. R/4

    ==Coro_Mama
    La5/8 La5/2~ La5/8 Sol5/8 Sib5/8
    La5/2. R/8 La5/8
    Sib5/8 La5/8 La5/8 Sol5/8 Sol5/4. Do5/8
    Do5/8 Sol5/8 Sol5/8 La5/8 La5/8 Sib5/8 Sib5/8 Do6/8
    Sib5/4 La5/4 Sol5/16 La5/16 Do6/4 Sol5/16 La5/16
    Fa5/4. Do5/16 Do5/16 Reb5/8 Mib5/8 Reb5/8 Mib5/8
    Reb5/16 Do5/8.~ Do5/2 R/4
    R/1
  `
},
{
  titulo: "Lost Woods (Saria's Song)",
  origen: "Zelda: Ocarina of Time",
  origenCard: "The Legend of Zelda: Ocarina of Time",
  categoria: "Videojuegos",
  dificultad: 2,
  tonalidad: "Fa Mayor",
  compas: 4,
  tempo: 140,
  notas: `
    ==Tema_Principal
    Fa5/8 La5/8 Si5/4 Fa5/8 La5/8 Si5/4
    Fa5/8 La5/8 Si5/8 Mi6/8 Re6/4 Si5/8 Do6/8
    Si5/8 Sol5/8 Mi5/2 R/8 Re5/8
    Mi5/8 Sol5/8 Mi5/2.

    ==Variacion_1
    Fa5/8 La5/8 Si5/4 Fa5/8 La5/8 Si5/4
    Fa5/8 La5/8 Si5/8 Mi6/8 Re6/4 Si5/8 Do6/8
    Mi6/8 Do6/8 Sol5/2 R/8 Si5/8
    Sol5/8 Re5/8 Mi5/2.

    ==Puente
    Re5/8 Mi5/8 Fa5/4 Sol5/8 La5/8 Si5/4
    Do6/8 Si5/8 Mi5/2 R/4
    Fa5/8 Sol5/8 La5/4 Si5/8 Do6/8 Re6/4
    Mi6/8 Re6/8 Sol5/2 R/4
    Re5/8 Mi5/8 Fa5/4 Sol5/8 La5/8 Si5/4
    Do6/8 Si5/8 Mi5/2 R/4

    ==Final
    Mi5/8 Re5/8 Fa5/8 Mi5/8 Sol5/8 Fa5/8 La5/8 Sol5/8
    Si5/8 La5/8 Do6/8 Si5/8 Re6/8 Do6/8 Mi6/16 Re6/16 Re6/8
    Mi6/1~ Mi6/1
  `
},
  {
    titulo: "Escala de Do Mayor & Calentamiento",
    origen: "Técnica Básica",
    categoria: "Técnica",
    dificultad: 1,
    tonalidad: "Do Mayor",
    compas: 4,
    tempo: 80,
    notas: ["==Escala",_e1,"==Arpegio",_e2,"==Terceras",_e3].join(" ")
  },
  {
    titulo: "Epona's Song",
    origen: "Zelda: Ocarina of Time",
    origenCard: "The Legend of Zelda: OoT",
    categoria: "Videojuegos",
    dificultad: 2,
    tonalidad: "Fa Mayor",
    compas: 3,
    tempo: 90,
    notas: "==Principal Si5/8 La5/8 Fa5/2 Si5/8 La5/8 Fa5/2 Si5/8 La5/8 Sol5/4 La5/4 Fa5/2 R/4 Do5/4 Sib4/4 Lan4/4 Fa5/8 Sol5/8 Fa5/2 Re5/2 Mi5/4 Re5/2 R/4 ==Repeticion_A Si5/8 La5/8 Fa5/2 Si5/8 La5/8 Fa5/2 Si5/8 La5/8 Sol5/4 La5/4 Fa5/2 R/4 Do5/4 Sib4/4 Lan4/4 Fa5/8 Sol5/8 Fa5/2 Re5/2 Mi5/4 Re5/2 R/4 ==Puente_1 Sib4/4 Sib4/4 Sib4/4 Sib4/8 La4/8 Sol5/4 Sib4/4 Sol5/2. Sib4/4 Sib4/4 Sib4/4 Sib4/8 La4/8 Sol5/4 Sib4/4 Sol5/2. ==Puente_2 R/2. Sib4/4 Sib4/4 Sib4/4 Sib4/8 La4/8 Sol5/4 Sib4/4 Sol5/2. Sib4/4 Sib4/4 Sib4/4 Sib4/8 La4/8 Sol5/4 Sib4/4 Sol5/2. ==Final Si5/8 La5/8 Fa5/2 Si5/8 La5/8 Fa5/2 Si5/8 La5/8 Sol5/4 La5/4 Fa5/2 R/4 Do5/4 Sib4/4 Lan4/4 Fa5/8 Sol5/8 Fa5/2 Re5/2 Mi5/4 Re5/2 R/4 ==Coda Sib4/4 Sib4/4 Sib4/4 Sib4/8 La4/8 Sol5/4 Sib4/4 Sol5/2. Fa5/8 Sol5/8 Fa5/2 Re5/2 Mi5/4 Re5/2 R/4"
  },
  {
    titulo: "Sun's Song",
    origen: "Zelda: Ocarina of Time",
    origenCard: "The Legend of Zelda: OoT",
    categoria: "Videojuegos",
    dificultad: 2,
    tonalidad: "Fa Mayor",
    compas: 4,
    tempo: 150,
    notas: "==Principal La5/8 Fa5/8 La5/4 R/8 La5/16 Fa5/16 La5/4 R/1 La5/8 Fa5/8 La5/4 R/8 La5/16 Fa5/16 La5/4 R/1 ==Puente La5/8 Fa5/8 La5/4. R/8 La5/16 Fa5/16 La5/8 Fa5/1 ==Final La5/8 Fa5/8 La5/4 R/8 La5/16 Fa5/16 La5/4 R/8 La5/16 Si5/16 Do6/16 Re6/16 Mi6/16 Fa6/8 Fa6/8 Fa6/8 Fa6/8 R/16 Fa6/8 Fa6/8 Fa6/4 R/2"
  },
  {
    titulo: "Himno a la Alegría",
    origen: "Ludwig van Beethoven",
    origenCard: "Novena Sinfonía (Op. 125)",
    categoria: "Técnica",
    dificultad: 1,
    tonalidad: "Sol Mayor",
    compas: 4,
    tempo: 80,
    notas: "==Tema_A Si5/2 Do6/4 Re6/4 Re6/4 Do6/4 Si5/4 La5/4 Sol5/4 Sol5/4 La5/4 Si5/4 Si5/4. La5/8 La5/2 ==Tema_B Si5/2 Do6/4 Re6/4 Re6/4 Do6/4 Si5/4 La5/4 Sol5/4 Sol5/4 La5/4 Si5/4 La5/4. Sol5/8 Sol5/2 ==Puente La5/2 Si5/4 Sol5/4 La5/4 Si5/8 Do6/8 Si5/4 Sol5/4 La5/4 Si5/8 Do6/8 Si5/4 La5/4 Sol5/4 La5/4 Re5/2 ==Final Si5/2 Do6/4 Re6/4 Re6/4 Do6/4 Si5/4 La5/4 Sol5/4 Sol5/4 La5/4 Si5/4 La5/4. Sol5/8 Sol5/2"
  },
  {
    titulo: "Greensleeves",
    origen: "Tradicional Inglés",
    origenCard: "Melodía tradicional inglesa",
    categoria: "Técnica",
    dificultad: 2,
    tonalidad: "Mi Menor",
    compas: 3,
    tempo: 75,
    notas: "==Seccion_A Sol5/4 La5/8 Si5/4. Do6/8 Si5/8 La5/4 Fa#5/8 Sol5/8 La5/4 Fa#5/8 Re5/4. Fa#5/4 Sol5/8 La5/4. ==Seccion_B Fa#5/4 Re5/8 Si4/4. Sol5/4 La5/8 Si5/4. Do6/8 Si5/8 La5/4 Fa#5/8 Sol5/8 La5/4 Fa#5/8 Re5/4. ==Seccion_C Re6/4. Re6/8 Do6/8 Si5/8 La5/4 Fa#5/8 Re5/4. Fa#5/4 Sol5/8 La5/4. Fa#5/4 Re5/8 Si4/4. ==Final Fa#5/4 Re5/8 Si4/4. Sol5/4 La5/8 Si5/4. Do6/8 Si5/8 La5/4 Fa#5/8 Sol5/8 La5/4 Fa#5/8 Re5/4."
  },
  {
    titulo: "Megalovania",
    origen: "Undertale",
    origenCard: "Undertale (Toby Fox) · arr. AJ Tan",
    categoria: "Videojuegos",
    dificultad: 2,
    tonalidad: "Re Menor",
    compas: 4,
    tempo: 120,
    bemoles: "B",
    // Solo mano derecha (melodía), subida una octava para tu ocarina (La4–Fa6).
    // Compases 9-12: la partitura lleva 8va, pero llegaría a La6 (fuera de rango); se tocan igual que 5-8.
    // Con armadura de Si♭: Si4 = Si♭4; el Si natural de las barras 7 y 11 se escribe Sin4.
    notas: `
    ==Intro_Riff
    R/8 Re6/8 La5/8. Lab5/16~ Lab5/8 Sol5/16 Fa5/16 R/16 Re5/16 Fa5/16 Sol5/16
    R/8 Re6/8 La5/8. Lab5/16~ Lab5/8 Sol5/16 Fa5/16 R/16 Re5/16 Fa5/16 Sol5/16
    R/8 Re6/8 La5/8. Lab5/16~ Lab5/8 Sol5/16 Fa5/16 R/16 Re5/16 Fa5/16 Sol5/16
    R/8 Re6/8 La5/8. Lab5/16~ Lab5/8 Sol5/16 Fa5/16 R/16 Re5/16 Fa5/16 Sol5/16

    ==Seccion_A
    Re5/16 Re5/16 Re6/8 La5/8. Lab5/16~ Lab5/8 Sol5/16 Fa5/16 R/16 Re5/16 Fa5/16 Sol5/16
    Do5/16 Do5/16 Re6/8 La5/8. Lab5/16~ Lab5/8 Sol5/16 Fa5/16 R/16 Re5/16 Fa5/16 Sol5/16
    Sin4/16 Sin4/16 Re6/8 La5/8. Lab5/16~ Lab5/8 Sol5/16 Fa5/16 R/16 Re5/16 Fa5/16 Sol5/16
    Si4/16 Si4/16 Re6/8 La5/8. Lab5/16~ Lab5/8 Sol5/16 Fa5/16 R/16 Re5/16 Fa5/16 Sol5/16
    Re5/16 Re5/16 Re6/8 La5/8. Lab5/16~ Lab5/8 Sol5/16 Fa5/16 R/16 Re5/16 Fa5/16 Sol5/16
    Do5/16 Do5/16 Re6/8 La5/8. Lab5/16~ Lab5/8 Sol5/16 Fa5/16 R/16 Re5/16 Fa5/16 Sol5/16
    Sin4/16 Sin4/16 Re6/8 La5/8. Lab5/16~ Lab5/8 Sol5/16 Fa5/16 R/16 Re5/16 Fa5/16 Sol5/16
    Si4/16 Si4/16 Re6/8 La5/8. Lab5/16~ Lab5/8 Sol5/16 Fa5/16 R/16 Re5/16 Fa5/16 Sol5/16
  `
  },
  {
    titulo: "Brisa en la Cresta",
    origen: "Original de Luthia",
    origenCard: "Obra original de Luthia",
    categoria: "Originales",
    dificultad: 1,
    tonalidad: "La Menor",
    compas: 4,
    tempo: 100,
    notas: "==Tema_A La4/4 Do5/4 Mi5/4 Re5/4 Si4/4 Re5/4 Sol5/4 Fa5/4 La4/4 Do5/4 Mi5/4 Sol5/8 Fa5/8 Mi5/4 Mi5/8 Re5/8 Do5/4 Do5/4 ==Tema_B Mi5/4 Sol5/4 La5/4 Sol5/4 Fa5/4 Mi5/4 Re5/4 Do5/4 Si4/4 Re5/4 Fa5/4 Mi5/4 Re5/4 Re5/8 Do5/8 La4/4 La4/4 ==Cierre La4/4 Do5/4 Mi5/4 Re5/4 Si4/4 Re5/4 Sol5/4 Fa5/4 La4/4 Do5/4 Mi5/4 Sol5/8 Fa5/8 La4/4 La4/4 La4/4 La4/4"
  },
  {
    titulo: "Vértigo en la Cumbre",
    origen: "Original de Luthia",
    origenCard: "Obra original de Luthia",
    categoria: "Originales",
    dificultad: 3,
    tonalidad: "La Menor Armónica",
    compas: 4,
    tempo: 135,
    notas: "==Apertura La4/8 Mi5/8 La5/8 Fa6/8 Mi6/16 Re6/16 Do6/16 Si5/16 La5/8 Sol#5/8 La5/16 Si5/16 Do6/16 Re6/16 Mi6/8 Fa6/8 Do6/16 Si5/16 La5/16 Sol#5/16 La5/8 R/8 Fa6/8 Mi6/16 Re6/16 Do6/8 Si5/16 La5/16 Sol#5/8 Fa5/16 Mi5/16 Re5/8 Do5/8 Si4/16 Do5/16 Re5/16 Mi5/16 Fa5/16 Sol#5/16 La5/16 Si5/16 Do6/8 Re6/8 Mi6/4 ==Climax Fa6/8 Re6/16 Mi6/16 Fa6/8 Mi6/8 Re6/16 Do6/16 Si5/8 La5/16 Sol#5/16 Fa5/8 La4/16 Do5/16 Mi5/16 La5/16 Do6/16 Mi6/16 Fa6/16 Mi6/16 Re6/8 Do6/8 Si5/16 La5/16 Sol#5/16 La5/16 Fa6/16 Mi6/16 Re6/16 Do6/16 Si5/16 La5/16 Sol#5/16 Fa5/16 Mi5/8 La5/8 Do6/8 Mi6/8 Fa6/8 Mi6/8 Re6/16 Do6/16 Si5/16 La5/16 Sol#5/4 La5/4 ==Coda Fa6/16 Mi6/16 Re6/16 Do6/16 Si5/16 La5/16 Sol5/16 Fa5/16 Mi5/16 Re5/16 La4/8 Mi5/8 La5/8 Do6/16 Re6/16 Mi6/16 Fa6/16 Mi6/8 Re6/8 Do6/16 Si5/16 La5/16 Sol#5/16 La5/8 R/8 La4/16 Mi5/16 La5/16 Do6/16 Mi6/16 Fa6/16 Mi6/16 Re6/16 Do6/8 Si5/8 La5/4 La5/8 Mi5/8 La4/4 La4/8 La5/8 Mi6/8 Fa6/8"
  },
  {
    titulo: "Pulso y Silencios",
    origen: "Original de Luthia",
    origenCard: "Obra original de Luthia · Ejercicio rítmico",
    categoria: "Técnica",
    dificultad: 1,
    tonalidad: "Do Mayor",
    compas: 4,
    tempo: 95,
    notas: "==Pulso_Estable Do5/8 Do5/8 Re5/8 Re5/8 Mi5/8 Mi5/8 Fa5/8 Fa5/8 Sol5/8 Sol5/8 La5/8 La5/8 Si5/8 Si5/8 Do6/4 Do6/8 Do6/8 Si5/8 Si5/8 La5/8 La5/8 Sol5/8 Sol5/8 Fa5/8 Fa5/8 Mi5/8 Mi5/8 Re5/4 Do5/4 ==Silencios_y_Respiracion Do5/4 R/4 Mi5/4 R/4 Sol5/4 R/8 Sol5/8 La5/4 R/4 Do6/8 Si5/8 La5/8 Sol5/8 Fa5/4 R/4 Re5/4 Mi5/4 Do5/2"
  },
  {
    titulo: "Caminata al Amanecer",
    origen: "Original de Luthia",
    origenCard: "Obra original de Luthia · Estudio en compás ternario",
    categoria: "Técnica",
    dificultad: 2,
    tonalidad: "La Menor",
    compas: 3,
    tempo: 110,
    notas: "==Motivo_1 La4/4 Do5/8 Mi5/8 La5/4 Sol5/8 Fa5/8 Mi5/4 Re5/4 Mi5/8 Fa5/8 Sol5/4 Mi5/4 Re5/4 Do5/4 Si4/4 ==Motivo_2 Mi5/4 La5/8 Si5/8 Do6/4 Si5/8 La5/8 Sol5/4 Mi5/4 Fa5/8 Sol5/8 La5/8 Fa5/8 Mi5/4 Re5/4 Mi5/4 La4/4"
  },
 {
    titulo: "Ecos de Piedra Antigua",
    origen: "Original de Luthia",
    origenCard: "Obra original de Luthia",
    categoria: "Originales",
    dificultad: 2,
    tonalidad: "Re Menor",
    compas: 4,
    tempo: 92,
    bemoles: "B",
    notas: "==Tema_Principal Re5/4. La5/8 Fa5/4 Sol5/4 La5/2 La5/8 Sol5/8 Fa5/4 Mi5/4. Fa5/8 Sol5/4 La5/4 Sol5/2. R/4 ==Respuesta Re6/4. Do6/8 Si5/4 La5/4 Sol5/8 La5/8 Si5/4 La5/4 Sol5/4 Fa5/4. Mi5/8 Re5/4 Mi5/4 Re5/1"
  },
];
