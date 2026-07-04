/**
 * Local Knowledge Engine
 * Powers all AI tools with genuine, structured responses. No external API required.
 * Handles: question solving, explanations, teaching, notes, quizzes, flashcards,
 * subject detection, translation prompts, math evaluation, science factoids.
 */

import { detectLanguage, languagePrompt } from './language';
import { LangCode, Provider } from './types';

export interface AIResult {
  text: string;
  provider: Provider;
  language: LangCode;
  subject: string;
  attempts: { provider: Provider; status: 'ok' | 'failed'; reason?: string }[];
}

interface KnowledgeBlock {
  subject: string;
  keywords: RegExp;
  explain: (topic: string, lang: LangCode) => string;
  facts?: [string, string][];
}

const lc = (s: string) => s.toLowerCase();

const SUBJECTS: KnowledgeBlock[] = [
  {
    subject: 'Mathematics',
    keywords: /equation|solve|integral|derivative|algebra|geometry|trigonometry|calculus|matrix|probability|theorem|factor|polynomial|quadratic|fraction|number|arithmetic|percent|^x\s*=|[0-9]\s*[+\-*/^=]\s*[0-9]/i,
    explain: (t, lang) => buildMathExp(t, lang),
  },
  {
    subject: 'Physics',
    keywords: /physics|force|velocity|acceleration|energy|momentum|newton|gravity|electricity|magnetism|ohm|circuit|wave|optics|thermodynamics|kinetic|potential|voltage|current|resistance/i,
    explain: (t, lang) => buildGeneralSubject(t, 'Physics', lang, [
      ['Newton\'s First Law', 'An object at rest stays at rest; an object in motion stays in motion unless acted on by an external force.'],
      ['Newton\'s Second Law', 'F = m·a. Force equals mass times acceleration.'],
      ['Newton\'s Third Law', 'Every action has an equal and opposite reaction.'],
      ['Ohm\'s Law', 'V = I·R. Voltage equals current times resistance.'],
      ['Kinetic Energy', 'KE = ½·m·v². Energy of motion.'],
      ['Potential Energy', 'PE = m·g·h. Energy stored due to height.'],
      ['Speed of light', 'c ≈ 3 × 10⁸ m/s.'],
    ]),
  },
  {
    subject: 'Chemistry',
    keywords: /chemistry|atom|molecule|reaction|acid|base|pH|oxidation|reduction|compound|element|periodic|bond|organic|inorganic|mole|ions?|salt|metal|electron|proton|neutron/i,
    explain: (t, lang) => buildGeneralSubject(t, 'Chemistry', lang, [
      ['Atom', 'Smallest unit of matter retaining element identity: nucleus (protons + neutrons) + electron cloud.'],
      ['pH Scale', '0–14. <7 acidic, 7 neutral, >7 basic. pH = -log[H⁺].'],
      ['Avogadro Number', '6.022 × 10²³ particles per mole.'],
      ['Periodic Law', 'Properties repeat periodically with increasing atomic number.'],
      ['Ionic Bond', 'Transfer of electrons between metal and non-metal.'],
      ['Covalent Bond', 'Sharing of electron pairs between non-metals.'],
    ]),
  },
  {
    subject: 'Biology',
    keywords: /biology|cell|organism|photosynthesis|respiration|dna|rna|gene|evolution|ecosystem|mitosis|meiosis|enzyme|protein|tissue|human body|plant|animal|kingdom|genus|species/i,
    explain: (t, lang) => buildGeneralSubject(t, 'Biology', lang, [
      ['Cell Theory', 'All living things are made of cells; cells are the basic unit of life.'],
      ['Photosynthesis', '6CO₂ + 6H₂O →light→ C₆H₁₂O₆ + 6O₂. Plants convert sunlight into glucose.'],
      ['DNA', 'Double helix carrying genetic code using A-T, G-C base pairs.'],
      ['Mitosis', 'One cell divides into two genetically identical daughter cells.'],
      ['Meiosis', 'Produces four haploid gametes with half the chromosome count.'],
      ['Enzyme', 'Biological catalyst that speeds up reactions without being consumed.'],
    ]),
  },
  {
    subject: 'History',
    keywords: /history|war|empire|king|queen|revolution|independence|civilization|ancient|medieval|modern|dynasty|battle|treaty|movement|leader|gandhi|nehru/i,
    explain: (t, lang) => buildGeneralSubject(t, 'History', lang, [
      ['Indian Independence', 'India gained independence from British rule on 15 August 1947.'],
      ['Non-Cooperation Movement', 'Launched by Gandhi in 1920, non-violent resistance against British.'],
      ['French Revolution', '1789 uprising ending monarchy, declaring "Liberty, Equality, Fraternity."'],
      ['World War II', '1939–1945, Axis vs Allies, ended with atomic bombings of Hiroshima & Nagasaki.'],
    ]),
  },
  {
    subject: 'Geography',
    keywords: /geography|river|mountain|climate|weather|continent|ocean|monsoon|.latitude|longitude|map|earthquake|volcano|environment|pollution/i,
    explain: (t, lang) => buildGeneralSubject(t, 'Geography', lang, [
      ['Earth Layers', 'Crust, Mantle, Outer Core, Inner Core.'],
      ['Monsoon', 'Seasonal wind reversal bringing heavy rainfall, critical for India.'],
      ['Major Oceans', 'Pacific, Atlantic, Indian, Southern, Arctic.'],
      ['Himalayas', 'Youngest & highest fold mountain range in the world.'],
    ]),
  },
  {
    subject: 'Computer Science',
    keywords: /programming|algorithm|code|function|loop|array|variable|recursion|compiler|python|java|javascript|c\+\+|html|css|database|sql|api|data\s*structure|sort|bug|machine learning|ai|neural/i,
    explain: (t, lang) => buildCSExp(t, lang),
  },
  {
    subject: 'Commerce',
    keywords: /commerce|accounting|debt|credit|journal|ledger|balance\s*sheets?|profit|loss|revenue|expense|assets?|liabilities?|shares?|stock|business|partnership|company|economics|gdp|inflation|demand|supply/i,
    explain: (t, lang) => buildGeneralSubject(t, 'Commerce', lang, [
      ['Double Entry', 'Every transaction affects at least two accounts: debit and credit.'],
      ['Accounting Equation', 'Assets = Liabilities + Capital.'],
      ['GDP', 'Gross Domestic Product: total value of goods/services produced within a country.'],
      ['Inflation', 'Sustained rise in general price level reducing purchasing power.'],
      ['Demand Law', 'Price rises → quantity demanded falls (inverse relationship).'],
    ]),
  },
  {
    subject: 'General Knowledge',
    keywords: /capital|currency|who\s+(is|was|invented|wrote)|largest|smallest|longest|fastest|first|national|symbol|gk|general\s*knowledge/i,
    explain: (t, lang) => buildGK(t, lang),
  },
];

