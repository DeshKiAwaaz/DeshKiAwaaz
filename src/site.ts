// Site-wide settings. Fill in the empty values before launch;
// pages show "जल्द" (coming soon) wherever a value is still empty.

export const SITE = {
  name: 'देश की आवाज़',
  tagline: 'सवाल जनता के, सबूत के साथ',
  description:
    'देश की आवाज़: एक स्वतंत्र हिंदी समाचार मंच। जनता के सवाल, सरकारी वादों की जांच, RTI और हर दावे के साथ सबूत।',
  repo: 'https://github.com/DeshKiAwaaz/DeshKiAwaaz',
  // Contact and money details: fill these in.
  contactEmail: 'contact@deshkiawaaz.org',
  upiId: '',
  whatsappChannel: '',
  telegramChannel: '',
  onionAddress: 'http://paodkzv75s3rmd4lyxipxftddypxl23e7xgczpkzzemtsfnfwzoeq2ad.onion',
  // Separate onion address for anonymous submissions (GlobaLeaks), once it is running.
  submissionOnion: 'http://2wbih5vlomutawnfmqc4qrqdpobhhbfku7tdzndnmtnfjfoylzscr5yd.onion',
  grievanceOfficer: { name: 'Varad Modhekar', email: 'grievance@deshkiawaaz.org' },
} as const;

export const CATEGORIES = {
  rajniti: 'राजनीति',
  arthvyavastha: 'अर्थव्यवस्था',
  'kisan-gaon': 'किसान और गाँव',
  'rozgar-yuva': 'रोज़गार और युवा',
  shiksha: 'शिक्षा',
  swasthya: 'स्वास्थ्य',
  paryavaran: 'पर्यावरण',
  'ground-report': 'ग्राउंड रिपोर्ट',
  'fact-check': 'फ़ैक्ट चेक',
  opinion: 'ओपिनियन',
} as const;

export type CategorySlug = keyof typeof CATEGORIES;
export const CATEGORY_SLUGS = Object.keys(CATEGORIES) as [CategorySlug, ...CategorySlug[]];

// The main sections that make this site different, shown first in the menu.
export const SPECIAL_SECTIONS = [
  { href: '/janta-ka-sawal/', label: 'जनता का सवाल' },
  { href: '/vada-meter/', label: 'वादा मीटर' },
  { href: '/rti-khata/', label: 'RTI खाता' },
  { href: '/bharat-ke-aankde/', label: 'भारत के आंकड़े' },
];

export const TRUST_PAGES = [
  { href: '/hamare-bare-mein/', label: 'हमारे बारे में' },
  { href: '/sampadakiya-niti/', label: 'संपादकीय नीति' },
  { href: '/sudhar/', label: 'सुधार' },
  { href: '/shikayat-adhikari/', label: 'शिकायत अधिकारी' },
  { href: '/paise-ka-hisab/', label: 'पैसे का हिसाब' },
  { href: '/niji-ta/', label: 'निजता नीति' },
  { href: '/sharten/', label: 'नियम और शर्तें' },
];
