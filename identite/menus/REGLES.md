# Identité des menus : règles d'intégration

État : validé par Ludwig le 26/12/2026 (« Oui, mets-le »).

Fichiers : `menus.css` (à inclure dans la source), `fonts/` (DynaPuff et Mochiy Pop One, licence OFL, à copier avec le jeu), `exemple.html` (tous les éléments, cinq couleurs).

1. Poser `data-jeu` sur `<html>` : `feast-tycoon`, `dwarf-fury`, `bone-siege`, `pancake-moon`, `it-fits`. Seules les couleurs du jeu changent. Violet/rose et bleu/vert ont été montrés à Ludwig ; les trois autres palettes sont des propositions.
2. Supprimer les anciennes couleurs `--cream --clay --sun --lime --pink --ink` et la police Titan One.
3. Pas de fond crème, pas d'ombre floue, pas de dégradé sur les boutons. Le relief vient d'une ombre pleine couleur encre.
4. Titres, prix et gros nombres en Puff ; tout le reste en Mochiy. Pas de texte sous 12 px, pas de tout en majuscules.
5. Vert = acheter ou jouer. Rose = pub récompensée, toujours avec le mot « pub » écrit. Jaune = quantité ou élément actif. Gris violet = pas assez de pièces.
6. Images d'objets et de persos : vrais rendus 3D avec la classe `m-sticker`, qui débordent un peu de leur galet. Rendre les icônes à 320 px au moins. Éviter `m-sticker` sur un élément animé à chaque image (filtre coûteux).
7. Chaque jeu a son motif de fond discret dans `--motif` (fourchettes et miches pour Feast Tycoon, voir la feuille de Dwarf Fury (`--motif`)).
8. L'accueil : titre en galets, perso en gros devant le soleil, il parle dans une bulle `m-bulle`, puis Jouer. La phrase du perso est traduite comme le reste.
9. Inspiration douce d'Animal Crossing seulement : pas de feuille-logo, pas de nom, dessin ou police de Nintendo.