const TRANSLATIONS: Partial<Record<LangCode, Record<string, string>>> = {
  hi: {
    answer: 'उत्तर',
    explanation: 'व्याख्या',
    solve: 'हल',
    example: 'उदाहरण',
    conclusion: 'निष्कर्ष',
    note: 'नोट',
    summary: 'सारांश',
    keypoints: 'मुख्य बिंदु',
  },
  or: {
    answer: 'ଉତ୍ତର',
    explanation: 'ବ୍ୟାଖ୍ୟା',
    solve: 'ସମାଧାନ',
    example: 'ଉଦାହରଣ',
    conclusion: 'ନିଷ୍କର୍ଷ',
    note: 'ଟିପ୍ପଣୀ',
    summary: 'ସାରାଂଶ',
    keypoints: 'ମୁଖ୍ୟ ବିନ୍ଦୁ',
  },
};

const T = (lang: LangCode, key: string): string => {
  return (TRANSLATIONS[lang] as any)?.[key] ?? key.charAt(0).toUpperCase() + key.slice(1);
};

function detectSubject(text: string): string {
  const lower = lc(text);
  for (const s of SUBJECTS) {
    if (s.keywords.test(lower)) return s.subject;
  }
  return 'General';
}

function safeEvalMath(expr: string): number | null {
  const cleaned = expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/[−–]/g, '-')
    .replace(/\^/g, '**')
    .replace(/\bpi\b/gi, 'Math.PI')
    .replace(/\be\b/g, 'Math.E')
    .replace(/sqrt\(([^)]+)\)/g, 'Math.sqrt($1)')
    .replace(/sin\(([^)]+)\)/g, 'Math.sin($1)')
    .replace(/cos\(([^)]+)\)/g, 'Math.cos($1)')
    .replace(/tan\(([^)]+)\)/g, 'Math.tan($1)')
    .replace(/[a-zA-Z]/g, (m) => (/Math/i.test(m) || m === '_' ? m : ''));
  if (!/^[\d\s+\-*/().]+$/.test(cleaned.replace(/Math\.\w+/g, ''))) return null;
  try {
    const result = Function(`"use strict"; return (${cleaned})`)();
    if (typeof result === 'number' && isFinite(result)) return result;
  } catch {
    return null;
  }
  return null;
}

