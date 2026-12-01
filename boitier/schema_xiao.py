"""Schéma de montage du XIAO (barrettes standard, cale imprimée amovible). Usage : python3 schema_xiao.py sortie.png"""
import sys
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle

plt.rcParams['font.family'] = 'DejaVu Sans'
fig, axs = plt.subplots(1, 2, figsize=(14, 6.4), gridspec_kw={'width_ratios': [1, 1.5]})


def R(ax, x, y, w, h, fc, ec='#222', lw=1, **k):
    ax.add_patch(Rectangle((x, y), w, h, facecolor=fc, edgecolor=ec, linewidth=lw, **k))


def T(ax, x, y, s, **k):
    k.setdefault('fontsize', 11)
    ax.text(x, y, s, **k)


def fleche(ax, a, b, **k):
    ax.annotate('', xy=a, xytext=b, arrowprops=dict(arrowstyle='->', lw=k.pop('lw', 1.2), **k))


# ---- 1. La cale imprimée (vue de dessus)
ax = axs[0]
ax.set_title('1. La cale imprimée (cales-xiao.stl), vue de dessus', fontsize=13, weight='bold', loc='left')
R(ax, 0.5, 2.6, 24.5, 6.5, '#f2d22e')
bords = [0.5] + [x for i in range(7) for x in (3.5 + i * 2.54 - 0.55, 3.5 + i * 2.54 + 0.55)] + [19.24 + 3.5 - 0.5]
for x0, x1 in zip(bords[0::2], bords[1::2]):
    R(ax, x0, 1.5, x1 - x0, 1.2, '#f2d22e', lw=0.6)
for i in range(7):
    R(ax, 3.5 + i * 2.54 - 0.32, 1.78, 0.64, 0.64, '#c9a227', lw=0.5)
T(ax, 0.5, 0.2, 'les broches entrent dans les fentes', fontsize=10)
T(ax, 7, 5.5, 'épaisseur 2,5 mm', fontsize=10)
fleche(ax, (12, 12.3), (12, 9.6), lw=1.8, color='#1f6b45')
T(ax, 12.6, 10.8, 'après soudure : tirer vers l\'extérieur', fontsize=10, color='#1f6b45')
T(ax, 0.5, -2.6, 'Une cale par rangée de broches. Le bloc de plastique\nde la barrette (2,5 mm) + la cale (2,5 mm) = 5 mm.', fontsize=10)
ax.set_xlim(0, 27)
ax.set_ylim(-4, 14)
ax.axis('off')
ax.set_aspect('equal')

# ---- 2. Vue de face, montée
ax = axs[1]
ax.set_title('2. Monté dans le boîtier (vue de face, prise USB à gauche)', fontsize=13, weight='bold', loc='left')
R(ax, -3, 0, 27, 2, '#f2d22e', lw=0.8)                       # fond
R(ax, -3, 0, 2, 8, '#f2d22e', lw=0.8)                        # paroi sous l'ouverture
ax.plot([-3, -3, -1, -1], [8, 18, 18, 8], color='#1f6b45', lw=1, ls='--')
T(ax, -3.4, 4, 'paroi\ngauche', fontsize=8.5, ha='right', va='center')
T(ax, -3.4, 13, 'ouverture\nUSB\n(8 à 18 mm)', fontsize=8.5, ha='right', va='center', color='#1f6b45')
R(ax, 0.7, 17, 23, 1.6, '#2e8b57')                           # circuit
R(ax, 2.3, 14.5, 16.5, 2.5, '#333', alpha=0.9)               # bloc de la barrette, contre le circuit
R(ax, 1.8, 12, 17.5, 2.5, '#f2d22e', alpha=0.55, ls='--')     # cale imprimée, retirée après soudure
for i in range(7):
    R(ax, 3.2 + 2.54 * i, 9.1, 0.3, 11.5, '#c9a227', lw=0.5)
R(ax, -0.3, 10.8, 21, 1.2, '#1a5fa0')                        # XIAO
R(ax, -1.2, 12, 6.5, 3.2, '#ddd', lw=0.8)                    # USB-C
T(ax, 2.0, 13.3, 'USB-C', fontsize=8, ha='center')
R(ax, -1.2, 15.2, 6.5, 0.3, '#e8a33d', lw=0.3)               # ruban
for x in (2.6, 15.1):
    R(ax, x - 0.3, 16.3, 0.6, 0.7, '#999', lw=0.5)            # pattes SW5 / SW6
X = 26.5
labels = [
    (21.6, 'pattes des boutons SW5, SW6 : coupées au ras', (15.1, 16.6), '#222'),
    (19.2, 'circuit, posé sur les plots (17 mm)', (23.5, 17.8), '#222'),
    (16.6, 'ruban isolant (Kapton) sur la prise USB-C\net sur le capot métallique du XIAO', (5.2, 15.35), '#a8612b'),
    (13.3, 'bloc de la barrette (2,5 mm) + cale imprimée\n(2,5 mm, retirée après soudure) = 5 mm', (19.3, 13.3), '#222'),
    (9.8, 'XIAO, capot et prise USB-C vers le HAUT ;\nsoudures sur sa face plate, en bas', (20.6, 11.4), '#222'),
]
for y, txt, cible, col in labels:
    T(ax, X, y, txt, fontsize=10, color=col, va='center', weight='bold' if '= 5 mm' in txt else 'normal')
    fleche(ax, cible, (X - 0.3, y), lw=0.8, color=col)
ax.set_xlim(-8, 52)
ax.set_ylim(-1, 23)
ax.axis('off')
ax.set_aspect('equal')

plt.tight_layout()
plt.savefig(sys.argv[1] if len(sys.argv) > 1 else 'montage-xiao.png', dpi=130, facecolor='white')
