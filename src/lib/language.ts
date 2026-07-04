import { LANGUAGES, LangCode } from './types';

const PHRASES: Record<LangCode, RegExp[]> = {
  hi: [/hindi/i, /\/hind[ui]i\b/i, /hi[n]d[ui]\s*me/i, /हिन्दी/],
  or: [/odia/i, /oriya/i, /odia\s*re/i, /ଓଡ଼ିଆ/],
  bn: [/bengali/i, /bangla/i, /বাংলা/, /bengali\s*me/i],
  ta: [/tamil/i, /தமிழ்/, /tamil\s*lo\s*likho/i],
  te: [/telugu/i, /తెలుగు/, /telugu\s*lo/i],
  mr: [/marathi/i, /मराठी/, /marathi\s*madhe/i],
  gu: [/gujarati/i, /ગુજરાતી/, /gujarati\s*ma/i],
  pa: [/punjabi/i, /ਪੰਜਾਬੀ/, /punjabi\s*vich/i],
  ml: [/malayalam/i, /മലയാളം/, /malayalam\s*il/i],
  kn: [/kannada/i, /ಕನ್ನಡ/, /kannada\s*alli/i],
  ur: [/urdu/i, /اردو/, /urdu\s*me/i],
  sa: [/sanskrit/i, /संस्कृत/],
  as: [/assamese/i, /অসমীয়া/, /assamese\s*t/i],
  kok: [/konkani/i, /कोंकणी/],
  ks: [/kashmiri/i, /کٲشُر/],
  mni: [/manipuri/i, /মৈতৈ/, /meitei/i],
  brx: [/bodo/i, /बड़ो/],
  mai: [/maithili/i, /मैथिली/],
  sat: [/santhali/i, /ᱥᱟᱱᱛᱟᱲᱤ/],
  dgo: [/dogri/i, /डोगरी/],
  en: [/english/i, /english\s*me/i, /english\s*re/i],
};

const NATIVE_HINTS: Partial<Record<LangCode, string>> = {
  hi: 'उत्तर हिंदी में दें।',
  or: 'ଓଡ଼ିଆରେ ଉତ୍ତର ଦିଅନ୍ତୁ।',
  bn: 'বাংলায় উত্তর দিন।',
  ta: 'தமிழில் பதிலளிக்கவும்।',
  te: 'తెలుగులో సమాధానం ఇవ్వండి।',
  mr: 'मराठीत उत्तर द्या।',
  gu: 'ગુજરાતીમાં જવાબ આપો।',
  pa: 'ਪੰਜਾਬੀ ਵਿੱਚ ਜਵਾਬ ਦਿਓ।',
  ml: 'മലയാളത്തിൽ മറുപടി നൽകുക।',
  kn: 'ಕನ್ನಡದಲ್ಲಿ ಉತ್ತರಿಸಿ।',
  ur: 'اردو میں جواب دیں۔',
  sa: 'संस्कृतेन उत्तरं दद्यात्।',
  as: 'অসমীয়াত উত্তৰ দিয়ক।',
  kok: 'कोंकणींत जाप दियात।',
  ks: 'کٲشُر مَنز جواب دیؤ۔',
  mni: 'মৈতৈলোন্‌গীদমক পাউথোকপা।',
  brx: 'बड़ो हायोम फान फिदिं।',
  mai: 'मैथिलीमे उत्तर दिअउ।',
  sat: 'ᱥᱟᱱᱛᱟᱲᱤ ᱯᱟᱹᱨᱥᱤᱛᱮ ᱛᱮᱲᱟᱭ',
  dgo: 'डोगरी च जबाब दिओ।',
  en: 'Respond in English.',
};

export function detectLanguage(text: string, defaultLang: LangCode = 'en'): LangCode {
  for (const lang of LANGUAGES) {
    const patterns = PHRASES[lang.code];
    if (patterns && patterns.some((p) => p.test(text))) {
      return lang.code;
    }
  }
  for (const lang of LANGUAGES) {
    const native = (NATIVE_HINTS as any)[lang.code];
    if (native && text.includes(native)) return lang.code;
  }
  const odia = /[\u0B00-\u0B7F]/;
  const hindi = /[\u0900-\u097F]/;
  const bengali = /[\u0980-\u09FF]/;
  const tamil = /[\u0B80-\u0BFF]/;
  const telugu = /[\u0C00-\u0C7F]/;
  const kannada = /[\u0C80-\u0CFF]/;
  const malayalam = /[\u0D00-\u0D7F]/;
  const gujarati = /[\u0A80-\u0AFF]/;
  const punjabi = /[\u0A00-\u0A7F]/;
  const urdu = /[\u0600-\u06FF]/;
  if (odia.test(text)) return 'or';
  if (bengali.test(text)) return 'bn';
  if (tamil.test(text)) return 'ta';
  if (telugu.test(text)) return 'te';
  if (kannada.test(text)) return 'kn';
  if (malayalam.test(text)) return 'ml';
  if (gujarati.test(text)) return 'gu';
  if (punjabi.test(text)) return 'pa';
  if (urdu.test(text)) return 'ur' as any;
  if (hindi.test(text) && !odia.test(text)) return 'hi';
  return defaultLang;
}

export const isTranslationRequest = (text: string): { translate: boolean; target?: LangCode } => {
  const t = text.toLowerCase();
  if (/translate/.test(t)) {
    const lang = LANGUAGES.find((l) => t.includes(l.label.toLowerCase()) || t.includes(l.native.toLowerCase()));
    if (lang) return { translate: true, target: lang.code };
  }
  return { translate: false };
};

export const languagePrompt = (target: LangCode): string => {
  const hint = (NATIVE_HINTS as any)[target];
  return hint ?? 'Respond in English.';
};

export const languageLabel = (code: string): string => {
  const lang = (LANGUAGES as any).find((l: any) => l.code === code);
  return lang?.label ?? 'English';
};
