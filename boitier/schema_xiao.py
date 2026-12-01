"""Schéma de montage du XIAO (barrettes standard, deux blocs empilés). Usage : python3 schema_xiao.py sortie.png"""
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


# ---- 1. Préparer la barrette
ax = axs[0]
ax.set_title('1. Préparer chaque morceau de 7 broches', fontsize=13, weight='bold', loc='left')
for i in range(3):
    R(ax, 1.15 + i * 1.3, 0, 0.3, 11.5, '#c9a227', lw=0.5)
R(ax, 0.7, 3, 4.0, 2.5, '#333')
T(ax, 5.1, 4.0, 'bloc d\'origine (2,5 mm)')
R(ax, 0.7, 8.6, 4.0, 2.5, '#777', ls='--')
T(ax, 5.1, 9.4, 'bloc vide, pris sur un\nautre morceau (2,5 mm)')
fleche(ax, (2.7, 5.7), (2.7, 8.4), lw=1.8, color='#1f6b45')
T(ax, 5.1, 6.8, 'le faire glisser\njusqu\'au contact', fontsize=10, color='#1f6b45')
T(ax, 0.2, 12.2, 'côté long : ira dans le circuit', fontsize=10)
T(ax, 0.2, -1.4, 'côté court (3 mm) : ira dans le XIAO', fontsize=10)
T(ax, 0.2, -3.6, 'Bloc vide : sur un autre morceau de 7, arrache les\nbroches à la pince une par une (ou pousse-les sur la table).',
  fontsize=9.5, color='#555')
ax.set_xlim(0, 11)
ax.set_ylim(-4.8, 14)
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
R(ax, 2.3, 12, 16.5, 2.5, '#333', alpha=0.85)                # bloc d'origine
R(ax, 2.3, 14.5, 16.5, 2.5, '#777', alpha=0.85)              # bloc vide
for i in range(7):
    R(ax, 3.2 + 2.54 * i, 9.4, 0.3, 11.0, '#c9a227', lw=0.5)
R(ax, -0.3, 10.8, 21, 1.2, '#1a5fa0')                        # XIAO
R(ax, -1.2, 12, 6.5, 3.2, '#ddd', lw=0.8)                    # USB-C
T(ax, 2.0, 13.3, 'USB-C', fontsize=8, ha='center')
R(ax, -1.2, 15.2, 6.5, 0.3, '#e8a33d', lw=0.3)               # ruban
for x in (2.6, 15.1):
    R(ax, x - 0.3, 16.3, 0.6, 0.7, '#999', lw=0.5)            # pattes SW5 / SW6
X = 26.5
labels = [
    (21.0, 'pattes des boutons SW5, SW6 : coupées au ras', (15.1, 16.6), '#222'),
    (18.6, 'circuit, posé sur les plots (17 mm)', (23.5, 17.8), '#222'),
    (16.0, 'ruban isolant (Kapton) sur la prise USB-C\net sur le capot métallique du XIAO', (5.2, 15.35), '#a8612b'),
    (13.2, '2 blocs empilés = 5 mm', (18.8, 14.5), '#222'),
    (10.6, 'XIAO, capot et prise USB-C vers le HAUT ;\nsoudures sur sa face plate, en bas', (20.6, 11.4), '#222'),
]
for y, txt, cible, col in labels:
    T(ax, X, y, txt, fontsize=10, color=col, va='center', weight='bold' if '5 mm' in txt else 'normal')
    fleche(ax, cible, (X - 0.3, y), lw=0.8, color=col)
ax.set_xlim(-8, 52)
ax.set_ylim(-1, 23)
ax.axis('off')
ax.set_aspect('equal')

plt.tight_layout()
plt.savefig(sys.argv[1] if len(sys.argv) > 1 else 'montage-xiao.png', dpi=130, facecolor='white')