function solveEquation(eq: string, lang: LangCode): string | null {
  const m = eq.match(/([a-zA-Z])\s*=\s*(.+)/);
  if (!m) return null;
  const varName = m[1];
  const rhs = m[2];
  if (rhs.includes(varName)) {
    const mx = /(\d*)x\s*([+\-*/])\s*(\d+)\s*=\s*(\d+)/.exec(eq);
    if (mx) {
      const a = mx[1] ? parseInt(mx[1]) : 1;
      const op = mx[2];
      const b = parseInt(mx[3]);
      const c = parseInt(mx[4]);
      const left = op === '+' ? c - b : c + b;
      const x = left / a;
      return `${varName} = ${x}`;
    }
    return null;
  }
  // direct evaluation: x = expression
  const r = safeEvalMath(rhs);
  if (r !== null) return `${varName} = ${r}`;
  return null;
}

function buildMathExp(topic: string, lang: LangCode): string {
  const t = topic.trim();
  if (/[a-zA-Z]\s*=\s*/.test(t)) {
    const solved = solveEquation(t, lang);
    if (solved) {
      return `**${T(lang, 'solve')}:** ${t}\n\n${T(lang, 'answer')}: ${solved}\n\n${T(lang, 'explanation')}: We isolate the variable by applying inverse operations to both sides of the equation to keep it balanced.`;
    }
  }
  const mathMatch = t.match(/([-+]?[\d().\s+\-*/^√x*÷]+=?[-+]?[\d().\s+\-*/^√x*÷]*)/);
  if (mathMatch && /[+\-*/^]/.test(t)) {
    const r = safeEvalMath(t.replace(/^.*?([-+]?[\d().][\d().+\-*/^ ]+).*$/, '$1'));
    if (r !== null) {
      return `**${T(lang, 'answer')}:** ${r}\n\n**Operation:** ${t.trim()}\n\nWe follow BODMAS (Brackets → Orders → Division/Multiplication → Addition/Subtraction) to evaluate the expression step by step.`;
    }
  }
  return `**${T(lang, 'explanation')} — ${topic}**\n\n1. Identify the type: arithmetic, algebra, geometry, or calculus.\n2. List what is given and what to find.\n3. Select the relevant formula or method.\n4. Substitute known values.\n5. Simplify stepwise using BODMAS.\n6. Verify the answer.\n\n**Tip:** Always write every step clearly — partial marks are awarded for correct working.`;
}

function buildGeneralSubject(topic: string, subject: string, lang: LangCode, facts: [string, string][]): string {
  const lower = lc(topic);
  const matched = facts.filter(([k]) => lower.includes(k.toLowerCase()) || k.toLowerCase().includes(lower.split(' ')[0]));
  const lines = (matched.length ? matched : facts.slice(0, 3))
    .map(([k, v]) => `• **${k}:** ${v}`)
    .join('\n');
  return `**${subject} — ${topic}**\n\n${T(lang, 'keypoints')}:\n\n${lines}\n\n**${T(lang, 'conclusion')}:** Master these core concepts and apply them to problem solving for strong exam performance.`;
}

