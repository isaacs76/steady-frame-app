export type MindsetQuote = {
  id: number;
  quote: string;
  category: string;
};

// Pool of 60+ quotes organized by category, rotated daily
export const mindsetQuotes: MindsetQuote[] = [
  // Discipline
  { id: 1, quote: "La discipline, c'est choisir entre ce que tu veux maintenant et ce que tu veux vraiment.", category: "discipline" },
  { id: 2, quote: "Tu n'as pas besoin de motivation. Tu as besoin de constance.", category: "discipline" },
  { id: 3, quote: "Les résultats viennent de ce que tu fais quand personne ne regarde.", category: "discipline" },
  { id: 4, quote: "Chaque jour compte. Même les petits efforts s'additionnent.", category: "discipline" },
  { id: 5, quote: "La discipline est le pont entre tes objectifs et tes résultats.", category: "discipline" },
  { id: 6, quote: "Fais ce que tu dois faire, que tu en aies envie ou non.", category: "discipline" },
  { id: 7, quote: "Le cadre que tu te crées aujourd'hui construit la personne de demain.", category: "discipline" },
  { id: 8, quote: "La régularité bat l'intensité. Toujours.", category: "discipline" },
  { id: 9, quote: "Ce n'est pas la perfection qui compte, c'est la répétition.", category: "discipline" },
  { id: 10, quote: "Tenir son cadre est un acte de respect envers soi-même.", category: "discipline" },

  // Nutrition
  { id: 11, quote: "Manger bien n'est pas une restriction, c'est un investissement.", category: "nutrition" },
  { id: 12, quote: "Ton corps est le reflet de ce que tu lui donnes. Nourris-le avec intention.", category: "nutrition" },
  { id: 13, quote: "La meilleure alimentation est celle que tu tiens dans le temps.", category: "nutrition" },
  { id: 14, quote: "Bien manger, c'est se donner les moyens de performer.", category: "nutrition" },
  { id: 15, quote: "Chaque repas est une opportunité de te rapprocher de ton objectif.", category: "nutrition" },
  { id: 16, quote: "La nutrition, c'est de l'énergie, pas de la culpabilité.", category: "nutrition" },
  { id: 17, quote: "Simplifie ton assiette. Le corps sait ce dont il a besoin.", category: "nutrition" },
  { id: 18, quote: "Préparer ses repas, c'est préparer sa réussite.", category: "nutrition" },
  { id: 19, quote: "L'alimentation est le socle. Tout le reste en découle.", category: "nutrition" },
  { id: 20, quote: "Un bon repas est un acte de discipline, pas de privation.", category: "nutrition" },

  // Mental
  { id: 21, quote: "Le mental se muscle. Chaque difficulté est une répétition.", category: "mental" },
  { id: 22, quote: "Le doute est normal. L'abandon ne l'est pas.", category: "mental" },
  { id: 23, quote: "Ton dialogue intérieur détermine ta trajectoire.", category: "mental" },
  { id: 24, quote: "Ne laisse pas une mauvaise journée effacer une bonne semaine.", category: "mental" },
  { id: 25, quote: "Le calme est une force. Le contrôle de soi est une compétence.", category: "mental" },
  { id: 26, quote: "Accepte la difficulté. C'est elle qui te transforme.", category: "mental" },
  { id: 27, quote: "Arrête de te comparer. Compare-toi à toi-même d'hier.", category: "mental" },
  { id: 28, quote: "La patience est la marque des personnes qui construisent vraiment.", category: "mental" },
  { id: 29, quote: "Le stress ne disparaît pas. Tu apprends à le gérer.", category: "mental" },
  { id: 30, quote: "Protège ton énergie comme tu protèges ton temps.", category: "mental" },

  // Progression
  { id: 31, quote: "Le progrès ne se voit pas chaque jour. Mais il se construit chaque jour.", category: "progression" },
  { id: 32, quote: "1 % de mieux chaque jour, c'est 37 fois mieux en un an.", category: "progression" },
  { id: 33, quote: "Le succès est la somme de petites actions répétées avec constance.", category: "progression" },
  { id: 34, quote: "Ne cherche pas la transformation rapide. Cherche la direction.", category: "progression" },
  { id: 35, quote: "Chaque jour que tu tiens, tu prends de l'avance sur celui que tu étais.", category: "progression" },
  { id: 36, quote: "Le plateau n'est pas un échec. C'est une phase de consolidation.", category: "progression" },
  { id: 37, quote: "La constance crée la compétence. La compétence crée la confiance.", category: "progression" },
  { id: 38, quote: "Mesure tes progrès, pas ta perfection.", category: "progression" },
  { id: 39, quote: "Ce qui semble lent aujourd'hui sera puissant dans 6 mois.", category: "progression" },
  { id: 40, quote: "Avance, même lentement. L'important, c'est de ne pas s'arrêter.", category: "progression" },

  // Récupération
  { id: 41, quote: "Se reposer n'est pas abandonner. C'est recharger.", category: "recovery" },
  { id: 42, quote: "Le sommeil est l'arme secrète de ceux qui performent.", category: "recovery" },
  { id: 43, quote: "Un corps épuisé ne peut pas porter un esprit ambitieux.", category: "recovery" },
  { id: 44, quote: "Récupérer, c'est respecter le processus.", category: "recovery" },
  { id: 45, quote: "La qualité de ta récupération détermine la qualité de ton effort.", category: "recovery" },
  { id: 46, quote: "Savoir ralentir, c'est aussi de la discipline.", category: "recovery" },
  { id: 47, quote: "Ton corps parle. Écoute-le avant qu'il ne crie.", category: "recovery" },
  { id: 48, quote: "Le vrai progrès inclut des jours de pause.", category: "recovery" },
  { id: 49, quote: "Dormir est un acte de performance, pas de paresse.", category: "recovery" },
  { id: 50, quote: "L'équilibre n'est pas un luxe, c'est une nécessité.", category: "recovery" },

  // Objectifs
  { id: 51, quote: "Un objectif sans plan n'est qu'un souhait.", category: "goals" },
  { id: 52, quote: "Définis ce que tu veux. Puis agis chaque jour en conséquence.", category: "goals" },
  { id: 53, quote: "Les objectifs se découpent. Les résultats se construisent.", category: "goals" },
  { id: 54, quote: "Concentre-toi sur le processus. Les résultats suivront.", category: "goals" },
  { id: 55, quote: "Un objectif clair attire les bonnes décisions.", category: "goals" },
  { id: 56, quote: "N'abandonne pas ce que tu veux demain pour ce qui te tente aujourd'hui.", category: "goals" },
  { id: 57, quote: "Chaque action alignée te rapproche de ta cible.", category: "goals" },
  { id: 58, quote: "Fixe des objectifs. Pas des limites.", category: "goals" },
  { id: 59, quote: "Le focus est une ressource rare. Utilise-le pour ce qui compte.", category: "goals" },
  { id: 60, quote: "Ce que tu fais aujourd'hui est un vote pour la personne que tu deviens.", category: "goals" },
];

/**
 * Returns a daily quote based on the current date.
 * Different quote each day, cycles through all quotes.
 */
export const getDailyQuote = (): MindsetQuote => {
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000
  );
  return mindsetQuotes[dayOfYear % mindsetQuotes.length];
};

/**
 * Returns a quote matching a specific category for today.
 */
export const getDailyQuoteByCategory = (category: string): MindsetQuote => {
  const categoryQuotes = mindsetQuotes.filter((q) => q.category === category);
  if (categoryQuotes.length === 0) return getDailyQuote();
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000
  );
  return categoryQuotes[dayOfYear % categoryQuotes.length];
};
