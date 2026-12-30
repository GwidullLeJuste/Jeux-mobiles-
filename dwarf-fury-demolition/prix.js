// Tous les prix du magasin, au même endroit. Pièces du jeu ; une salle rapporte environ 10 à 80 pièces.
export const ARMES=[0,1500,2500,4000,6000,8000,12000];
// niveau suivant d'une arme déjà achetée : prix de base x 1,45 à chaque niveau, +12 % de dégâts
export const NIVEAU=n=>Math.round(120*1.45**n),BONUS=.12;
// améliorations permanentes de la forge
export const FORGE=n=>Math.round(30*1.32**n);
