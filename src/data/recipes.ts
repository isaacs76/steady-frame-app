export type Recipe = {
  id: string;
  name: string;
  category: string;
  prepTime: string;
  calories: number;
  benefit: string;
  timing: string;
  ingredients: string[];
};

export const categories = [
  { id: "breakfast", label: "Petit-déjeuner", emoji: "🌅" },
  { id: "snack", label: "Collation", emoji: "🍎" },
  { id: "lunch", label: "Déjeuner", emoji: "🥗" },
  { id: "dinner", label: "Dîner", emoji: "🍽️" },
  { id: "pre-workout", label: "Pré-séance", emoji: "💪" },
  { id: "post-workout", label: "Post-séance", emoji: "🔄" },
];

export const recipes: Recipe[] = [
  // Petit-déjeuner
  { id: "b1", name: "Porridge protéiné banane-cannelle", category: "breakfast", prepTime: "10 min", calories: 380, benefit: "Énergie longue durée", timing: "Matin", ingredients: ["Flocons d'avoine", "Whey vanille", "Banane", "Cannelle", "Lait d'amande"] },
  { id: "b2", name: "Œufs brouillés avocat", category: "breakfast", prepTime: "8 min", calories: 420, benefit: "Satiété et bons lipides", timing: "Matin", ingredients: ["3 œufs", "Demi-avocat", "Pain complet", "Sel, poivre"] },
  { id: "b3", name: "Smoothie bowl fruits rouges", category: "breakfast", prepTime: "5 min", calories: 310, benefit: "Antioxydants et vitamines", timing: "Matin", ingredients: ["Fruits rouges surgelés", "Banane", "Yaourt grec", "Granola", "Graines de chia"] },
  { id: "b4", name: "Pancakes protéinés", category: "breakfast", prepTime: "15 min", calories: 350, benefit: "Protéines et plaisir", timing: "Matin", ingredients: ["Flocons d'avoine mixés", "Whey", "Œuf", "Banane", "Levure"] },
  { id: "b5", name: "Tartines ricotta miel noix", category: "breakfast", prepTime: "5 min", calories: 340, benefit: "Équilibre et saveur", timing: "Matin", ingredients: ["Pain de seigle", "Ricotta", "Miel", "Noix", "Cannelle"] },
  { id: "b6", name: "Yaourt grec granola maison", category: "breakfast", prepTime: "3 min", calories: 290, benefit: "Rapidité et protéines", timing: "Matin", ingredients: ["Yaourt grec 0%", "Granola", "Myrtilles", "Miel"] },

  // Collation
  { id: "s1", name: "Pomme + beurre d'amande", category: "snack", prepTime: "2 min", calories: 210, benefit: "Satiété rapide", timing: "10h ou 16h", ingredients: ["Pomme", "1 c.s. beurre d'amande"] },
  { id: "s2", name: "Energy balls cacao", category: "snack", prepTime: "15 min", calories: 180, benefit: "Énergie sans sucre ajouté", timing: "16h", ingredients: ["Dattes", "Cacao", "Flocons d'avoine", "Beurre de cacahuète", "Coco râpée"] },
  { id: "s3", name: "Fromage blanc + fruits secs", category: "snack", prepTime: "2 min", calories: 200, benefit: "Protéines et minéraux", timing: "10h ou 16h", ingredients: ["Fromage blanc 0%", "Amandes", "Raisins secs"] },
  { id: "s4", name: "Banana bread protéiné (tranche)", category: "snack", prepTime: "5 min", calories: 190, benefit: "Plaisir sain", timing: "16h", ingredients: ["Banane", "Farine d'avoine", "Whey", "Œuf", "Miel"] },
  { id: "s5", name: "Bâtonnets légumes + houmous", category: "snack", prepTime: "5 min", calories: 150, benefit: "Fibres et satiété", timing: "16h", ingredients: ["Carottes", "Concombre", "Céleri", "Houmous"] },
  { id: "s6", name: "Shaker protéiné simple", category: "snack", prepTime: "2 min", calories: 130, benefit: "Apport protéines rapide", timing: "Post-entraînement", ingredients: ["Whey", "Eau ou lait d'amande"] },

  // Déjeuner
  { id: "l1", name: "Bowl poulet quinoa légumes", category: "lunch", prepTime: "20 min", calories: 520, benefit: "Complet et équilibré", timing: "Midi", ingredients: ["Poulet grillé", "Quinoa", "Brocoli", "Carotte", "Sauce soja"] },
  { id: "l2", name: "Salade complète thon avocat", category: "lunch", prepTime: "10 min", calories: 450, benefit: "Oméga-3 et satiété", timing: "Midi", ingredients: ["Thon en boîte", "Avocat", "Tomates cerises", "Roquette", "Huile d'olive"] },
  { id: "l3", name: "Wrap dinde crudités", category: "lunch", prepTime: "8 min", calories: 380, benefit: "Léger et protéiné", timing: "Midi", ingredients: ["Tortilla complète", "Dinde", "Laitue", "Tomate", "Moutarde"] },
  { id: "l4", name: "Pâtes complètes bolognaise légère", category: "lunch", prepTime: "25 min", calories: 550, benefit: "Énergie et réconfort", timing: "Midi", ingredients: ["Pâtes complètes", "Bœuf haché 5%", "Tomates", "Oignon", "Ail"] },
  { id: "l5", name: "Buddha bowl saumon", category: "lunch", prepTime: "15 min", calories: 490, benefit: "Oméga-3 et vitamines", timing: "Midi", ingredients: ["Saumon", "Riz complet", "Edamame", "Avocat", "Sauce sésame"] },
  { id: "l6", name: "Soupe lentilles corail", category: "lunch", prepTime: "20 min", calories: 350, benefit: "Fibres et protéines végétales", timing: "Midi", ingredients: ["Lentilles corail", "Carottes", "Oignon", "Curcuma", "Lait de coco"] },

  // Dîner
  { id: "d1", name: "Filet de poisson vapeur + légumes", category: "dinner", prepTime: "15 min", calories: 350, benefit: "Digestion facile", timing: "Soir", ingredients: ["Cabillaud", "Courgette", "Haricots verts", "Citron", "Huile d'olive"] },
  { id: "d2", name: "Omelette aux épinards", category: "dinner", prepTime: "10 min", calories: 320, benefit: "Protéines et fer", timing: "Soir", ingredients: ["3 œufs", "Épinards frais", "Feta", "Herbes de Provence"] },
  { id: "d3", name: "Poulet grillé patate douce", category: "dinner", prepTime: "25 min", calories: 450, benefit: "Récupération musculaire", timing: "Soir", ingredients: ["Blanc de poulet", "Patate douce", "Huile de coco", "Thym"] },
  { id: "d4", name: "Salade tiède quinoa chèvre", category: "dinner", prepTime: "15 min", calories: 380, benefit: "Léger et savoureux", timing: "Soir", ingredients: ["Quinoa", "Chèvre frais", "Noix", "Mâche", "Miel"] },
  { id: "d5", name: "Tartare de saumon maison", category: "dinner", prepTime: "10 min", calories: 300, benefit: "Oméga-3 et fraîcheur", timing: "Soir", ingredients: ["Saumon frais", "Avocat", "Citron vert", "Coriandre", "Sésame"] },
  { id: "d6", name: "Velouté de butternut", category: "dinner", prepTime: "20 min", calories: 250, benefit: "Réconfort et légèreté", timing: "Soir", ingredients: ["Butternut", "Oignon", "Crème légère", "Muscade", "Graines de courge"] },

  // Pré-séance
  { id: "pw1", name: "Banane + flocons d'avoine", category: "pre-workout", prepTime: "3 min", calories: 250, benefit: "Énergie disponible rapidement", timing: "1h avant", ingredients: ["Banane", "Flocons d'avoine", "Miel"] },
  { id: "pw2", name: "Tartine beurre de cacahuète", category: "pre-workout", prepTime: "3 min", calories: 280, benefit: "Énergie durable", timing: "1h30 avant", ingredients: ["Pain complet", "Beurre de cacahuète", "Banane"] },
  { id: "pw3", name: "Compote + amandes", category: "pre-workout", prepTime: "1 min", calories: 180, benefit: "Glucides rapides + lipides", timing: "45 min avant", ingredients: ["Compote sans sucre ajouté", "Amandes"] },
  { id: "pw4", name: "Riz soufflé + whey", category: "pre-workout", prepTime: "3 min", calories: 220, benefit: "Digestion rapide", timing: "1h avant", ingredients: ["Galettes de riz", "Whey", "Miel"] },
  { id: "pw5", name: "Smoothie banane avoine", category: "pre-workout", prepTime: "5 min", calories: 300, benefit: "Énergie complète", timing: "1h avant", ingredients: ["Banane", "Avoine", "Lait", "Miel"] },
  { id: "pw6", name: "Dattes + noix de cajou", category: "pre-workout", prepTime: "1 min", calories: 200, benefit: "Boost rapide", timing: "30 min avant", ingredients: ["3 dattes", "Noix de cajou"] },

  // Post-séance
  { id: "po1", name: "Shaker whey + banane", category: "post-workout", prepTime: "3 min", calories: 280, benefit: "Récupération rapide", timing: "Dans les 30 min", ingredients: ["Whey", "Banane", "Eau"] },
  { id: "po2", name: "Bowl riz poulet", category: "post-workout", prepTime: "15 min", calories: 480, benefit: "Recharge glycogène + protéines", timing: "Dans l'heure", ingredients: ["Riz blanc", "Poulet", "Sauce soja", "Brocoli"] },
  { id: "po3", name: "Yaourt + granola + miel", category: "post-workout", prepTime: "3 min", calories: 320, benefit: "Protéines et glucides", timing: "Dans les 30 min", ingredients: ["Yaourt grec", "Granola", "Miel", "Fruits frais"] },
  { id: "po4", name: "Smoothie récupération", category: "post-workout", prepTime: "5 min", calories: 350, benefit: "Complet et rapide", timing: "Dans les 30 min", ingredients: ["Whey", "Banane", "Beurre de cacahuète", "Lait d'amande", "Miel"] },
  { id: "po5", name: "Pâtes au thon express", category: "post-workout", prepTime: "12 min", calories: 450, benefit: "Recharge complète", timing: "Dans l'heure", ingredients: ["Pâtes", "Thon", "Huile d'olive", "Tomate", "Basilic"] },
  { id: "po6", name: "Tartine œuf + avocat", category: "post-workout", prepTime: "8 min", calories: 380, benefit: "Protéines et bons lipides", timing: "Dans l'heure", ingredients: ["Pain complet", "Œuf poché", "Avocat", "Sel, poivre"] },
];
