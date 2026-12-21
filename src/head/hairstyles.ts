import {
  HAIRSTYLE_CATALOG,
  type HairStyle,
  type Sex,
} from '@sudobility/characterbuilder_types';

// These labels organize the featured looks. Shared styles appear in both collections.
const masculine = new Set<HairStyle>([
  'crew-cut',
  'french-crop',
  'high-skin-fade',
  'low-taper',
  'pomade-side-part',
  'pompadour',
  'quiff',
  'comma-fringe',
  'mahadthai',
  'corte-do-jaca',
  'chonmage',
  'maasai-ochre-braids',
]);
const feminine = new Set<HairStyle>([
  'afro-puff',
  'airy-curly-bob',
  'asymmetric-bob',
  'blunt-bangs',
  'blunt-bob',
  'braided-bun',
  'braided-crown',
  'bubble-ponytail',
  'chignon',
  'curtain-bangs',
  'bixie',
  'fishtail-braid',
  'flipped-lob',
  'french-braid',
  'french-twist',
  'french-waves',
  'half-up',
  'high-bun',
  'large-layered-waves',
  'layered',
  'lob',
  'low-tied-ponytail',
  'passion-twists',
  'pixie',
  'ponytail',
  'space-buns',
  'wispy-ponytail',
  'hime-cut',
  'see-through-bangs',
  'gajra-bun',
  'paranda-braid',
  'xunpu-floral-bun',
  'javanese-sanggul',
  'mai-bay',
  'albaso-braids',
  'tlacoyales',
  'french-bob',
  'italian-bob',
  'flamenco-bun',
  'uzbek-many-braids',
  'russian-single-plait',
  'chelsea-blowout',
  'greek-braided-updo',
  'amazigh-finial-braid',
  'emirati-aqs',
  'saudi-bridal-updo',
]);

// Associations include contemporary looks and documented historical traditions.
const countries = {
  Australia: ['australian-curly-mullet', 'mullet'],
  Brazil: ['corte-do-jaca'],
  Canada: ['hockey-flow'],
  China: ['xunpu-floral-bun'],
  Colombia: ['palenque-patterned-braids'],
  Denmark: ['scandi-sleek-bun'],
  'Dominican Republic': ['dominican-blowout'],
  Egypt: ['egyptian-braided-wig'],
  Eritrea: ['albaso-braids'],
  Ethiopia: ['albaso-braids'],
  France: ['french-bob'],
  Ghana: ['ghana-feed-in-braids', 'adonko-weave', 'cornrows'],
  Greece: ['greek-braided-updo'],
  India: ['gajra-bun', 'paranda-braid'],
  Indonesia: ['javanese-sanggul'],
  Italy: ['italian-bob'],
  Jamaica: ['freeform-locs', 'locs'],
  Japan: ['hime-cut', 'chonmage'],
  Kenya: ['maasai-ochre-braids'],
  Mexico: ['tlacoyales', 'braided-crown'],
  Morocco: ['amazigh-finial-braid'],
  'New Zealand': ['tikitiki'],
  Nigeria: ['shuku', 'fulani-braids'],
  Pakistan: ['paranda-braid'],
  Russia: ['russian-single-plait'],
  'Saudi Arabia': ['saudi-bridal-updo'],
  'South Africa': ['bantu-knots', 'braids'],
  'South Korea': ['comma-fringe', 'see-through-bangs'],
  Spain: ['flamenco-bun'],
  Sweden: ['scandi-sleek-bun'],
  Thailand: ['mahadthai'],
  Türkiye: ['low-taper', 'high-skin-fade'],
  'United Arab Emirates': ['emirati-aqs'],
  'United Kingdom': ['chelsea-blowout'],
  'United States': ['360-waves'],
  Uzbekistan: ['uzbek-many-braids'],
  Vietnam: ['mai-bay'],
} satisfies Record<string, readonly HairStyle[]>;

export type HairstyleCountry = keyof typeof countries;
export const HAIRSTYLE_COUNTRIES = Object.keys(countries) as HairstyleCountry[];

export function hairstyleCollection(sex?: Sex, country?: HairstyleCountry) {
  const excluded =
    sex === 'male' ? feminine : sex === 'female' ? masculine : undefined;
  const countryStyles = country
    ? new Set<HairStyle>(countries[country])
    : undefined;
  return HAIRSTYLE_CATALOG.filter(
    ({ id }) => !excluded?.has(id) && (!countryStyles || countryStyles.has(id))
  );
}

// The original shared portraits depict women unless the style is listed here.
const sharedOriginalMale = new Set<HairStyle>([
  'center-part',
  'tousled',
  'locs',
  'undercut',
  'buzz-cut',
  'mullet',
  'side-swept-fringe',
  '360-waves',
  'freeform-locs',
  'tikitiki',
  'hockey-flow',
  'australian-curly-mullet',
]);

export function hairstylePreviewFile(style: HairStyle, sex?: Sex): string {
  if (
    (sex === 'female' || sex === 'male') &&
    !masculine.has(style) &&
    !feminine.has(style)
  ) {
    const original = sharedOriginalMale.has(style) ? 'male' : 'female';
    if (sex !== original) return `${style}-${sex}.webp`;
  }
  return `${style}.webp`;
}
