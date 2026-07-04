// Internationalization system for full UI translation

export type LangCode = 'en' | 'hi' | 'or' | 'bn' | 'ta' | 'te' | 'mr' | 'gu' | 'pa' | 'ml' | 'kn' | 'ur';

type TranslationKey = string;
type Translations = Record<LangCode, Record<string, string>>;

const translations: Translations = {
  en: {
    // Greetings
    good_morning: 'Good Morning',
    good_afternoon: 'Good Afternoon',
    good_evening: 'Good Evening',
    good_night: 'Good Night',

    // App branding
    app_name: 'VIDYA AI Ultimate X',
    app_subtitle: 'Your Premium AI Learning Companion',
    powered_by: 'Powered by Advanced AI',

    // Navigation
    nav_home: 'Home',
    nav_chat: 'Chat',
    nav_models: 'AI Models',
    nav_tools: 'Tools',
    nav_settings: 'Settings',
    nav_history: 'Chat History',

    // AI Status
    smart_router: 'Smart Router Active',
    primary_ai: 'Primary AI',
    current_ai: 'Current AI',
    response_speed: 'Response Speed',
    connected_ais: 'Connected AIs',
    current_language: 'Language',
    teaching_style: 'Teaching Style',
    online: 'Online',
    offline: 'Offline',

    // AI Models
    google_gemini: 'Google Gemini 2.5 Flash',
    openai_gpt: 'OpenAI GPT-4.1',
    groq_llama: 'Groq Llama 4',
    deepseek: 'DeepSeek V3',
    qwen: 'Qwen 3',
    mistral: 'Mistral Large',
    cohere: 'Cohere Command R+',
    latency: 'Latency',
    quota: 'Quota',
    api_status: 'API Status',
    connected: 'Connected',
    disconnected: 'Disconnected',

    // Question cards
    ask_math: 'Ask any Math question',
    ask_science: 'Explore Science concepts',
    ask_history: 'Discover History',
    ask_language: 'Learn Languages',
    ask_programming: 'Code with AI',
    ask_general: 'Ask Anything',
    difficulty_easy: 'Easy',
    difficulty_medium: 'Medium',
    difficulty_hard: 'Hard',
    estimated_time: 'est.',

    // Input
    ask_anything: 'Ask anything...',
    send: 'Send',
    attach: 'Attach',
    voice_input: 'Voice Input',
    tools: 'AI Tools',

    // Settings
    settings: 'Settings',
    appearance: 'Appearance',
    animations: 'Animations',
    ai_settings: 'AI Configuration',
    teaching: 'Teaching',
    language: 'Language',
    performance: 'Performance',
    privacy: 'Privacy',
    developer: 'Developer',
    about: 'About',

    // Animation Studio
    animation_studio: 'Animation Studio',
    page_transition: 'Page Transition',
    card_animation: 'Card Animation',
    button_animation: 'Button Animation',
    loading_animation: 'Loading Animation',
    startup_animation: 'Startup Animation',
    chat_animation: 'Chat Animation',
    scrolling_physics: 'Scrolling Physics',
    animation_speed: 'Animation Speed',

    // Animation options
    fade: 'Fade',
    slide: 'Slide',
    zoom: 'Zoom',
    scale: 'Scale',
    cube: 'Cube',
    flip: 'Flip',
    hero: 'Hero',
    elastic: 'Elastic',
    spring: 'Spring',
    bounce: 'Bounce',
    smooth: 'Smooth',
    premium: 'Premium',
    lift: 'Lift',
    hover: 'Hover',
    glow: 'Glow',
    tilt: 'Tilt',
    glass: 'Glass',
    ripple: 'Ripple',
    magnetic: 'Magnetic',
    material: 'Material',
    floating: 'Floating',
    classic: 'Classic',
    orbit: 'AI Orbit',
    neural: 'Neural Network',
    particle: 'Particle',
    dna: 'DNA',
    infinity: 'Infinity',
    galaxy: 'Galaxy',
    minimal: 'Minimal',
    fast: 'Fast',
    none: 'None',
    typing: 'Typing',
    streaming: 'Streaming',
    word: 'Word',
    sentence: 'Sentence',
    line: 'Line',
    ios_smooth: 'iOS Smooth',

    // Speed options
    slow: 'Slow',
    normal: 'Normal',
    ultra_fast: 'Ultra Fast',
    instant: 'Instant',

    // Common
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    loading: 'Loading...',
    generating: 'Generating Response...',
    analyzing: 'Analyzing Question...',
    new_chat: 'New',
    menu: 'Menu',
  },
  hi: {
    // Greetings
    good_morning: 'सुप्रभात',
    good_afternoon: 'शुभ दोपहर',
    good_evening: 'शुभ संध्या',
    good_night: 'शुभ रात्रि',

    // App branding
    app_name: 'विद्या AI अल्टीमेट X',
    app_subtitle: 'आपका प्रीमियम AI लर्निंग साथी',
    powered_by: 'एडवांस्ड AI द्वारा संचालित',

    // Navigation
    nav_home: 'होम',
    nav_chat: 'चैट',
    nav_models: 'AI मॉडल',
    nav_tools: 'टूल्स',
    nav_settings: 'सेटिंग्स',
    nav_history: 'इतिहास',

    // AI Status
    smart_router: 'स्मार्ट राउटर सक्रिय',
    primary_ai: 'प्राथमिक AI',
    current_ai: 'वर्तमान AI',
    response_speed: 'प्रतिक्रिया गति',
    connected_ais: 'कनेक्टेड AI',
    current_language: 'भाषा',
    teaching_style: 'शिक्षण शैली',
    online: 'ऑनलाइन',
    offline: 'ऑफलाइन',

    // AI Models
    google_gemini: 'गूगल जेमिनी 2.5 फ्लैश',
    openai_gpt: 'OpenAI GPT-4.1',
    groq_llama: 'Groq लामा 4',
    deepseek: 'डीपसीक V3',
    qwen: 'क्वेन 3',
    mistral: 'मिस्ट्रल लार्ज',
    cohere: 'कोहेर कमांड R+',
    latency: 'विलंबता',
    quota: 'कोटा',
    api_status: 'API स्थिति',
    connected: 'कनेक्टेड',
    disconnected: 'डिस्कनेक्टेड',

    // Question cards
    ask_math: 'कोई भी गणित प्रश्न पूछें',
    ask_science: 'विज्ञान अवधारणाएं खोजें',
    ask_history: 'इतिहास जानें',
    ask_language: 'भाषाएं सीखें',
    ask_programming: 'AI के साथ कोड करें',
    ask_general: 'कुछ भी पूछें',
    difficulty_easy: 'आसान',
    difficulty_medium: 'मध्यम',
    difficulty_hard: 'कठिन',
    estimated_time: 'अनुमानित',

    // Input
    ask_anything: 'कुछ भी पूछें...',
    send: 'भेजें',
    attach: 'संलग्न करें',
    voice_input: 'आवाज इनपुट',
    tools: 'AI टूल्स',

    // Settings
    settings: 'सेटिंग्स',
    appearance: 'दिखावट',
    animations: 'एनिमेशन',
    ai_settings: 'AI कॉन्फिगरेशन',
    teaching: 'शिक्षण',
    language: 'भाषा',
    performance: 'प्रदर्शन',
    privacy: 'गोपनीयता',
    developer: 'डेवलपर',
    about: '关于',

    // Animation Studio
    animation_studio: 'एनिमेशन स्टूडियो',
    page_transition: 'पेज ट्रांज़िशन',
    card_animation: 'कार्ड एनिमेशन',
    button_animation: 'बटन एनिमेशन',
    loading_animation: 'लोडिंग एनिमेशन',
    startup_animation: 'स्टार्टअप एनिमेशन',
    chat_animation: 'चैट एनिमेशन',
    scrolling_physics: 'स्क्रॉलिंग फिजिक्स',
    animation_speed: 'एनिमेशन गति',

    // Animation options
    fade: 'फेड',
    slide: 'स्लाइड',
    zoom: 'ज़ूम',
    scale: 'स्केल',
    cube: 'क्यूब',
    flip: 'फ्लिप',
    hero: 'हीरो',
    elastic: 'इलास्टिक',
    spring: 'स्प्रिंग',
    bounce: 'बाउंस',
    smooth: 'स्मूथ',
    premium: 'प्रीमियम',
    lift: 'लिफ्ट',
    hover: 'होवर',
    glow: 'ग्लो',
    tilt: 'टिल्ट',
    glass: 'ग्लास',
    ripple: 'रिपल',
    magnetic: 'मैग्नेटिक',
    material: 'मटेरियल',
    floating: 'फ्लोटिंग',
    classic: 'क्लासिक',
    orbit: 'AI ऑर्बिट',
    neural: 'न्यूरल नेटवर्क',
    particle: 'पार्टिकल',
    dna: 'DNA',
    infinity: 'इनफिनिटी',
    galaxy: 'गैलेक्सी',
    minimal: 'मिनिमल',
    fast: 'तेज',
    none: 'कोई नहीं',
    typing: 'टाइपिंग',
    streaming: 'स्ट्रीमिंग',
    word: 'शब्द',
    sentence: 'वाक्य',
    line: 'लाइन',
    ios_smooth: 'iOS स्मूथ',

    // Speed options
    slow: 'धीमा',
    normal: 'सामान्य',
    ultra_fast: 'बहुत तेज',
    instant: 'तुरंत',

    // Common
    save: 'सेव करें',
    cancel: 'रद्द करें',
    close: 'बंद करें',
    loading: 'लोड हो रहा है...',
    generating: 'प्रतिक्रिया तैयार हो रही है...',
    analyzing: 'प्रश्न का विश्लेषण...',
    new_chat: 'नया',
    menu: 'मेन्यू',
  },
  or: {
    // Greetings
    good_morning: 'ଶୁଭ ସକାଳ',
    good_afternoon: 'ଶୁଭ ଦୁପୁର',
    good_evening: 'ଶୁଭ ସନ୍ଧ୍ୟା',
    good_night: 'ଶୁଭ ରାତ୍ରି',

    // App branding
    app_name: 'ବିଦ୍ୟା AI ଅଲ୍ଟିମେଟ X',
    app_subtitle: 'ଆପଣଙ୍କର ପ୍ରିମିଅମ AI ଶିକ୍ଷା ସାଥୀ',
    powered_by: 'ଅଗ୍ରଗାମୀ AI ଦ୍ୱାରା ଚାଳିତ',

    // Navigation
    nav_home: 'ହୋମ',
    nav_chat: 'ଚାଟ୍',
    nav_models: 'AI ମଡେଲ',
    nav_tools: 'ଟୁଲ୍',
    nav_settings: 'ସେଟିଂସ୍',
    nav_history: 'ଇତିହାସ',

    // AI Status
    smart_router: 'ସ୍ମାର୍ଟ ରାଉଟର ସକ୍ରିୟ',
    primary_ai: 'ପ୍ରାଥମିକ AI',
    current_ai: 'ସାମ୍ପ୍ରତିକ AI',
    response_speed: 'ପ୍ରତିକ୍ରିୟା ଗତି',
    connected_ais: 'କନେକ୍ଟେଡ୍ AI',
    current_language: 'ଭାଷା',
    teaching_style: 'ଶିକ୍ଷା ଶୈଳୀ',
    online: 'ଅନଲାଇନ୍',
    offline: 'ଅଫଲାଇନ୍',

    // AI Models
    google_gemini: 'ଗୁଗୁଲ ଜେମିନୀ 2.5 ଫ୍ଲାସ',
    openai_gpt: 'OpenAI GPT-4.1',
    groq_llama: 'Groq ଲାମା 4',
    deepseek: 'ଡିପସିକ୍ V3',
    qwen: 'କ୍ୱେନ୍ 3',
    mistral: 'ମିସ୍ଟ୍ରାଲ୍ ଲାର୍ଜ',
    cohere: 'କୋହେର୍ କମାଣ୍ଡ R+',
    latency: 'ବିଳମ୍ବ',
    quota: 'କୋଟା',
    api_status: 'API ସ୍ଥିତି',
    connected: 'କନେକ୍ଟେଡ୍',
    disconnected: 'ଡିସ୍କନେକ୍ଟେଡ୍',

    // Question cards
    ask_math: 'ଯେକୌଁବା ଗଣିତ ପ୍ରଶ୍ନ ପଚାରନ୍ତୁ',
    ask_science: 'ବିଜ୍ଞାନ ଧାରଣା ଅନ୍ୱେଷଣ',
    ask_history: 'ଇତିହାସ ଜାଣନ୍ତୁ',
    ask_language: 'ଭାଷା ଶିଖନ୍ତୁ',
    ask_programming: 'AI ସହିତ କୋଡିଂଗ୍',
    ask_general: 'ଯାହା ଇଚ୍ଛା ପଚାରନ୍ତୁ',
    difficulty_easy: 'ସହଜ',
    difficulty_medium: 'ମଧ୍ୟମ',
    difficulty_hard: 'କଠିନ',
    estimated_time: 'ଅନୁମାନ',

    // Input
    ask_anything: 'ଯାହା ଇଚ୍ଛା ପଚାରନ୍ତୁ...',
    send: 'ପଠାନ୍ତୁ',
    attach: 'ସଂଲଗ୍ନ କରନ୍ତୁ',
    voice_input: 'କଣ୍ଠ ଇନପୁଟ୍',
    tools: 'AI ଟୁଲ୍',

    // Settings
    settings: 'ସେଟିଂସ୍',
    appearance: 'ରୂପ',
    animations: 'ଆନିମେସନ୍',
    ai_settings: 'AI କନଫିଗରେସନ୍',
    teaching: 'ଶିକ୍ଷା',
    language: 'ଭାଷା',
    performance: 'ଦକ୍ଷତା',
    privacy: 'ଗୋପନୀୟତା',
    developer: 'ଡେଭଲପର୍',
    about: 'ବିଷୟରେ',

    // Animation Studio
    animation_studio: 'ଆନିମେସନ୍ ଷ୍ଟୁଡିଓ',
    page_transition: 'ପେଜ୍ ଟ୍ରାନ୍ଜିସନ୍',
    card_animation: 'କାର୍ଡ ଆନିମେସନ୍',
    button_animation: 'ବଟନ୍ ଆନିମେସନ୍',
    loading_animation: 'ଲୋଡିଂଗ୍ ଆନିମେସନ୍',
    startup_animation: 'ଷ୍ଟାର୍ଟଅପ୍ ଆନିମେସନ୍',
    chat_animation: 'ଚାଟ୍ ଆନିମେଷନ୍',
    scrolling_physics: 'ସ୍କ୍ରୋଲିଂଗ୍ ଫିଜିକ୍ସ',
    animation_speed: 'ଆନିମେସନ୍ ଗତି',

    // Common
    save: 'ସେଭ୍ କରନ୍ତୁ',
    cancel: 'ବାତିଲ୍ କରନ୍ତୁ',
    close: 'ବନ୍ଦ କରନ୍ତୁ',
    loading: 'ଲୋଡ୍ ହେଉଛି...',
    generating: 'ଉତ୍ତର ତିଆରି ହେଉଛି...',
    analyzing: 'ପ୍ରଶ୍ନ ବିଶ୍ଳେଷଣ...',
    new_chat: 'ନୂତନ',
    menu: 'ମେନୁ',
  },
  // Placeholder for other languages - they will inherit English defaults
  bn: {},
  ta: {},
  te: {},
  mr: {},
  gu: {},
  pa: {},
  ml: {},
  kn: {},
  ur: {},
};

// Get translation for a key
export function t(key: string, lang: LangCode = 'en'): string {
  const langTranslations = translations[lang] || {};
  if (langTranslations[key]) return langTranslations[key];

  // Fallback to English
  return translations.en[key] || key;
}

// Get dynamic greeting based on current time
export function getGreeting(lang: LangCode = 'en'): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return t('good_morning', lang);
  if (hour >= 12 && hour < 17) return t('good_afternoon', lang);
  if (hour >= 17 && hour < 21) return t('good_evening', lang);
  return t('good_night', lang);
}

// Get all translations for a language
export function getAllTranslations(lang: LangCode): Record<string, string> {
  return { ...translations.en, ...translations[lang] };
}
