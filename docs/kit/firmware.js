/* Générateur du programme Arduino du pavé balance (XIAO ESP32-S3).
   Utilisé par la page du kit et par les tests (node). */
(function (global) {
  'use strict';

  var ACTIONS = {
    '0': 'Chiffre 0', '1': 'Chiffre 1', '2': 'Chiffre 2', '3': 'Chiffre 3', '4': 'Chiffre 4',
    '5': 'Chiffre 5', '6': 'Chiffre 6', '7': 'Chiffre 7', '8': 'Chiffre 8', '9': 'Chiffre 9',
    '00': 'Double zéro', 'sep': 'Virgule (séparateur)', 'eff': 'Effacer', 'ent': 'Entrée',
    'tab': 'Tabulation', 'peser': 'Peser', 'auto': 'Auto (essai)', 'rien': 'Aucune'
  };

  var DEFAUT = {
    touches: [['1', '2', '3', 'eff'], ['4', '5', '6', 'peser'], ['7', '8', '9', 'ent'], ['0', '00', 'sep', 'auto']],
    disposition: 'azerty',      // azerty | qwerty | pave
    separateur: ',',            // , ou .
    unite: 'kg3',               // kg3 | kg2 | g
    apres: 'rien',              // rien | ent | tab
    vitesse: 9600,
    auto: false,
    nom: 'Pave balance',
    test: false,                // test des touches : chaque touche tape « rangée colonne »
    // Mode expert : réglages de la balance
    format: 'elicom',           // elicom | generique
    serie: '8N1',               // 8N1 8E1 8O1 8N2 7E1 7O1 7E2 7N2
    entree: 'deux',             // deux | A (RJ12 broche 5, D7) | B (broche 4, D8)
    bitStable: 0x10,            // Elicom : bit « stable » de l'octet d'état
    bitSurcharge: 0x08,         // Elicom : bit « surcharge »
    uniteTrame: 'auto',         // générique : auto | kg | g
    stabilite: 'repetition',    // générique : repetition | texte
    repetitions: 4,             // générique : même valeur N fois = stable
    texteStable: 'ST',          // générique : texte présent quand la pesée est stable
    texteSurcharge: '',         // générique : texte de surcharge (vide = aucun)
    zero: 5,                    // plateau vide en dessous de (g)
    attente: 3                  // attente max d'une pesée stable (s)
  };

  var SERIES = ['8N1', '8E1', '8O1', '8N2', '7E1', '7O1', '7E2', '7N2'];
  function texteC(v, max) { return String(v || '').replace(/[^\x20-\x7E]/g, '').replace(/["\\]/g, '').slice(0, max); }
  function borne(v, min, max, d) { v = parseInt(v, 10); return isNaN(v) ? d : Math.min(max, Math.max(min, v)); }

  /* Codes HID (Usage Page 0x07) */
  var HID = { ENTREE: 0x28, EFFACER: 0x2A, TAB: 0x2B, SHIFT: 0x02 };

  function codesTouche(disposition, c, sep) {
    // renvoie [modificateur, code] pour un caractère tapé
    if (c >= '0' && c <= '9') {
      var d = c.charCodeAt(0) - 48;
      if (disposition === 'pave') return [0, d === 0 ? 0x62 : 0x58 + d];
      var code = d === 0 ? 0x27 : 0x1D + d;
      return [disposition === 'azerty' ? HID.SHIFT : 0, code];
    }
    if (c === 'sep') {
      if (disposition === 'pave') return [0, 0x63];
      if (disposition === 'azerty') return sep === ',' ? [0, 0x10] : [HID.SHIFT, 0x36];
      return sep === ',' ? [0, 0x36] : [0, 0x37];
    }
    throw new Error('caractère inconnu ' + c);
  }

  function hex(n) { return '0x' + ('0' + n.toString(16).toUpperCase()).slice(-2); }

  function generer(o) {
    o = Object.assign({}, DEFAUT, o || {});
    var nomsDisp = { azerty: 'AZERTY (France)', qwerty: 'QWERTY (US)', pave: 'pavé numérique' };
    var chiffres = [];
    for (var i = 0; i <= 9; i++) {
      var k = codesTouche(o.disposition, String(i), o.separateur);
      chiffres.push('{' + hex(k[0]) + ', ' + hex(k[1]) + '}');
    }
    var s = codesTouche(o.disposition, 'sep', o.separateur);
    var enumAct = { '00': 'DOUBLE_ZERO', sep: 'SEPARATEUR', eff: 'EFFACER', ent: 'ENTREE', tab: 'TAB',
      peser: 'PESER', auto: 'AUTO', rien: 'RIEN' };
    var lignes = o.touches.map(function (rang) {
      return '  {' + rang.map(function (t) {
        return /^\d$/.test(t) ? '{CHIFFRE, ' + t + '}' : '{' + enumAct[t] + ', 0}';
      }).join(', ') + '}';
    }).join(',\n');
    var decimales = o.unite === 'g' ? 0 : (o.unite === 'kg2' ? 2 : 3);
    var apres = { rien: 0, ent: 1, tab: 2 }[o.apres];
    var nom = String(o.nom || 'Pave balance').replace(/[^\x20-\x7E]/g, '').replace(/["\\]/g, '').slice(0, 30) || 'Pave balance';
    var date = new Date().toISOString().slice(0, 10);
    var generique = o.format === 'generique';
    var serie = SERIES.indexOf(o.serie) >= 0 ? o.serie : '8N1';
    var vitesse = borne(o.vitesse, 300, 115200, 9600);
    var bitStable = borne(o.bitStable, 0, 255, 0x10), bitSurcharge = borne(o.bitSurcharge, 0, 255, 0x08);
    var repetitions = borne(o.repetitions, 2, 20, 4);
    var texteStable = texteC(o.texteStable, 8), texteSurcharge = texteC(o.texteSurcharge, 8);
    var parTexte = o.stabilite === 'texte' && texteStable !== '';
    var uniteTrame = { kg: 0, g: 1 }[o.uniteTrame] === undefined ? 0 : { kg: 0, g: 1 }[o.uniteTrame];
    var zero = borne(o.zero, 0, 1000, 5), attente = borne(o.attente, 1, 15, 3);
    var entree = { A: 'broche 5 (D7) seulement', B: 'broche 4 (D8) seulement' }[o.entree] || 'broches 4 et 5 (D7 et D8)';
    var descBalance = generique
      ? 'générique (cherche le poids dans chaque ligne), unité ' + ({ kg: 'kg', g: 'g' }[o.uniteTrame] || 'lue dans la trame, sinon kg') +
        ', stable ' + (parTexte ? 'si la ligne contient "' + texteStable + '"' : 'après ' + repetitions + ' valeurs identiques') +
        (texteSurcharge ? ', surcharge si "' + texteSurcharge + '"' : '')
      : 'Elicom (octet d\'état + "+000.245"), stable = ' + hex(bitStable) + ', surcharge = ' + hex(bitSurcharge);

    var lectureElicom = `// ---------------- Lecture de la balance ----------------
// Trame Elicom : 1 octet d'état, "+000.245", retour chariot (0x0D).
// État : bit stable et bit surcharge, réglables ci-dessous.
const uint8_t BIT_STABLE = ${hex(bitStable)}, BIT_SURCHARGE = ${hex(bitSurcharge)};

void traiterTrame(const uint8_t *t, uint8_t n) {
  if (n != 9) return;
  const uint8_t *v = t + 1;                       // "+000.245"
  if ((v[0] != '+' && v[0] != '-') || v[4] != '.') return;
  const uint8_t chiffres[6] = {1, 2, 3, 5, 6, 7};
  long g = 0;
  for (uint8_t i = 0; i < 6; i++) {
    uint8_t c = v[chiffres[i]];
    if (c < '0' || c > '9') return;
    g = g * 10 + (c - '0');
  }
  if (v[0] == '-') g = -g;
  derniere = {g, (t[0] & BIT_STABLE) != 0, (t[0] & BIT_SURCHARGE) != 0, (uint32_t)millis(), true};
}

void lire(HardwareSerial &port, Lecteur &l) {
  while (port.available()) {
    uint8_t c = port.read();
    if (c == 0x0D) { traiterTrame(l.t, l.n); l.n = 0; }
    else if (c == 0x0A) { /* ignoré */ }
    else if (l.n < sizeof(l.t)) l.t[l.n++] = c;
    else l.n = 0;
  }
}

`;
    var lectureGenerique = `// ---------------- Lecture de la balance (mode générique) ----------------
// Chaque ligne reçue (terminée par CR ou LF) est fouillée : le premier nombre
// trouvé est le poids, suivi éventuellement de son unité (kg ou g).
const uint8_t UNITE_PAR_DEFAUT = ${uniteTrame};      // 0 = kg, 1 = g (si la ligne ne le dit pas)
const bool    STABLE_PAR_TEXTE = ${parTexte ? 'true' : 'false'};
const uint8_t REPETITIONS      = ${repetitions};      // même valeur N fois de suite = stable
const char    TEXTE_STABLE[]   = "${texteStable}";
const char    TEXTE_SURCHARGE[] = "${texteSurcharge}";


bool contient(const char *ligne, const char *motif) { return motif[0] && strstr(ligne, motif) != nullptr; }
bool chiffre(char c) { return c >= '0' && c <= '9'; }

void traiterTrame(Lecteur &lt) {
  char l[49];
  memcpy(l, lt.t, lt.n); l[lt.n] = 0;
  if (contient(l, TEXTE_SURCHARGE)) {
    derniere = {derniere.grammes, false, true, (uint32_t)millis(), true};
    return;
  }
  int i = 0;
  while (l[i] && !chiffre(l[i])) i++;
  if (!l[i]) return;                                   // pas de nombre dans la ligne
  int j = i - 1;
  while (j >= 0 && l[j] == ' ') j--;
  bool negatif = j >= 0 && l[j] == '-';
  long entier = 0;
  while (chiffre(l[i])) { if (entier > 9999999) return; entier = entier * 10 + (l[i] - '0'); i++; }
  long milliemes = 0; uint8_t nd = 0; bool arrondi = false;   // jusqu'à 3 décimales, la 4e arrondit
  if ((l[i] == '.' || l[i] == ',') && chiffre(l[i + 1])) {
    i++;
    while (chiffre(l[i])) {
      if (nd < 3) { milliemes = milliemes * 10 + (l[i] - '0'); nd++; }
      else if (nd == 3) { arrondi = l[i] >= '5'; nd++; }
      i++;
    }
  }
  uint8_t decimalesLues = nd > 3 ? 3 : nd;
  for (uint8_t k = decimalesLues; k < 3; k++) milliemes *= 10;
  while (l[i] == ' ') i++;
  uint8_t unite = UNITE_PAR_DEFAUT;
  if ((l[i] == 'k' || l[i] == 'K') && (l[i + 1] == 'g' || l[i + 1] == 'G')) unite = 0;
  else if (l[i] == 'g' || l[i] == 'G') unite = 1;
  else if (l[i] == 'l' || l[i] == 'L' || l[i] == 'o' || l[i] == 'O') return;   // livres ou onces : ignoré
  long g = unite == 0 ? entier * 1000 + milliemes + (arrondi ? 1 : 0)
                      : entier + (milliemes >= 500 ? 1 : 0);
  if (negatif) g = -g;
  if (g == lt.precedent) { if (lt.repetitions < 255) lt.repetitions++; }
  else { lt.precedent = g; lt.repetitions = 1; }
  bool stable = STABLE_PAR_TEXTE ? contient(l, TEXTE_STABLE) : lt.repetitions >= REPETITIONS;
  derniere = {g, stable, false, (uint32_t)millis(), true};
}

void lire(HardwareSerial &port, Lecteur &l) {
  while (port.available()) {
    uint8_t c = port.read();
    if (c == 0x0D || c == 0x0A) { if (l.n) traiterTrame(l); l.n = 0; }
    else if (l.n < sizeof(l.t)) l.t[l.n++] = c;
    else l.n = 0;                                      // ligne trop longue : abandonnée
  }
}

`;

    var mesure = `struct Mesure { long grammes; bool stable; bool surcharge; uint32_t quand; bool valide; };
Mesure derniere = {0, false, false, 0, false};

${generique
  ? 'struct Lecteur { uint8_t t[48]; uint8_t n; long precedent; uint8_t repetitions; };\nLecteur lecteurA = {{0}, 0, 0, 0}, lecteurB = {{0}, 0, 0, 0};\n'
  : 'struct Lecteur { uint8_t t[16]; uint8_t n; };\nLecteur lecteurA = {{0}, 0}, lecteurB = {{0}, 0};\n'}`;

    return `/*
  Pavé balance OTF : programme du XIAO ESP32-S3
  Généré le ${date} par le générateur du kit (github.com/nicolasmieral-wq/balance-connectee-otf).

  PROTOTYPE NON TESTÉ. Réservé aux essais : un lien automatique balance -> caisse
  doit être certifié pour la vente au poids. Ne pas utiliser pour vendre.

  Réglages choisis :
    clavier de la tablette : ${nomsDisp[o.disposition]}
    séparateur décimal     : "${o.separateur}"
    poids tapé en          : ${o.unite === 'g' ? 'grammes' : 'kg, ' + decimales + ' décimales'}
    après la pesée         : ${{ rien: 'rien', ent: 'touche Entrée', tab: 'touche Tabulation' }[o.apres]}
    balance                : ${vitesse} bauds, ${serie}, entrée ${entree}
    trame                  : ${descBalance}
    mode Auto              : ${o.auto ? 'autorisé (essai)' : 'désactivé'}${o.test ? '\n    TEST DES TOUCHES       : chaque touche tape son numéro de rangée puis de colonne (11 à 44)' : ''}

  Arduino IDE : carte "XIAO_ESP32S3" (paquet esp32 d'Espressif),
  menu Outils > USB Mode : "USB-OTG (TinyUSB)".
*/
#include "USB.h"
#include "USBHIDKeyboard.h"
#include "esp32-hal-tinyusb.h"   // usb_persist_restart : mode chargement sans le bouton B

USBHIDKeyboard clavier;

// ---------------- Broches (circuit pave-balance v0.1) ----------------
const uint8_t LIGNES[4]   = {D0, D1, D2, D3};     // rangées, de l'arrière vers l'avant
const uint8_t COLONNES[4] = {D4, D5, D6, D10};    // colonnes, de gauche à droite
const uint8_t BROCHE_LED  = D9;
const uint8_t RX_A = D7;                          // MAX3232 R1OUT (RJ12 broche 5)
const uint8_t RX_B = D8;                          // MAX3232 R2OUT (RJ12 broche 4)

// ---------------- Réglages ----------------
const uint32_t VITESSE      = ${vitesse};
const uint32_t FORMAT_SERIE = SERIAL_${serie};
const uint8_t  DECIMALES    = ${decimales};          // 0 = grammes
const uint8_t  APRES_PESEE  = ${apres};          // 0 rien, 1 Entrée, 2 Tabulation
const bool     AUTO_PERMIS  = ${o.auto ? 'true' : 'false'};
const bool     MODE_TEST    = ${o.test ? 'true' : 'false'};   // chaque touche tape « rangée colonne » puis Entrée
const uint32_t FRAICHEUR_MS = 1500;       // une mesure plus vieille est ignorée
const uint32_t ATTENTE_STABLE_MS = ${attente * 1000};  // délai max pour une pesée stable
const long     SEUIL_ZERO_G = ${zero};          // en dessous : plateau vide
const long     SEUIL_ECART_G = 5;         // mode Auto : écart pour une nouvelle pesée
const uint8_t  ANTI_REBOND_MS = 25;

// Codes clavier USB {modificateur, touche} pour 0..9, puis le séparateur
const uint8_t CODE_CHIFFRE[10][2] = {${chiffres.join(', ')}};
const uint8_t CODE_SEPARATEUR[2] = {${hex(s[0])}, ${hex(s[1])}};
const uint8_t CODE_ENTREE = ${hex(HID.ENTREE)}, CODE_EFFACER = ${hex(HID.EFFACER)}, CODE_TAB = ${hex(HID.TAB)};

enum Action : uint8_t { RIEN, CHIFFRE, DOUBLE_ZERO, SEPARATEUR, EFFACER, ENTREE, TAB, PESER, AUTO };
struct Touche { Action action; uint8_t valeur; };

// Disposition des 16 touches, vue de face (rangée du haut = arrière du pavé)
const Touche TOUCHES[4][4] = {
${lignes}
};

// Types déclarés avant toute fonction : Arduino IDE ajoute les déclarations
// des fonctions avant la première d'entre elles.
${mesure}

// ---------------- Envoi des touches ----------------
void appuyer(uint8_t modificateur, uint8_t code) {
  KeyReport r = {modificateur, 0, {code, 0, 0, 0, 0, 0}};
  clavier.sendReport(&r);
  delay(12);
  KeyReport vide = {0, 0, {0, 0, 0, 0, 0, 0}};
  clavier.sendReport(&vide);
  delay(12);
}

${o.disposition === 'pave' ? `// Pavé numérique : il ne tape des chiffres que si le Verr Num est actif.
// L'appareil indique l'état du Verr Num ; s'il est éteint, le pavé l'allume.
volatile int8_t verrNum = -1;                      // -1 inconnu, 0 éteint, 1 allumé
void evenementClavier(void *arg, esp_event_base_t base, int32_t id, void *donnees) {
  if (base == ARDUINO_USB_HID_KEYBOARD_EVENTS && id == ARDUINO_USB_HID_KEYBOARD_LED_EVENT)
    verrNum = ((arduino_usb_hid_keyboard_event_data_t *)donnees)->numlock ? 1 : 0;
}
void allumerVerrNum() {
  if (verrNum == 0) { verrNum = -1; appuyer(0, 0x53); delay(30); }   // touche Verr Num
}
` : ''}void taperChiffre(uint8_t d) { ${o.disposition === 'pave' ? 'allumerVerrNum(); ' : ''}appuyer(CODE_CHIFFRE[d][0], CODE_CHIFFRE[d][1]); }
void taperSeparateur() { ${o.disposition === 'pave' ? 'allumerVerrNum(); ' : ''}appuyer(CODE_SEPARATEUR[0], CODE_SEPARATEUR[1]); }

${generique ? lectureGenerique : lectureElicom}bool mesureFraiche() { return derniere.valide && millis() - derniere.quand < FRAICHEUR_MS; }

void lireBalance() { ${o.entree === 'B' ? '' : 'lire(Serial1, lecteurA); '}${o.entree === 'A' ? '' : 'lire(Serial2, lecteurB); '}}

// ---------------- LED ----------------
bool modeAuto = false;
void clignoter(uint8_t fois) {
  for (uint8_t i = 0; i < fois; i++) {
    digitalWrite(BROCHE_LED, HIGH); delay(90);
    digitalWrite(BROCHE_LED, LOW);  delay(90);
  }
}
void majLed() {
  bool allumee = mesureFraiche();
  if (modeAuto) allumee = (millis() / 500) % 2;  // clignote lentement en mode Auto
  digitalWrite(BROCHE_LED, allumee ? HIGH : LOW);
}

// ---------------- Pesée ----------------
void taperPoids(long g) {
  if (DECIMALES == 0) {
    char b[12]; snprintf(b, sizeof(b), "%ld", g);
    for (char *p = b; *p; p++) taperChiffre(*p - '0');
  } else {
    long diviseur = DECIMALES == 3 ? 1 : 10;
    long valeur = (g + diviseur / 2) / diviseur;  // arrondi (2 décimales : au centième de kg)
    long entier = valeur / (DECIMALES == 3 ? 1000 : 100);
    long reste = valeur % (DECIMALES == 3 ? 1000 : 100);
    char b[12]; snprintf(b, sizeof(b), "%ld", entier);
    for (char *p = b; *p; p++) taperChiffre(*p - '0');
    taperSeparateur();
    char r[4]; snprintf(r, sizeof(r), DECIMALES == 3 ? "%03ld" : "%02ld", reste);
    for (char *p = r; *p; p++) taperChiffre(*p - '0');
  }
  if (APRES_PESEE == 1) appuyer(0, CODE_ENTREE);
  if (APRES_PESEE == 2) appuyer(0, CODE_TAB);
}

// Attend une mesure stable et valable ; renvoie false (et clignote) sinon.
bool peser(long &g) {
  uint32_t debut = millis();
  while (millis() - debut < ATTENTE_STABLE_MS) {
    lireBalance();
    if (mesureFraiche() && derniere.stable && !derniere.surcharge && derniere.grammes > 0) {
      g = derniere.grammes;
      return true;
    }
    delay(5);
  }
  if (!mesureFraiche()) clignoter(2);        // balance muette : 2 éclairs
  else if (derniere.surcharge) clignoter(4); // surcharge : 4 éclairs
  else clignoter(3);                         // instable ou négatif : 3 éclairs
  return false;
}

long dernierTape = 0;
void automatisme() {
  if (!modeAuto || !mesureFraiche() || !derniere.stable || derniere.surcharge) return;
  long g = derniere.grammes;
  if (g < SEUIL_ZERO_G) { dernierTape = 0; return; }        // plateau vidé
  if (labs(g - dernierTape) < SEUIL_ECART_G) return;        // déjà tapé
  taperPoids(g);
  dernierTape = g;
}

// ---------------- Clavier matriciel ----------------
bool etat[4][4], brut[4][4];
uint32_t change[4][4];

void action(const Touche &t) {
  switch (t.action) {
    case CHIFFRE:     taperChiffre(t.valeur); break;
    case DOUBLE_ZERO: taperChiffre(0); taperChiffre(0); break;
    case SEPARATEUR:  taperSeparateur(); break;
    case EFFACER:     appuyer(0, CODE_EFFACER); break;
    case ENTREE:      appuyer(0, CODE_ENTREE); break;
    case TAB:         appuyer(0, CODE_TAB); break;
    case PESER: { long g; if (peser(g)) { taperPoids(g); dernierTape = g; } break; }
    case AUTO:
      if (AUTO_PERMIS) { modeAuto = !modeAuto; dernierTape = mesureFraiche() ? derniere.grammes : 0; }
      else clignoter(1);
      break;
    default: break;
  }
}

void scanner() {
  for (uint8_t r = 0; r < 4; r++) {
    pinMode(LIGNES[r], OUTPUT);
    digitalWrite(LIGNES[r], LOW);
    delayMicroseconds(30);
    for (uint8_t c = 0; c < 4; c++) {
      bool appuye = digitalRead(COLONNES[c]) == LOW;
      if (appuye != brut[r][c]) { brut[r][c] = appuye; change[r][c] = millis(); }
      if (brut[r][c] != etat[r][c] && millis() - change[r][c] >= ANTI_REBOND_MS) {
        etat[r][c] = brut[r][c];
        if (etat[r][c]) {
          if (MODE_TEST) { taperChiffre(r + 1); taperChiffre(c + 1); appuyer(0, CODE_ENTREE); }
          else action(TOUCHES[r][c]);
        }
      }
    }
    pinMode(LIGNES[r], INPUT);   // rangée au repos : haute impédance
  }
}

// Touche en haut à gauche maintenue en branchant : le XIAO redémarre en mode
// chargement (comme avec le bouton B), pour téléverser un nouveau programme.
bool toucheChargementMaintenue() {
  pinMode(LIGNES[0], OUTPUT);
  digitalWrite(LIGNES[0], LOW);
  delay(5);
  bool appuye = digitalRead(COLONNES[0]) == LOW;
  pinMode(LIGNES[0], INPUT);
  return appuye;
}

void setup() {
  for (uint8_t r = 0; r < 4; r++) pinMode(LIGNES[r], INPUT);
  for (uint8_t c = 0; c < 4; c++) pinMode(COLONNES[c], INPUT_PULLUP);
  pinMode(BROCHE_LED, OUTPUT);
  if (toucheChargementMaintenue()) {
    digitalWrite(BROCHE_LED, HIGH);               // LED fixe : mode chargement
    delay(300);
    usb_persist_restart(RESTART_BOOTLOADER);
  }
  Serial1.begin(VITESSE, FORMAT_SERIE, RX_A, -1); // réception seule : rien n'est envoyé à la balance
  Serial2.begin(VITESSE, FORMAT_SERIE, RX_B, -1);
  USB.productName("${nom}");
${o.disposition === 'pave' ? '  clavier.onEvent(ARDUINO_USB_HID_KEYBOARD_LED_EVENT, evenementClavier);\n' : ''}  clavier.begin();
  USB.begin();
  clignoter(3);                                   // démarrage
}

void loop() {
${o.disposition === 'pave' ? '  allumerVerrNum();                               // dès que l\'appareil signale le Verr Num éteint\n' : ''}  lireBalance();
  scanner();
  automatisme();
  majLed();
  delay(2);
}
`;
  }

  var api = { generer: generer, DEFAUT: DEFAUT, ACTIONS: ACTIONS, SERIES: SERIES };
  if (typeof module !== 'undefined') module.exports = api;
  else global.Firmware = api;
})(this);
