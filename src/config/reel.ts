/**
 * "L'atelier en 9 moments" — short vertical clips filmed during the
 * Kër Téranga workshop of 27 November 2026, in the order the afternoon unfolds.
 * Clips are muted loops on the page; the full-screen viewer plays them with sound.
 */
const V = '/videos/atelier-27-nov';
const P = '/images/ker-teranga/07_Atelier-27-nov';

export type ReelClip = {
  id: string;
  video: string;
  poster: string;
  label: { fr: string; en: string };
  title: { fr: string; en: string };
  text: { fr: string; en: string };
};

const clip = (id: string, label: ReelClip['label'], title: ReelClip['title'], text: ReelClip['text']): ReelClip => ({
  id,
  video: `${V}/${id}.mp4`,
  poster: `${P}/clip-${id}.webp`,
  label,
  title,
  text
});

export const reel: ReelClip[] = [
  clip(
    'pilon',
    { fr: 'On pile', en: 'We pound' },
    { fr: 'Tout commence au mortier', en: 'It all starts in the mortar' },
    { fr: 'Tomates, ail et piment écrasés au pilon, comme à la maison.', en: 'Tomatoes, garlic and chilli crushed with the pestle, just like at home.' }
  ),
  clip(
    'decoupe',
    { fr: 'On émince', en: 'We chop' },
    { fr: 'Oignons et herbes fraîches', en: 'Onions and fresh herbs' },
    { fr: 'Chaque invité a son poste, sa planche et son couteau.', en: 'Every guest has their own station, board and knife.' }
  ),
  clip(
    'oignons',
    { fr: 'Ça grésille', en: 'The sizzle' },
    { fr: 'Les oignons dans l’huile chaude', en: 'Onions into the hot oil' },
    { fr: 'Le premier parfum qui monte sur la terrasse.', en: 'The first aroma rising over the terrace.' }
  ),
  clip(
    'mijotage',
    { fr: 'On patiente', en: 'We wait' },
    { fr: 'La sauce mijote', en: 'The sauce simmers' },
    { fr: 'Le secret du goût : du temps, et quelqu’un qui remue.', en: 'The secret of the flavour: time, and someone stirring.' }
  ),
  clip(
    'legumes',
    { fr: 'On ajoute', en: 'In they go' },
    { fr: 'Chou, manioc, aubergine', en: 'Cabbage, cassava, aubergine' },
    { fr: 'Les légumes cuisent doucement dans le bouillon.', en: 'The vegetables cook slowly in the broth.' }
  ),
  clip(
    'degustation',
    { fr: 'On goûte', en: 'We taste' },
    { fr: 'Le moment de vérité', en: 'The moment of truth' },
    { fr: 'On goûte, on rit, on rectifie l’assaisonnement ensemble.', en: 'We taste, laugh and adjust the seasoning together.' }
  ),
  clip(
    'riz',
    { fr: 'Le riz', en: 'The rice' },
    { fr: 'Le riz boit le bouillon', en: 'The rice drinks the broth' },
    { fr: 'C’est lui qui fait le « thiéb » : il prend toute la couleur et tout le goût.', en: 'This is what makes it “thiéb”: the rice takes on all the colour and flavour.' }
  ),
  clip(
    'jus',
    { fr: 'À table !', en: 'Let’s eat!' },
    { fr: 'Assis autour du plat', en: 'Seated around the dish' },
    { fr: 'On mange à la sénégalaise, avec un jus maison bien frais.', en: 'We eat the Senegalese way, with a chilled homemade juice.' }
  ),
  clip(
    'ataya',
    { fr: 'L’ataya', en: 'Ataya' },
    { fr: 'Le thé pour finir', en: 'Tea to finish' },
    { fr: 'Le thé à la menthe qui clôt l’après-midi, verres levés ensemble.', en: 'Mint tea to close the afternoon — raised together.' }
  )
];