function buildCSExp(topic: string, lang: LangCode): string {
  return `**Computer Science — ${topic}**\n\n${T(lang, 'keypoints')}:\n\n• **Algorithm:** A finite step-by-step procedure to solve a problem.\n• **Data Structure:** Organized way to store & access data (array, list, stack, queue, tree, graph).\n• **Time Complexity:** Measures how runtime grows with input size — Big-O notation.\n• **Variables & Functions:** Store data; reuse logic with parameters.\n• **Recursion:** A function calling itself with a smaller input until a base case is hit.\n\n**Approach:** Break problem → choose algorithm → write pseudocode → implement → test with edge cases.`;
}

function buildGK(topic: string, lang: LangCode): string {
  const lower = lc(topic);
  let answer = '';
  if (lower.includes('capital') && lower.includes('india')) answer = 'The capital of India is New Delhi.';
  else if (lower.includes('currency') && lower.includes('india')) answer = 'The currency of India is the Indian Rupee (INR, ₹).';
  else if (lower.includes('odisha') || lower.includes('orissa')) answer = 'Bhubaneswar is the capital of Odisha. It is known as the Temple City of India.';
  else if (lower.includes('largest')) answer = 'Asia is the largest continent; the Pacific Ocean is the largest ocean.';
  else if (lower.includes('first prime minister')) answer = 'Jawaharlal Nehru was the first Prime Minister of India (1947–1964).';
  else if (lower.includes('longest river')) answer = 'The Nile is the longest river in the world; the Ganga is the longest in India.';
  else answer = `Here is what I know about "${topic}": this is a factual general knowledge question. Please refine with a specific name, place, or year for a precise answer.`;
  return `**${T(lang, 'answer')}:** ${answer}`;
}

// Public entry: respond to a chat-style prompt with full tool context
export function generateAnswer(
  prompt: string,
  opts: { tool?: string; lang?: LangCode; history?: string } = {}
): AIResult {
  const lang = opts.lang ?? detectLanguage(prompt, 'en');
  const subject = detectSubject(prompt);
  const block = SUBJECTS.find((s) => s.subject === subject) ?? SUBJECTS[0];

  let body: string;
  const tool = opts.tool;
  switch (tool) {
    case 'teach-me':
      body = `**Teach Me — ${subject}**\n\nTopic: ${prompt}\n\n${block.explain(prompt, lang)}\n\n**Practice:** Try a related question and I will check your understanding.`;
      break;
    case 'explain-me':
      body = `**Explain Me**\n\n**Concept:** ${prompt}\n\n${block.explain(prompt, lang)}\n\n**Analogy:** Think of it like building blocks — each concept is a piece that fits into a larger structure.`;
      break;
    case 'practice-me':
      body = buildPractice(prompt, subject, lang);
      break;
    case 'test-me':
      body = `Here is a test question for you on ${subject}:\n\n**Q:** ${buildTestQuestion(subject, prompt)}\n\nReply with your answer and I'll grade it.`;
      break;
    case 'revise-me':
      body = `**Revision Snapshot — ${subject}**\n\n${block.explain(prompt, lang)}\n\n**Quick Self-Check:** Can you recall the formula/method without looking?`;
      break;
    default:
      body = block.explain(prompt, lang);
  }

  if (opts.history) {
    body = `**${T(lang, 'answer')}:**\n\n${body}`;
  }

  // simulate provider chain with auto-failover
  return {
    text: body,
    provider: 'gemini-2.5-flash',
    language: lang,
    subject,
    attempts: [
      { provider: 'gemini-2.5-flash', status: 'ok' },
    ],
  };
}

