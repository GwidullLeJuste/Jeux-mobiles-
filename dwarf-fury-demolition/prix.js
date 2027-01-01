// Tous les prix du magasin, au même endroit. Pièces du jeu ; une salle rapporte environ 10 à 80 pièces.
export const ARMES=[0,1500,2000,3500,5000,7000,10000,12000];
// niveau suivant d'une arme déjà achetée : prix de base x 1,45 à chaque niveau, +12 % de dégâts
export const NIVEAU=n=>Math.round(120*1.45**n),BONUS=.12;
// améliorations permanentes de la forge
export const FORGE=n=>Math.round(30*1.32**n);
// héros : très chers en pièces, ou en argent réel (simulé dans cette version, rien n'est payé)
export const HEROS=[0,10000,16000,25000,40000,60000,75000,90000],EUROS=[0,2.99,3.99,4.99,5.99,7.99,8.99,9.99];
// cosmétiques : tenues, traînées, finitions d'arme (le premier de chaque ligne est gratuit)
export const STYLE=[[0,3000,5000,8000],[0,800,1500,2500,6000],[0,4000,7000,10000]];
// démo en ligne : armes, héros et styles tous disponibles sans rien dépenser. Mettre false pour la vraie version.
export const DEMO=true;
// cadeaux du calendrier, un par jour de connexion, connus d'avance (aucun tirage au sort) : c pièces, f niveau de forge, a niveau de l'arme en main, s style pas encore possédé
// une fois tous les styles gagnés, le septième jour donne SANS_STYLE pièces. Chaque semaine finie : +10 % de pièces, dix semaines au plus
export const CADEAUX=[{c:150},{c:250},{f:1},{c:500},{a:1},{c:1000},{s:1,c:1000}],SANS_STYLE=3000,SEMAINE=n=>1+.1*Math.min(10,n);
