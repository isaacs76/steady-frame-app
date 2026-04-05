export type CraquageResponse = {
  message: string;
  action: string;
  refocus: string;
};

export const craquageMessages: CraquageResponse[] = [
  { message: "Tu n'as pas besoin de tout casser, juste de te recentrer.", action: "Bois un grand verre d'eau, maintenant.", refocus: "Rappelle-toi pourquoi tu as commencé." },
  { message: "Ce n'est pas un craquage qui te définit, c'est ce que tu fais après.", action: "Sors marcher 5 minutes, juste 5.", refocus: "Reste cohérent avec ton objectif." },
  { message: "La tentation est temporaire. Ton objectif est permanent.", action: "Respire profondément 10 fois, lentement.", refocus: "Tu es plus fort que cette envie." },
  { message: "Tu ne veux pas ce gâteau. Tu veux le sentiment de fierté de ne pas l'avoir mangé.", action: "Mange une pomme ou un fruit frais.", refocus: "Chaque petite victoire construit la suivante." },
  { message: "Pose-toi la question : dans 1h, tu seras fier d'avoir craqué ?", action: "Prépare-toi un thé ou une infusion.", refocus: "Pense à ta version de demain." },
  { message: "L'envie dure 10 minutes. Ta fierté dure toute la journée.", action: "Fais 20 squats maintenant, ici.", refocus: "Tu construis quelque chose de plus grand." },
  { message: "Tu n'as pas faim. Tu as une émotion à gérer.", action: "Écris ce que tu ressens en 3 mots.", refocus: "Reste aligné avec tes valeurs." },
  { message: "Craquer, c'est facile. Tenir, c'est ce qui fait la différence.", action: "Change de pièce, change d'environnement.", refocus: "Ce que tu fais maintenant définit demain." },
  { message: "La discipline, c'est ce que tu choisis quand personne ne regarde.", action: "Brosse-toi les dents. L'envie passera.", refocus: "Tu mérites mieux qu'un craquage." },
  { message: "Ce moment va passer. Ton objectif, lui, reste.", action: "Appelle quelqu'un ou envoie un message.", refocus: "Chaque jour de tenue est un jour de gagné." },
  { message: "Tu es à un choix de rester sur ta lancée.", action: "Fais 10 pompes ou 30 secondes de gainage.", refocus: "Ne sacrifie pas ce que tu veux pour ce que tu veux maintenant." },
  { message: "Le confort du craquage est une illusion. La fierté de tenir est réelle.", action: "Bois 500ml d'eau d'un coup.", refocus: "Tu es capable de dire non." },
  { message: "Chaque tentation à laquelle tu résistes renforce ta discipline.", action: "Mets tes chaussures et sors 3 minutes.", refocus: "Tu ne le regretteras pas demain matin." },
  { message: "Tu n'as pas besoin de ce plaisir instantané. Tu as besoin de respect de toi.", action: "Étire-toi 2 minutes, respire calmement.", refocus: "Ton futur toi te remercie déjà." },
  { message: "Le craquage ne résout rien. Il ajoute un problème.", action: "Regarde ta progression récente.", refocus: "Ne gâche pas le travail que tu as fait." },
  { message: "Tu vaux mieux qu'un craquage par ennui.", action: "Fais quelque chose de productif pendant 5 min.", refocus: "Reste dans le cadre. C'est là que tout se passe." },
  { message: "Ta plus grande force, c'est ta capacité à résister quand c'est dur.", action: "Prépare une collation saine à la place.", refocus: "Un jour de plus, une victoire de plus." },
  { message: "Le sucre ne va pas combler ce que tu ressens.", action: "Ferme les yeux et visualise ton objectif atteint.", refocus: "Reste patient, reste constant." },
  { message: "Ce n'est pas l'envie qui décide. C'est toi.", action: "Mâche un chewing-gum ou bois du thé vert.", refocus: "Tu as le contrôle. Utilise-le." },
  { message: "Rappelle-toi la dernière fois que tu as tenu bon. Tu étais fier.", action: "Ouvre ton app et relis tes derniers checks.", refocus: "La constance est ta meilleure alliée." },
];

export const getCraquageResponse = (): CraquageResponse => {
  const today = new Date();
  const minutesSinceMidnight = today.getHours() * 60 + today.getMinutes();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000
  );
  const index = (dayOfYear * 7 + Math.floor(minutesSinceMidnight / 30)) % craquageMessages.length;
  return craquageMessages[index];
};
