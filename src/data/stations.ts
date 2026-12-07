export interface StationData {
  index: number;
  depth: number;
  chapter: string;
  locationLabel: string;
  title: string;
  body: string;
}

export interface HorseSymbolNode {
  id: 'aram' | 'mourad' | 'byro';
  name: string;
  descriptor: string;
  meaning: string;
  xOffset: number;
  yOffset: number;
  anchorX: number;
  anchorY: number;
}

export const STATION_STEP = 1000;
export const TOTAL_STATIONS = 10;
export const MAX_CAMERA_Z = (TOTAL_STATIONS - 1) * STATION_STEP; // 9000px

export const STATIONS: StationData[] = [
  {
    index: 0,
    depth: 0,
    chapter: 'The Horizon',
    locationLabel: 'San Joaquin Valley · Dawn',
    title: 'The Summer of the Beautiful White Horse',
    body: 'Pride, Longing, and the Quiet Weight of Conscience — William Saroyan',
  },
  {
    index: 1,
    depth: -1000,
    chapter: 'Dust & Dignity',
    locationLabel: 'Through the Mist · Walnut Avenue',
    title: 'A World Built on Dust and Dignity',
    body: 'Nine-year-old Aram and his cousin Mourad grew up among Armenian immigrants in California’s San Joaquin Valley—enduring crushing poverty, yet anchored by an unbroken eleven-century reputation for absolute honesty.',
  },
  {
    index: 2,
    depth: -2000,
    chapter: 'The Garoghlanian Code',
    locationLabel: 'Eleven Centuries of Honor',
    title: 'The Paradox of the Garoghlanians',
    body: 'With scarcely enough coins to keep bread on the table, the family survived on tribal honor alone. Stealing even a penny was unthinkable—making the sight of a stolen white horse impossible to reconcile.',
  },
  {
    index: 3,
    depth: -3000,
    chapter: 'The 4:00 AM Window',
    locationLabel: 'Four in the Morning · Dawn Light',
    title: "The 'Crazy Streak' & The Dawn Awakening",
    body: 'Mourad inherited the tribe’s wild, poetic fire—echoing Uncle Khosrove’s fierce spirit—yet spoke softly to living creatures. At four in the morning, he tapped Aram’s windowpane atop a magnificent white horse.',
  },
  {
    index: 4,
    depth: -4000,
    chapter: 'The Vineyard Trail',
    locationLabel: 'Olive Avenue · Orchard Dust',
    title: 'Rewriting the Rules of Right and Wrong',
    body: 'Longing quietly reshaped Aram’s conscience. Taking a horse merely to ride it, he convinced himself, was not truly stealing—unless they offered to sell it. Desire bent moral logic into innocent adventure.',
  },
  {
    index: 5,
    depth: -5000,
    chapter: 'Three Meanings',
    locationLabel: 'Hover or Select a Soul',
    title: 'One Creature, Three Meanings',
    body: 'In the morning haze, the white horse stood as a living mirror—answering each heart differently according to what it longed for, understood, or needed to survive.',
  },
  {
    index: 6,
    depth: -6000,
    chapter: "Fetvajian's Barn",
    locationLabel: 'Deserted Vineyard · Twilight',
    title: 'The Secret Barn & The Weight of Time',
    body: 'Hidden among oats and dry alfalfa inside Fetvajian’s deserted barn, the secret grew heavier by the day. Each breathless dawn gallop quietly sharpened the tension between childhood wonder and awakening conscience.',
  },
  {
    index: 7,
    depth: -7000,
    chapter: 'The Country Road',
    locationLabel: 'Sunlit Road · Morning Amber',
    title: 'The Encounter on the Country Road',
    body: 'One bright morning, farmer John Byro met the boys, peered into the horse’s mouth, and recognized his own missing companion—“Twin!” Yet he refused to accuse them, trusting their family’s ancient name.',
  },
  {
    index: 8,
    depth: -8000,
    chapter: 'Unspoken Trust',
    locationLabel: 'The Turning Point',
    title: 'The Power of Unspoken Trust',
    body: 'Where modern suspicion polices and punishes, quiet restorative grace hands the verdict back to the heart—awakening self-correction through faith where accusation would only have hardened pride.',
  },
  {
    index: 9,
    depth: -9000,
    chapter: 'The Silent Return',
    locationLabel: 'John Byro’s Barn · Daybreak',
    title: 'The Silent Return',
    body: 'Before dawn broke, the boys led the white horse silently home to Byro’s barn, leaving it stronger and better-tempered than before. Without a word spoken, inherited honor had restored itself.',
  },
];

export const GAROGHLANIAN_PILLARS = [
  {
    ordinal: 'I',
    word: 'Proud',
    detail: 'Dignity carried across oceans and generations.',
  },
  {
    ordinal: 'II',
    word: 'Honest',
    detail: 'Unbroken across eleven centuries of memory.',
  },
  {
    ordinal: 'III',
    word: 'Poor',
    detail: 'Empty pockets, yet rich beyond measure in name.',
  },
];

export const HORSE_SYMBOL_NODES: HorseSymbolNode[] = [
  {
    id: 'aram',
    name: 'Aram',
    descriptor: 'Nine Years Old · Untamed Longing',
    meaning:
      'Pure freedom and intoxicating dawn wonder—the breathless joy of riding across open orchards before guilt names what desire has taken.',
    xOffset: -275,
    yOffset: -102,
    anchorX: 165,
    anchorY: 135,
  },
  {
    id: 'mourad',
    name: 'Mourad',
    descriptor: 'The Wild Spirit · “A Way With a Horse”',
    meaning:
      'A kindred, untamed soul to be understood rather than possessed—channeling Uncle Khosrove’s fierce pulse into gentle, instinctive kinship.',
    xOffset: 278,
    yOffset: -86,
    anchorX: 308,
    anchorY: 96,
  },
  {
    id: 'byro',
    name: 'John Byro',
    descriptor: 'The Assyrian Farmer · Honest Livelihood',
    meaning:
      'Daily bread, patience, and ten-mile walks without a surrey—an irreplaceable working companion whose loss aches, yet never breeds blind suspicion.',
    xOffset: 0,
    yOffset: 158,
    anchorX: 215,
    anchorY: 225,
  },
];
