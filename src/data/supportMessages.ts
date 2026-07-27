import { WEEKDAYS } from "@/lib/dietContract";

export type MessageContext = {
  status: "held" | "broken" | "joker";
  streak: number;
  jokersRemaining: number;
  weekday: number; // 0 = dimanche
  repeatedWeekday: boolean; // craquage récurrent ce même jour
  cycleSensitive?: boolean; // phase prémenstruelle / menstruelle
};

type Msg = { id: string; text: string };

/** Bibliothèque de messages pré-écrits — zéro appel API. */
const HELD: Msg[] = [
  { id: "h1", text: "Tenu. C'est exactement comme ça que ça se construit." },
  { id: "h2", text: "Une journée de plus dans la colonne des victoires." },
  { id: "h3", text: "Pas spectaculaire, juste solide. C'est ce qui marche." },
  { id: "h4", text: "Tu as tenu. La régularité fait plus que la perfection." },
  { id: "h5", text: "Bien joué. Ton corps enregistre ce que tu répètes." },
  { id: "h6", text: "Encore un jour où tu ne t'es pas abandonné." },
  { id: "h7", text: "Tenu sans drame. C'est le meilleur signe." },
  { id: "h8", text: "Tu avances. Doucement, mais dans la bonne direction." },
];

const HELD_STREAK: Msg[] = [
  { id: "hs1", text: "Ta série tient. Ce n'est plus de la motivation, c'est une habitude." },
  { id: "hs2", text: "Plusieurs jours d'affilée. Tu as changé de trajectoire." },
  { id: "hs3", text: "La série grandit. Protège-la, sans la sacraliser." },
  { id: "hs4", text: "Tu tiens depuis un moment. Ce n'est pas un hasard." },
  { id: "hs5", text: "Belle continuité. Garde ton rythme, pas celui des autres." },
];

const HELD_WEEKEND: Msg[] = [
  { id: "hw1", text: "Tenu un week-end : c'est là que ça se joue vraiment." },
  { id: "hw2", text: "Le week-end est le vrai test. Tu viens de le passer." },
];

const HELD_MONDAY: Msg[] = [
  { id: "hm1", text: "Lundi tenu. Le reste de la semaine devient plus facile." },
  { id: "hm2", text: "Bon démarrage. Un lundi propre pose le ton." },
];

const JOKER: Msg[] = [
  { id: "j1", text: "Joker utilisé, série intacte. C'est fait pour ça." },
  { id: "j2", text: "Tu as pris une respiration, pas un échec. On continue." },
  { id: "j3", text: "Un écart prévu n'est pas une rechute. Ta série tient." },
  { id: "j4", text: "Joker posé. Reprends demain comme si de rien n'était." },
  { id: "j5", text: "Bien joué d'avoir été honnête. Le joker fait partie du plan." },
  { id: "j6", text: "Tu as utilisé un outil, pas craqué. Nuance importante." },
];

const JOKER_LAST: Msg[] = [
  { id: "jl1", text: "Dernier joker du mois. Pas de pression : anticipe simplement les jours à risque." },
  { id: "jl2", text: "Il ne t'en reste plus. Regarde ce qui déclenche ces jours-là, sans te juger." },
];

const BROKEN: Msg[] = [
  { id: "b1", text: "Un jour qui n'est pas passé. Ça arrive à tout le monde, vraiment." },
  { id: "b2", text: "Tu es là pour le dire : c'est déjà la partie difficile." },
  { id: "b3", text: "Une journée ne dit rien de ta trajectoire." },
  { id: "b4", text: "Rien de cassé. Demain repart à zéro, sans dette." },
  { id: "b5", text: "Ce n'est pas un manque de volonté. C'est juste une journée." },
  { id: "b6", text: "Le vrai échec serait d'arrêter d'ouvrir l'app. Tu es là." },
  { id: "b7", text: "On note, on comprend, on avance. Pas de culpabilité ici." },
  { id: "b8", text: "Tu as craqué et tu l'assumes. C'est déjà de la discipline." },
  { id: "b9", text: "Ta série repart, pas tes progrès. Ils restent acquis." },
  { id: "b10", text: "Ce soir, une chose simple : bois de l'eau et va dormir tôt." },
];

