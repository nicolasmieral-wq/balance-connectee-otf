# Feuille de route du pavé balance OTF

État actuel : **v0.1**. Circuits commandés, pièces reçues, capuchons gravés validés à l'impression (logement 4,15 mm). Pavé encore non monté et non testé avec la balance.

Rappel valable pour toutes les versions : une balance qui transmet son poids à une caisse doit être homologuée, et l'homologation porte sur l'ensemble balance + liaison + caisse. Les touches **Peser** et **Auto** restent réservées aux essais sur une ferme de démonstration, quelle que soit la version ou la marque de balance.

---

## v0.1 : à terminer d'abord

- [ ] Monter le premier pavé (étapes F à L de la page du kit). Premier montage : barrettes du XIAO difficiles à souder après les boutons, ordre de soudure corrigé.
- [x] Programme de test des touches dans le générateur (chaque touche tape « rangée colonne »).
- [ ] Tester les 16 touches sur tablette Android et sur iPad (adaptateur Lightning).
- [ ] Tester avec l'Elicom S300FM : noter si les poids arrivent par **D7** (RJ12 broche 5) ou par **D8** (broche 4).
- [ ] Ajouter au programme un petit mode test : la LED fait 1 éclair si les trames arrivent sur D7, 2 si elles arrivent sur D8.
- [ ] Confirmer le diamètre des trous ronds du couvercle (12,6 mm) avec les capuchons imprimés.
- [ ] Ajouter l'option « trous ronds » au générateur de boîtier en ligne.

## v0.2 : sans fil et sur batterie

But : un pavé autonome, sans câble sur le stand, qui peut aussi recharger la tablette.

**Bluetooth + USB automatique (programme seulement)**
- [x] Le pavé se présente en clavier Bluetooth (BLE HID) sous le nom choisi dans le générateur. *Écrit le 10 déc. 2026, compile, pas encore essayé sur le pavé.*
- [x] Quand la tablette le reconnaît par le câble USB, il passe en clavier USB. Une fois débranché, il repasse en Bluetooth.
- [x] Ajouter au générateur un réglage « Connexion » : USB seulement / Bluetooth seulement / automatique.
- [ ] Signaux de la LED : clignotement lent pendant que le Bluetooth attend la tablette, lumière fixe une fois connecté.
- [ ] Tester l'association et la reconnexion automatique sur Android et sur iPad. Le Bluetooth évite l'adaptateur Lightning.

**Batterie type power bank**
- [ ] Module de power bank tout fait, avec protection des accus, une sortie USB-C (de préférence PD) et une entrée de recharge USB-C.
- [ ] Deux accus 18650 de marque : environ 25 Wh, soit environ 20 Wh rendus à la tablette. C'est assez pour un marché.
- [ ] Le XIAO est alimenté par la sortie 5 V du module, sur sa broche 5V, **à travers une diode Schottky** : sans elle, la batterie renverrait du courant vers la tablette quand le câble USB est branché.
- [ ] La tablette se recharge par un câble séparé, branché sur la sortie du module. Ce câble ne transporte que du courant, pas de données.
- [ ] Interrupteur : celui du module, ou un interrupteur à glissière dans le boîtier. À terme, on peut le mettre sur le circuit imprimé (voir plus bas).
- [ ] Précaution d'usage : pas de pavé en plein soleil sur le stand.

**Jauge batterie avec la LED**
- [ ] Deux résistances de 100 kΩ en série entre le + des accus et la masse ; le point milieu va sur une entrée du XIAO. Consommation d'environ 20 µA.
- [ ] Entrée utilisée : D8 si l'essai v0.1 montre que la balance parle sur D7. Sinon, une pastille au dos du XIAO.
- [ ] Affichage :
  - de 1 à 4 éclairs à l'allumage, et aussi quand on maintient Effacer 2 secondes. 4 = plus de 75 %, 3 = 50 à 75 %, 2 = 25 à 50 %, 1 = moins de 25 % ;
  - un double éclair toutes les 10 s sous environ 15 %.
- [ ] Seuils de départ : 4,2 V (pleine) à 3,3 V (vide). À ajuster après un vrai marché.
- [ ] Autre possibilité : si le module a sa propre jauge à 4 LED, la rendre visible à travers le boîtier.

**Boîtier**
- [ ] Boîtier épaissi d'environ 2 cm, même surface, avec logement des accus et du module.
- [ ] Prévoir les ouvertures : sortie USB-C vers la tablette, entrée de recharge, interrupteur, voyants du module.

**Circuit (facultatif pour la v0.2)**
- [ ] Écarter les barrettes du XIAO (J2, J3) des boutons SW1, SW5 et SW9 : à 1,2 mm des boutons, on ne peut pas les souder une fois les boutons posés (constaté au premier montage). En attendant, l'ordre de soudure de la page du kit a été changé : barrettes d'abord, boutons ensuite, XIAO à la fin.
- [ ] Mettre sur le circuit l'interrupteur à glissière, le connecteur de batterie, la diode et le pont de mesure.

## v2 : compatible avec d'autres marques de balances

But : que des collègues puissent utiliser le pavé avec une autre balance que l'Elicom S300FM.

**Les fils**
- [ ] Écouter les 6 broches de la prise au lieu de 2, avec un récepteur RS232 à 5 entrées (par exemple MAX3243) à la place du MAX3232. Le programme garde la broche qui envoie des trames valides.
- [ ] Choix de la masse : un sélecteur à 6 positions ou des cavaliers, en se guidant sur la LED. C'est une solution simple, robuste et soudable à la main.
- [ ] Pistes plus automatiques, à étudier plus tard :
  - le boîtier essaie lui-même chaque broche comme masse, avec des interrupteurs électroniques qui tiennent les ±12 V ;
  - ou il mesure la tension de chaque broche : la sortie au repos est à −5 à −12 V par rapport à la masse.
- [ ] Adaptateurs pour les autres prises : RJ11, RJ45, DB9.

**La langue de la balance**
- [x] Mode expert dans le générateur : format Elicom ou générique, vitesse libre, bits/parité/arrêt, entrée écoutée, unité, stabilité (répétitions ou texte), texte de surcharge, seuils. *Écrit et vérifié sur ordinateur, pas encore essayé sur une balance.*
- [ ] Détecter automatiquement la vitesse (2400, 4800, 9600, 19200 bauds) et le format (8 bits sans parité, 7 bits parité paire).
- [ ] Lecture générique du poids : un nombre, avec ou sans « kg » ou « g ».
- [ ] Stabilité jugée par le boîtier lui-même : la même valeur reçue 4 ou 5 fois de suite. Ça marche pour toutes les marques.
- [ ] Profils par marque dans le générateur : brochage, réglages et, si besoin, commande de demande de poids. Certaines balances, par exemple Mettler Toledo, Dibal ou une partie des CAS, n'envoient le poids que sur demande, et le pavé devrait alors émettre vers la balance. Chaque collègue qui fait marcher sa balance ajoute son profil.
- [ ] Balances USB : en mode Bluetooth, la prise USB du XIAO est libre et pourrait lire une balance USB. À étudier.

---

Toute idée ou retour d'essai est bienvenu : ouvrir une « issue » sur le dépôt GitHub.
