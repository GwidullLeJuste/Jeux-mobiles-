# Menus « forge » : règles

Remplace le kit cartoon. Pour les jeux au rendu réaliste (Dwarf Fury, Feast Tycoon, Bone Siege).

- Copier tout ce dossier dans `assets/ui/` du jeu et charger `menus.css`. Mêmes noms de classes qu'avant : `m-btn` (`jouer`, `go`, `pub`, `non`), `m-compteur`, `m-panneau`, `m-bulle > .nom`, `m-titre`, `m-jauge > i`. En plus : `m-rangee` (planche) et `m-niche` (case d'icône). `m-carte`, `m-galet`, `m-sticker`, `m-onglets` n'existent plus.
- `<html data-jeu="…">` change seulement la lueur (`--lueur`). Les matières restent les mêmes dans tous les jeux.
- Bronze : action principale, une seule par écran si possible. Fer : action secondaire. Rouge : pub, et le mot « Pub » est toujours écrit. Fer terne : impossible ou inactif.
- Fenêtre : dalle de pierre dans un cadre de fer. Ligne à toucher : planche. Icône : case creusée. Parole d'un personnage : parchemin avec plaque de nom.
- Titres en Grenze Gotisch, textes en Grenze. Titre du jeu en texte simple dans `h1.m-titre`, plus de galets par lettre.
- Accueil : la vraie scène 3D reste visible derrière, assombrie sur les bords. Pas de collines ni de soleil, pas de contour blanc.
- Images dessinées en 2x, utilisées en 9 tranches (`border-image`) : ne pas les étirer en `background`.
- Exemple complet : `dwarf-fury/index.html` (bloc `<style>` = `exemple-dwarf-fury.css`).
- Crédits à ajouter : Poly Haven (CC0), Grenze et Grenze Gotisch d'Omnibus-Type (OFL 1.1, licences dans `fonts/`).