const BROKEN_LONG_STREAK: Msg[] = [
  { id: "bl1", text: "Tu venais de tenir plusieurs jours. Ça, personne ne te l'enlève." },
  { id: "bl2", text: "Une belle série s'arrête, la capacité qui l'a créée reste intacte." },
  { id: "bl3", text: "Tu sais désormais que tu peux tenir. Ce n'est plus une question." },
];

const BROKEN_REPEAT: Msg[] = [
  { id: "br1", text: "C'est souvent ce jour-là que ça coince. Ce n'est pas toi, c'est ton emploi du temps." },
  { id: "br2", text: "Même jour, même schéma. Il y a une cause concrète à trouver, pas une faute." },
  { id: "br3", text: "Ce jour revient souvent. Prépare-le à l'avance plutôt que de le subir." },
];

const BROKEN_WEEKEND: Msg[] = [
  { id: "bwe1", text: "Le week-end casse la routine, c'est mécanique. Rien d'anormal." },
  { id: "bwe2", text: "Repas partagés, horaires flous : le week-end joue contre toi. Reprends lundi." },
];

const BROKEN_EVENING_WEEK: Msg[] = [
  { id: "bev1", text: "Une semaine chargée use la volonté avant le repas du soir. C'est physiologique." },
  { id: "bev2", text: "La fatigue de la semaine décide souvent à ta place. Dors, on en reparle demain." },
];

const BROKEN_CYCLE: Msg[] = [
  { id: "bc1", text: "Ton corps réclame plus en ce moment, c'est hormonal, pas un manque de discipline." },
  { id: "bc2", text: "Cette phase du cycle augmente réellement les envies. Sois douce avec toi." },
  { id: "bc3", text: "Rien d'anormal : à cette période, les besoins montent. On adapte, on ne punit pas." },
];

const BROKEN_NO_JOKER: Msg[] = [
  { id: "bn1", text: "Plus de joker ce mois-ci, la série repart. Ce n'est qu'un compteur." },
  { id: "bn2", text: "La série repart de zéro, toi non. Tu gardes tout ce que tu as appris." },
];

/** Sélection déterministe (même jour → même message). */
const pick = (pool: Msg[], seed: number) => pool[Math.abs(seed) % pool.length].text;

export function getSupportMessage(ctx: MessageContext): string {
  const seed =
    new Date().getDate() + ctx.weekday * 3 + ctx.streak * 7 + ctx.jokersRemaining;

  if (ctx.status === "held") {
    if (ctx.streak >= 5) return pick(HELD_STREAK, seed);
    if (ctx.weekday === 0 || ctx.weekday === 6) return pick(HELD_WEEKEND, seed);
    if (ctx.weekday === 1) return pick(HELD_MONDAY, seed);
    return pick(HELD, seed);
  }

  if (ctx.status === "joker") {
    if (ctx.jokersRemaining <= 0) return pick(JOKER_LAST, seed);
    return pick(JOKER, seed);
  }

  // broken
  if (ctx.cycleSensitive) return pick(BROKEN_CYCLE, seed);
  if (ctx.repeatedWeekday) return pick(BROKEN_REPEAT, seed);
  if (ctx.streak >= 7) return pick(BROKEN_LONG_STREAK, seed);
  if (ctx.weekday === 0 || ctx.weekday === 6) return pick(BROKEN_WEEKEND, seed);
  if (ctx.jokersRemaining <= 0) return pick(BROKEN_NO_JOKER, seed);
  if (ctx.weekday >= 4) return pick(BROKEN_EVENING_WEEK, seed);
  return pick(BROKEN, seed);
}

export const weekdayLabel = (weekday: number) => WEEKDAYS[weekday] ?? "";