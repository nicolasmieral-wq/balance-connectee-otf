"""Cales de soudure du XIAO (amovibles) : deux peignes de 2,5 mm d'épaisseur.

Barrette standard soudée bloc de plastique contre le dessous du circuit (2,5 mm),
+ peigne de 2,5 mm glissé entre ce bloc et le XIAO = 5 mm entre le circuit et le XIAO.
Les fentes s'ouvrent vers l'intérieur du XIAO : une fois le XIAO soudé, on tire
chaque peigne vers l'extérieur et il sort.

Usage : python3 generer_cale.py [dossier]
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from generer_boitier import ecrire_stl, verifier  # noqa: E402

EPAISSEUR = 2.5        # + 2,5 mm du bloc de la barrette = 5 mm
PAS = 2.54
FENTE = 1.1            # broche carrée de 0,64 mm (diagonale 0,9 mm)
DENT_INT = -0.5        # bout des dents, côté intérieur du XIAO (0 = axe des broches)
FOND_FENTE = 0.6       # fond des fentes, côté extérieur
LARGEUR_CORPS = 7.4    # partie pleine, à l'extérieur, pour tenir et tirer
X0, X1 = -3.5, 6 * PAS + 3.5
POIGNEE = 8.0          # languette au bout du peigne


def boite(x0, x1, y0, y1, z0, z1):
    p = [(x, y, z) for z in (z0, z1) for y in (y0, y1) for x in (x0, x1)]
    faces = [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]
    t = []
    for a, b, c, d in faces:
        t += [(p[a], p[b], p[c]), (p[a], p[c], p[d])]
    return t


def peigne(dy=0.0):
    t = boite(X0, X1 + POIGNEE, FOND_FENTE + dy, FOND_FENTE + LARGEUR_CORPS + dy, 0, EPAISSEUR)
    bords = [X0] + [x for i in range(7) for x in (i * PAS - FENTE / 2, i * PAS + FENTE / 2)] + [X1]
    for a, b in zip(bords[0::2], bords[1::2]):
        t += boite(a, b, DENT_INT + dy, FOND_FENTE + 0.3 + dy, 0, EPAISSEUR)   # chevauche le corps
    return t


if __name__ == '__main__':
    sortie = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
    sortie.mkdir(parents=True, exist_ok=True)
    tri = peigne(0) + peigne(12)
    print('boîte fermée :', verifier(boite(0, 1, 0, 1, 0, 1)))
    ecrire_stl(sortie / 'cales-xiao.stl', tri, 'cales-xiao')
    print('cales-xiao.stl :', len(tri), 'triangles')