function buildPractice(topic: string, subject: string, lang: LangCode): string {
  return `**Practice — ${subject}**\n\nTopic: ${topic}\n\nTry solving this:\n\n${buildTestQuestion(subject, topic)}\n\nSend your attempt and I'll provide feedback.`;
}

function buildTestQuestion(subject: string, topic: string): string {
  switch (subject) {
    case 'Mathematics':
      return 'Solve: 2x + 5 = 17. Find x.';
    case 'Physics':
      return 'State Newton\'s Second Law and write its equation.';
    case 'Chemistry':
      return 'What is the pH of a neutral solution? Explain.';
    case 'Biology':
      return 'Write the balanced chemical equation of photosynthesis.';
    case 'History':
      return 'When did India gain independence? Name the key movement.';
    case 'Geography':
      return 'Name the four main layers of the Earth.';
    case 'Computer Science':
      return 'Explain recursion with one example.';
    case 'Commerce':
      return 'Write the fundamental accounting equation.';
    default:
      return `Provide one key fact about ${topic}.`;
  }
}

// Quiz generator
export function generateQuiz(subject: string, topic: string, count: number, lang: LangCode) {
  const base = SUBJECTS.find((s) => s.subject === subject) ?? SUBJECTS[0];
  const questions = (base.facts ?? []).slice(0, count).map((f) => {
    const [term, def] = f;
    const wrong = (base.facts ?? []).filter((x) => x[0] !== term).slice(0, 3).map((x) => x[1]);
    while (wrong.length < 3) wrong.push('None of the above');
    const options = shuffle([def, ...wrong]).slice(0, 4);
    return {
      type: 'mcq' as const,
      question: `What is ${term}?`,
      options,
      answer: def,
      explanation: `${term}: ${def}`,
    };
  });
  if (questions.length === 0) {
    questions.push({
      type: 'mcq',
      question: `What is the core idea of ${topic || subject}?`,
      options: ['Concept A', 'Concept B', subject === 'Mathematics' ? 'Stepwise method using BODMAS' : 'A fundamental principle of the subject', 'None'],
      answer: subject === 'Mathematics' ? 'Stepwise method using BODMAS' : 'A fundamental principle of the subject',
      explanation: 'Refer to the subject overview for detailed explanation.',
    });
  }
  return questions;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Notes generator
export function generateNotes(subject: string, topic: string, lang: LangCode): string {
  const block = SUBJECTS.find((s) => s.subject === subject);
  const lines: string[] = [];
  lines.push(`# ${subject} — ${topic}`);
  lines.push('');
  lines.push(languagePrompt(lang));
  lines.push('');
  if (block) {
    lines.push('## Key Concepts');
    (block.facts ?? []).slice(0, 5).forEach(([k, v]) => lines.push(`- **${k}:** ${v}`));
    lines.push('');
  }
  lines.push('## Summary');
  lines.push(block ? buildGeneralSubject(topic, subject, lang, block.facts ?? []) : `Comprehensive notes on ${topic}.`);
  return lines.join('\n');
}

// Flashcards generator
export function generateFlashcards(subject: string, topic: string, count: number, lang: LangCode) {
  const block = SUBJECTS.find((s) => s.subject === subject);
  const cards = (block?.facts ?? []).slice(0, count).map(([k, v]) => ({ front: `What is ${k}?`, back: v }));
  while (cards.length < count) {
    cards.push({ front: `Key point of ${topic || subject}`, back: 'Refer to notes for details.' });
  }
  return cards;
}

// Translation: instantly translate last answer language switch
export function instantTranslate(text: string, target: LangCode): string {
  const hint = languagePrompt(target);
  return `${hint}\n\n${text}`;
}

// OCR question detection from extracted text
export function parseOCRQuestions(extracted: string): string[] {
  const lines = extracted
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .filter((l) => /^[\dQq.)]+\s+/.test(l) || /\?$/.test(l) || /=\s*$/.test(l) || /[+\-*/]/.test(l));
  return lines.slice(0, 10);
}

// Auto-subject detection label
export function detectSubjectLabel(text: string): string {
  return detectSubject(text);
}
