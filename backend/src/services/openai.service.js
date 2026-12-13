import OpenAI from 'openai';
import dotenv from 'dotenv';
import { openAiToolDefinitions } from '../tools/index.js';

dotenv.config();

const apiKey = process.env.OPENAI_API_KEY;
let openai = null;

if (apiKey && apiKey.trim().length > 10 && !apiKey.includes('your-key')) {
  try {
    openai = new OpenAI({ apiKey: apiKey.trim() });
  } catch (err) {
    console.warn('[OpenAI Service] Initialization warning:', err.message);
  }
}

/**
 * Normalizes user input across English, Hindi (Devanagari), and Hinglish (Romanized Hindi)
 */
export const normalizeInputText = (raw) => {
  let text = (raw || '').toLowerCase().trim();

  // Common Hindi Devanagari to Romanized mappings
  const hindiToRoman = [
    // Greetings & Conversational
    [/(नमस्ते|नमस्कार|प्रणाम)/g, 'namaste'],
    [/(हेलो|हाय|हे)/g, 'hello'],
    [/(कैसे\s*(हो|हैं|हो\s*आप)|हाल\s*चाल|क्या\s*हाल)/g, 'how are you'],
    [/(आप\s*कौन\s*हैं|तुम\s*कौन\s*हो|कौन\s*हो)/g, 'who are you'],
    [/(क्या\s*कर\s*सकते\s*हो|क्या\s*करते\s*हो|मदद|सहायता)/g, 'what can you do'],
    [/(धन्यवाद|शुक्रिया)/g, 'thank you'],
    [/(शुभ\s*प्रभात)/g, 'good morning'],
    [/(शुभ\s*संध्या)/g, 'good evening'],

    // All Company Employee Names (Devanagari -> Romanized)
    [/रमेश/g, 'ramesh'],
    [/विक्रम/g, 'vikram'],
    [/प्रिया/g, 'priya'],
    [/अमित/g, 'amit'],
    [/कविता/g, 'kavita'],
    [/रोहन/g, 'rohan'],
    [/सुनीता/g, 'sunita'],
    [/राजेश/g, 'rajesh'],
    [/नेहा/g, 'neha'],
    [/सुरेश/g, 'suresh'],
    [/मनोज/g, 'manoj'],
    [/अनन्या/g, 'ananya'],
    [/अनीता/g, 'anita'],
    [/पूजा/g, 'pooja'],
    [/संजय/g, 'sanjay'],
    [/दीपा/g, 'deepa'],
    [/राहुल/g, 'rahul'],
    [/मीरा/g, 'meera'],
    [/अर्जुन/g, 'arjun'],
    [/करण/g, 'karan'],
    [/सुनील/g, 'sunil'],

    // Departments (Devanagari -> Romanized)
    [/(सेल्स|बिक्री\s*विभाग)/g, 'sales'],
    [/आईटी/g, 'it'],
    [/(एचआर|मानव\s*संसाधन)/g, 'hr'],
    [/(परचेज|खरीद\s*विभाग|क्रय)/g, 'purchase'],
    [/(अकाउंट्स|खाता|वित्त)/g, 'accounts'],
    [/(ऑपरेशंस|परिचालन)/g, 'operations'],
    [/प्रशासन/g, 'administration'],

    // Business & Action terms
    [/(सेल|सेल्स|बिक्री|बेचा|बिका)/g, 'sales'],
    [/(खरीद|खरीदा|परचेज|खरीदी)/g, 'purchase'],
    [/(आज|आजके)/g, 'today aaj'],
    [/(कल|बीता\s*कल)/g, 'yesterday kal'],
    [/(हफ्ते|सप्ताह|हफ्ता|सप्ताहों|वीक)/g, 'week'],
    [/(महीने|महीना|माह|मास)/g, 'month'],
    [/(साल|वर्ष)/g, 'year'],
    [/(दिन|दिनों)/g, 'din days'],
    [/(पिछले|पिछला|गत)/g, 'pichle last'],
    [/(इस|वर्तमान)/g, 'this is'],
    [/(वित्तीय\s*वर्ष)/g, 'financial year'],
    [/(कितने|कितना|कितनी)/g, 'kitne kitna'],
    [/कुल/g, 'total kul'],
    [/(कर्मचारी|कर्मचारियों|एम्प्लॉई|लोग|स्टाफ|सदस्य)/g, 'employee'],
    [/(विभाग|डिपार्टमेंट|डिपार्टमेन्ट)/g, 'department'],
    [/(मैनेजर|प्रबंधक|हेड|प्रमुख)/g, 'manager'],
    [/(डेजिग्नेशन|पद|पदवी|पोस्ट)/g, 'designation'],
    [/(चालान|बिल|इन्वॉइस|इनवॉइस)/g, 'invoice'],
    [/(काम|टास्क|कार्य)/g, 'tasks'],
    [/(वेंडर|सप्लायर|विक्रेता)/g, 'vendor'],
    [/(तुलना|कंपेयर)/g, 'compare'],
    [/(किस|कौन\s*से|किसमें)/g, 'kis'],
    [/(कौन\s*है|का\s*परिचय)/g, 'who is profile']
  ];

  for (const [pattern, replacement] of hindiToRoman) {
    text = text.replace(pattern, replacement);
  }

  // Handle common phonetic spelling variations
  text = text
    .replace(/\bdipartment\b/g, 'department')
    .replace(/\bdept\b/g, 'department')
    .replace(/\bvibhag\b/g, 'department')
    .replace(/\bhafta\b/g, 'week')
    .replace(/\bhafte\b/g, 'week')
    .replace(/\bmahina\b/g, 'month')
    .replace(/\bmahine\b/g, 'month')
    .replace(/\bvarsh\b/g, 'year')
    .replace(/\bsaal\b/g, 'year');

  return text;
};

// All 21 Known Company Employees
export const KNOWN_EMPLOYEES = [
  { name: 'Priya Patel', first: 'priya', dept: 'IT', role: 'IT Manager & Tech Lead' },
  { name: 'Amit Verma', first: 'amit', dept: 'IT', role: 'Senior Software Engineer' },
  { name: 'Kavita Joshi', first: 'kavita', dept: 'IT', role: 'Database Administrator' },
  { name: 'Rohan Kulkarni', first: 'rohan', dept: 'IT', role: 'Cloud Infrastructure Specialist' },
  { name: 'Vikram Singh', first: 'vikram', dept: 'Sales', role: 'Sales Director' },
  { name: 'Ramesh Sharma', first: 'ramesh', dept: 'Sales', role: 'Senior Sales Executive' },
  { name: 'Sunita Menon', first: 'sunita', dept: 'Sales', role: 'Enterprise Sales Specialist' },
  { name: 'Rajesh Kumar', first: 'rajesh', dept: 'Sales', role: 'Area Sales Executive' },
  { name: 'Neha Nair', first: 'neha', dept: 'Sales', role: 'Client Relationship Manager' },
  { name: 'Suresh Verma', first: 'suresh', dept: 'Purchase', role: 'Head of Procurement' },
  { name: 'Manoj Tiwari', first: 'manoj', dept: 'Purchase', role: 'Senior Procurement Specialist' },
  { name: 'Ananya Sen', first: 'ananya', dept: 'Purchase', role: 'Vendor Sourcing Officer' },
  { name: 'Anita Roy', first: 'anita', dept: 'HR', role: 'HR Director' },
  { name: 'Pooja Hegde', first: 'pooja', dept: 'HR', role: 'Talent Acquisition Lead' },
  { name: 'Sanjay Rao', first: 'sanjay', dept: 'HR', role: 'HR Operations Specialist' },
  { name: 'Deepa Gupta', first: 'deepa', dept: 'Accounts', role: 'Chief Financial Controller' },
  { name: 'Rahul Saxena', first: 'rahul', dept: 'Accounts', role: 'Senior Accountant' },
  { name: 'Meera Krishnan', first: 'meera', dept: 'Accounts', role: 'Tax & Compliance Officer' },
  { name: 'Arjun Mehta', first: 'arjun', dept: 'Operations', role: 'Operations Director' },
  { name: 'Karan Bhatia', first: 'karan', dept: 'Operations', role: 'Supply Chain Logistics Lead' },
  { name: 'Sunil Kapoor', first: 'sunil', dept: 'Administration', role: 'Head of Administration' }
];

// All 7 Known Company Departments
export const KNOWN_DEPARTMENTS = [
  { name: 'IT', aliases: ['it', 'information technology', 'software', 'tech', 'आईटी'] },
  { name: 'Sales', aliases: ['sales', 'selling', 'सेल्स', 'बिक्री'] },
  { name: 'Purchase', aliases: ['purchase', 'procurement', 'sourcing', 'क्रय', 'परचेज', 'खरीद'] },
  { name: 'HR', aliases: ['hr', 'human resources', 'एचआर', 'मानव संसाधन'] },
  { name: 'Accounts', aliases: ['accounts', 'finance', 'accounting', 'अकाउंट्स', 'वित्त', 'खाता'] },
  { name: 'Operations', aliases: ['operations', 'ops', 'logistics', 'supply chain', 'ऑपरेशंस', 'परिचालन'] },
  { name: 'Administration', aliases: ['administration', 'admin', 'facilities', 'प्रशासन', 'एडमिनिस्ट्रेशन'] }
];

// Words that should never be treated as an employee name
const FORBIDDEN_EMPLOYEE_CANDIDATES = new Set([
  'who', 'what', 'which', 'kya', 'kaun', 'ye', 'woh', 'the', 'a', 'an', 'of', 'in', 'is', 'for', 'with', 'from',
  'sales', 'it', 'purchase', 'hr', 'accounts', 'operations', 'administration', 'admin', 'department', 'dept', 'vibhag',
  'today', 'yesterday', 'aaj', 'kal', 'month', 'mahine', 'mahina', 'week', 'hafte', 'hafta', 'year', 'saal', 'varsh',
  'days', 'day', 'din', 'dino', 'last', 'this', 'pichle', 'pichla',
  'total', 'company', 'all', 'kul', 'har', 'manager', 'head', 'prabandhak', 'staff', 'employee', 'karmchari', 'log', 'members', 'team',
  'invoice', 'invoices', 'bill', 'receipt'
]);

/**
 * Dynamically extract date range from natural language query
 * Supports: today, yesterday, week, 15 days / 15 din / 15day, month, year, last year, FY
 */
export const extractDateRangeFromQuery = (rawText, normText = '') => {
  const combined = `${rawText || ''} ${normText || ''}`.toLowerCase();

  // 1. N days / N din (e.g. 15day, 15 days, 15 din, 7 days, 30 din, 10 days, 15 दिन)
  const daysMatch = combined.match(/(\d+)\s*(?:days?|din|day|dino|दिन|दिनों)/i);
  if (daysMatch) {
    return `${daysMatch[1]} days`;
  }

  // 2. Last week / Pichle hafte / पिछले हफ्ते
  if (combined.includes('last week') || combined.includes('pichle week') || combined.includes('pichle hafte') || combined.includes('pichla hafta') || combined.includes('पिछले हफ्ते') || combined.includes('पिछले सप्ताह')) {
    return 'last week';
  }

  // 3. This week / Week / Hafte / इस हफ्ते
  if (combined.includes('this week') || combined.includes('is week') || combined.includes('ye week') || combined.includes('is hafte') || combined.includes('ye hafta') || combined.includes('इस हफ्ते') || combined.includes('हफ्ते') || combined.includes('सप्ताह') || combined.includes('week')) {
    return 'week';
  }

  // 4. Last year / Pichle saal / पिछले साल
  if (combined.includes('last year') || combined.includes('pichle year') || combined.includes('pichle saal') || combined.includes('pichla saal') || combined.includes('पिछले साल') || combined.includes('पिछले वर्ष')) {
    return 'last year';
  }

  // 5. This year / Year / Saal / Varsh / Annual / इस साल
  if (combined.includes('this year') || combined.includes('is year') || combined.includes('is saal') || combined.includes('ye saal') || combined.includes('annual') || combined.includes('current year') || combined.includes('इस साल') || combined.includes('साल') || combined.includes('वर्ष') || combined.includes('year') || combined.includes('saal') || combined.includes('varsh')) {
    return 'this year';
  }

  // 6. Financial Year / FY
  if (combined.includes('financial year') || combined.includes('fy') || combined.includes('vittiya') || combined.includes('वित्तीय वर्ष')) {
    return 'financial year';
  }

  // 7. Last month / Pichle mahine / पिछले महीने
  if (combined.includes('last month') || combined.includes('pichle month') || combined.includes('pichle mahine') || combined.includes('pichla mahina') || combined.includes('पिछले महीने') || combined.includes('पिछले माह')) {
    return 'last month';
  }

  // 8. This month / Month / Mahine / इस महीने
  if (combined.includes('this month') || combined.includes('is month') || combined.includes('is mahine') || combined.includes('current month') || combined.includes('इस महीने') || combined.includes('महीने') || combined.includes('month') || combined.includes('mahine') || combined.includes('माह')) {
    return 'this month';
  }

  // 9. Yesterday / Kal / बीता कल
  if ((combined.includes('yesterday') || combined.includes('kal') || combined.includes('बीता कल')) && !combined.includes('today') && !combined.includes('aaj') && !combined.includes('आज')) {
    return 'yesterday';
  }

  // 10. Default: Today
  return 'today';
};

/**
 * Dynamically extract employee name from query (from known list or generic pattern)
 */
export const extractEmployeeNameFromQuery = (norm, raw) => {
  // 1. First check known employees
  for (const emp of KNOWN_EMPLOYEES) {
    const reg = new RegExp(`\\b${emp.first}\\b`, 'i');
    if (reg.test(norm) || reg.test(raw)) {
      return emp.name.split(' ')[0]; // e.g. "Ramesh", "Priya", "Sunita"
    }
  }

  // If query is asking about department manager, avoid extracting employee candidate
  if (norm.includes('manager') || norm.includes('head of')) {
    return null;
  }

  // 2. Check pattern: "[Name] kis department ka/ki hai" / "[Name] kis department mein"
  const deptQueryMatch = norm.match(/([a-zA-Z\u0900-\u097F]+)\s+(?:kis\s+department|ka\s+department|ki\s+department|vibhag\s+(?:ka|ki|mein|me)|ka\s+designation|ki\s+designation|ka\s+profile|ka\s+pad)/i);
  if (deptQueryMatch && deptQueryMatch[1]) {
    const candidate = deptQueryMatch[1].trim();
    if (!FORBIDDEN_EMPLOYEE_CANDIDATES.has(candidate.toLowerCase())) {
      return candidate.charAt(0).toUpperCase() + candidate.slice(1);
    }
  }

  // 3. Check pattern: "[Name] ne ... kitni sales ki" / "[Name] ne ... sale kiya"
  const salesNeMatch = norm.match(/([a-zA-Z\u0900-\u097F]+)\s+ne\s+/i);
  if (salesNeMatch && salesNeMatch[1]) {
    const candidate = salesNeMatch[1].trim();
    if (!FORBIDDEN_EMPLOYEE_CANDIDATES.has(candidate.toLowerCase())) {
      return candidate.charAt(0).toUpperCase() + candidate.slice(1);
    }
  }

  // 4. Check pattern: "aaj [Name] ne kitni sales ki"
  const aajNameMatch = norm.match(/(?:today|aaj|yesterday|kal|is\s+week|is\s+month|is\s+year|pichle\s+\d+\s+days?)\s+([a-zA-Z\u0900-\u097F]+)\s+ne/i);
  if (aajNameMatch && aajNameMatch[1]) {
    const candidate = aajNameMatch[1].trim();
    if (!FORBIDDEN_EMPLOYEE_CANDIDATES.has(candidate.toLowerCase())) {
      return candidate.charAt(0).toUpperCase() + candidate.slice(1);
    }
  }

  // 5. Check pattern: "sales of [Name]" / "[Name]'s sales"
  const salesOfMatch = norm.match(/sales\s+(?:of|by)\s+([a-zA-Z\u0900-\u097F]+)/i) || norm.match(/([a-zA-Z\u0900-\u097F]+)(?:'s|s)?\s+sales/i);
  if (salesOfMatch && salesOfMatch[1]) {
    const candidate = salesOfMatch[1].trim();
    if (!FORBIDDEN_EMPLOYEE_CANDIDATES.has(candidate.toLowerCase())) {
      return candidate.charAt(0).toUpperCase() + candidate.slice(1);
    }
  }

  // 6. Check pattern: "who is [Name]" / "[Name] kaun hai"
  const whoIsMatch = norm.match(/(?:who\s+is|tell\s+me\s+about|profile\s+of)\s+([a-zA-Z\u0900-\u097F]+)/i) || norm.match(/([a-zA-Z\u0900-\u097F]+)\s+kaun\s+hai/i);
  if (whoIsMatch && whoIsMatch[1]) {
    const candidate = whoIsMatch[1].trim();
    if (!FORBIDDEN_EMPLOYEE_CANDIDATES.has(candidate.toLowerCase())) {
      return candidate.charAt(0).toUpperCase() + candidate.slice(1);
    }
  }

  return null;
};

/**
 * Dynamically extract department name from query
 */
export const extractDepartmentFromQuery = (norm) => {
  // Check known departments
  for (const dept of KNOWN_DEPARTMENTS) {
    for (const alias of dept.aliases) {
      if (alias === 'it') {
        // Special check for IT to avoid false matching "it" pronoun
        if (/\bit\s+(?:department|dept|team|staff|mein|me|vibhag|manager|head)\b/i.test(norm) ||
            /\b(?:in|of|for)\s+it\b/i.test(norm) ||
            /\bआईटी\b/.test(norm)) {
          return 'IT';
        }
      } else {
        const reg = new RegExp(`\\b${alias}\\b`, 'i');
        if (reg.test(norm)) {
          return dept.name;
        }
      }
    }
  }

  // Generic fallback: "[DeptName] department"
  const genericDeptMatch = norm.match(/([a-zA-Z]+)\s+department/i);
  if (genericDeptMatch && genericDeptMatch[1]) {
    const candidate = genericDeptMatch[1].trim();
    const forbiddenDeptWords = new Set([
      'this', 'that', 'each', 'every', 'all', 'har', 'kis', 'kaun', 'kitne', 'kitna', 'kitni',
      'show', 'view', 'list', 'display', 'many', 'total', 'any', 'company', 'our', 'the',
      'which', 'saare', 'sab', 'pura', 'poori', 'kya', 'table', 'tables', 'in', 'of', 'for', 'from'
    ]);
    if (!forbiddenDeptWords.has(candidate.toLowerCase())) {
      return candidate.charAt(0).toUpperCase() + candidate.slice(1);
    }
  }

  return null;
};

/**
 * Handle Conversational / Chit-Chat queries without querying database
 */
export const checkConversationalIntent = (rawInput) => {
  const norm = normalizeInputText(rawInput);
  const isHindiScript = /[\u0900-\u097F]/.test(rawInput);

  // 1. Greetings
  if (norm === 'hello' || norm === 'hi' || norm === 'hey' || norm === 'namaste' ||
      (/\b(hello|hi|hey|namaste|pranam|ram ram)\b/.test(norm) && !norm.includes('sales') && !norm.includes('employee'))) {
    const text = isHindiScript
      ? `नमस्ते! 🙏 मैं आपका **AI Company Assistant** हूँ।\n\nमैं आपकी कंपनी के डेटाबेस से लाइव जानकारी निकाल सकता हूँ — जैसे कि:\n- 📊 **सेल्स**: "आज रमेश ने कितना सेल किया?", "रमेश ने पिछले 15 दिन में कितना सेल किया?", "इस महीने कुल कितनी बिक्री हुई?"\n- 👥 **कर्मचारी**: "रमेश किस डिपार्टमेंट का है?", "सेल्स विभाग में कितने कर्मचारी हैं?", "आईटी के मैनेजर कौन हैं?"\n- 📦 **खरीद**: "आज क्या-क्या खरीदा गया?", "वेंडर-वाइज खरीद दिखाओ"\n- 📋 **टास्क**: "पेंडिंग काम दिखाओ"\n\nबताइए, आज मैं आपकी क्या मदद करूँ?`
      : `Hello! 👋 I am your **AI Company Assistant**.\n\nI can fetch real-time live company records from Microsoft SQL Server for you:\n- 📊 **Sales**: *"How much sales did Ramesh make today?"*, *"Ramesh sales in last 15 days"*, *"Sunita sales this week"*\n- 👥 **Employees**: *"Which department does Ramesh belong to?"*, *"How many employees in Sales?"*, *"Who is the manager of IT?"*\n- 📦 **Purchase**: *"How much purchase was made this month?"*\n- 📋 **Operations**: *"Show pending tasks"*\n\nHow can I assist you today?`;

    const spoken = isHindiScript
      ? "Namaste! Main aapka AI Company Assistant hoon. Aap mujhse sales, employees, purchase ya task ke baare mein kuch bhi pooch sakte hain."
      : "Hello! I am your AI Company Assistant. How can I help you today?";

    return { isConversational: true, directResponse: text, spokenSummary: spoken };
  }

  // 2. How are you
  if (norm.includes('how are you') || norm.includes('kaise ho') || norm.includes('aap kaise ho') || norm.includes('kaisa hai') || norm.includes('kya haal')) {
    const text = isHindiScript
      ? `मैं बिल्कुल बढ़िया हूँ! 😊 आपकी कंपनी के लाइव SQL Server डेटाबेस से कनेक्टेड हूँ और आपकी मदद के लिए तैयार हूँ।\n\nआज आप किस विभाग या कर्मचारी के बारे में जानकारी चाहते हैं?`
      : `I'm doing great, thank you! 😊 Connected to your company's live database and ready to assist.\n\nWhich department or employee details would you like to review today?`;

    const spoken = isHindiScript
      ? "Main bilkul badhiya hoon! Aapki madad ke liye taiyaar hoon. Bataiye kya jankari chahiye?"
      : "I am doing great and ready to assist you. What would you like to check?";

    return { isConversational: true, directResponse: text, spokenSummary: spoken };
  }

  // 3. Who are you
  if (norm.includes('who are you') || norm.includes('tum kaun ho') || norm.includes('aap kaun')) {
    const text = `Main aapka **Enterprise AI Company Assistant** hoon. 🏢🤖\n\nMujhe company ke 1,000+ employees, live sales invoices, procurement, HR aur operations ka real-time data access karne ke liye design kiya gaya hai.\n\nAap mujhse English, Hindi ya Hinglish mein text ya voice ke zariye sawaal pooch sakte hain!`;
    const spoken = "Main aapka AI Company Assistant hoon. Main aapke liye company ke live records search kar sakta hoon.";
    return { isConversational: true, directResponse: text, spokenSummary: spoken };
  }

  // 4. What can you do / Help
  if (norm.includes('what can you do') || norm.includes('kya kar sakte ho') || norm.includes('kya kaam') || norm === 'help' || norm.includes('madad')) {
    const text = `### Main aapki in cheezon mein madad kar sakta hoon:\n\n` +
      `1. **📊 Sales Intelligence** (Calculated dynamically for Today, Week, 15 Days, Month, Year):\n` +
      `   - *"Aaj Ramesh ne kitna sale kiya?"*\n` +
      `   - *"Ramesh ne is week kitni sales ki?"*\n` +
      `   - *"Ramesh ne pichle 15 din mein kitna sale kiya?"*\n` +
      `   - *"Sunita ne is saal kitna sale kiya?"*\n` +
      `   - *"Total company sales this month?"*\n` +
      `   - *"Compare this month's sales with last month"*\n\n` +
      `2. **👥 Employee & Department Records**:\n` +
      `   - *"Ramesh kis department ka hai?"*\n` +
      `   - *"Priya kis department ki hai?"*\n` +
      `   - *"Sales department mein kitne employees hain?"*\n` +
      `   - *"IT department mein kitne employees hain?"*\n` +
      `   - *"Who is the manager of IT department?"*\n` +
      `   - *"Ramesh ka designation kya hai?"*\n` +
      `   - *"Show employees who joined in the last 30 days"*\n\n` +
      `3. **📦 Purchase & Procurement**:\n` +
      `   - *"How much purchase was made this month?"*\n` +
      `   - *"Aaj Purchase department ne kya-kya purchase kiya?"*\n` +
      `   - *"Show vendor-wise purchases"*\n\n` +
      `4. **📋 Operations & Finance**:\n` +
      `   - *"Show pending tasks"*\n` +
      `   - *"Show pending invoices"*\n\n` +
      `*Aap bolkar (microphone) ya type karke pooch sakte hain!*`;

    const spoken = "Aap mujhse kisi bhi employee, sales report, purchase ya company tasks ke baare mein pooch sakte hain.";
    return { isConversational: true, directResponse: text, spokenSummary: spoken };
  }

  // 5. Thanks
  if (norm.includes('thank you') || norm.includes('thanks') || norm.includes('dhanyawad') || norm.includes('shukriya')) {
    const text = `Aapka swagat hai! 😊 Agar koi aur report ya records check karne hon toh zaroor bataiye.`;
    const spoken = "Aapka swagat hai! Agar koi aur sawaal ho toh zaroor bataiye.";
    return { isConversational: true, directResponse: text, spokenSummary: spoken };
  }

  return { isConversational: false };
};

/**
 * Intelligent Multilingual Intent Classifier
 * Accurately maps English, Devanagari Hindi, and Hinglish queries to approved backend tools.
 * Supports:
 * - ANY Employee department query ("Ramesh kis department ka h", "Priya kis department ki hai")
 * - ANY Department employee count ("Sales department mein kitne employee hai", "IT mein kitne log hain")
 * - ANY Employee sales with ANY dynamic timeframe ("today", "yesterday", "week", "15 days", "month", "year")
 */
export const classifyQueryLocally = (userInput) => {
  // First check if it's general chit-chat / greeting
  const chatCheck = checkConversationalIntent(userInput);
  if (chatCheck.isConversational) {
    return {
      isConversation: true,
      directResponse: chatCheck.directResponse,
      spokenSummary: chatCheck.spokenSummary
    };
  }

  const norm = normalizeInputText(userInput);

  // Extract candidate entities dynamically
  const extractedEmp = extractEmployeeNameFromQuery(norm, userInput);
  const extractedDept = extractDepartmentFromQuery(norm);
  const extractedRange = extractDateRangeFromQuery(userInput, norm);

  // 1. Sales Comparison (this month vs last month / पिछले महीने और इस महीने की तुलना)
  if (norm.includes('compare') || (norm.includes('sales') && (norm.includes('last month') || norm.includes('pichle')) && (norm.includes('this month') || norm.includes('is'))) || norm.includes('comparison')) {
    return {
      isConversation: false,
      toolName: 'getSalesComparison',
      toolArgs: {}
    };
  }

  // 2. Specific Invoice Details (e.g. INV-1001)
  const invoiceMatch = norm.match(/inv-\d+/i) || norm.match(/invoice\s+(?:number\s+|details\s+)?([a-z0-9\-]+)/i);
  if (invoiceMatch) {
    const invNum = invoiceMatch[1] || invoiceMatch[0];
    return {
      isConversation: false,
      toolName: 'getInvoiceDetails',
      toolArgs: { invoiceNumber: invNum.toUpperCase() }
    };
  }

  // 3. Department List / Department Table / Total Departments Count Query
  // e.g. "company mein kitne department hai", "show department table", "list of departments", "all departments", "company mein kitne vibhag hain", "how many departments in the company", "total departments"
  const isDeptTableOrCount =
    norm.includes('department table') ||
    norm.includes('departments table') ||
    norm.includes('department ki table') ||
    norm.includes('departments ki table') ||
    norm.includes('show department') ||
    norm.includes('show departments') ||
    norm.includes('list department') ||
    norm.includes('list of department') ||
    norm.includes('list of departments') ||
    norm.includes('all department') ||
    norm.includes('all departments') ||
    norm.includes('saare department') ||
    norm.includes('sab department') ||
    norm.includes('har department') ||
    norm.includes('kitne department') ||
    norm.includes('kitne departments') ||
    norm.includes('kitna department') ||
    norm.includes('how many department') ||
    norm.includes('how many departments') ||
    norm.includes('total department') ||
    norm.includes('total departments') ||
    norm.includes('company department') ||
    norm.includes('company ke department') ||
    norm.includes('kitne vibhag') ||
    norm.includes('kul vibhag');

  if (isDeptTableOrCount && !norm.includes('sales') && !norm.includes('purchase')) {
    if (norm.includes('task')) {
      return { isConversation: false, toolName: 'getDepartmentTaskReport', toolArgs: {} };
    }
    return {
      isConversation: false,
      toolName: 'getDepartmentEmployeeCount',
      toolArgs: {}
    };
  }

  // 4. Department-wise Sales (e.g. Show department-wise monthly sales)
  if (norm.includes('department-wise sales') || (norm.includes('department') && norm.includes('sales') && (norm.includes('wise') || norm.includes('har department')))) {
    return {
      isConversation: false,
      toolName: 'getDepartmentSales',
      toolArgs: { range: extractedRange }
    };
  }

  // 5. Department Manager query (e.g. Who is the manager of IT department? / आईटी का मैनेजर कौन है?)
  if ((norm.includes('manager') || norm.includes('head of') || norm.includes('prabandhak') || norm.includes('head')) && extractedDept) {
    return {
      isConversation: false,
      toolName: 'getDepartmentManager',
      toolArgs: { departmentName: extractedDept }
    };
  }

  // 6. Department Employee count / list query
  // e.g. "Sales department mein kitne employee hai?", "IT mein kitne log hain?", "Purchase department staff", "सेल्स डिपार्टमेंट में कितने कर्मचारी हैं"
  const isEmployeeDeptQuery = (norm.includes('employee') || norm.includes('karmchari') || norm.includes('staff') || norm.includes('log') || norm.includes('members') || norm.includes('team'));
  const isCountQuery = norm.includes('kitne') || norm.includes('kitna') || norm.includes('how many') || norm.includes('count') || norm.includes('who works') || norm.includes('kaun kaun');

  if (extractedDept && (isEmployeeDeptQuery || (isCountQuery && !norm.includes('kitni sales') && !norm.includes('kitna sale') && !norm.includes('purchase')))) {
    return {
      isConversation: false,
      toolName: 'getEmployeesByDepartment',
      toolArgs: { departmentName: extractedDept }
    };
  }

  // 5. Specific Employee Invoices list query (e.g. Show Ramesh's invoices for today)
  if (extractedEmp && (norm.includes('invoice') || norm.includes('invoices')) && !norm.includes('sales')) {
    return {
      isConversation: false,
      toolName: 'getEmployeeInvoices',
      toolArgs: { employeeName: extractedEmp, range: extractedRange }
    };
  }

  // 6. Specific Employee Sales across ANY dynamic timeframe
  // e.g. "Aaj Ramesh ne kitni sales ki?", "Ramesh ne is week kitni sales ki?", "Ramesh ne pichle 15 din mein kitna sale kiya?", "Sunita ne is saal kitna sale kiya?"
  const isSalesAction = norm.includes('sales') || norm.includes('sale') || norm.includes('bikri') || norm.includes('invoices') || norm.includes('ne kitni') || norm.includes('ne kitna');
  if (extractedEmp && isSalesAction && !norm.includes('total company') && !norm.includes('poori company') && !norm.includes('department-wise')) {
    return {
      isConversation: false,
      toolName: 'getEmployeeSales',
      toolArgs: { employeeName: extractedEmp, range: extractedRange }
    };
  }

  // 7. Employee Department / Designation / Profile query
  // e.g. "Ramesh kis department ka h", "Priya kis department ki hai", "Amit kis vibhag mein hai", "Ramesh ka designation kya hai?", "Who is Ramesh?"
  const isDeptQuery = norm.includes('kis department') || norm.includes('ka department') || norm.includes('ki department') ||
                      norm.includes('department ka') || norm.includes('department ki') || norm.includes('department mein') || norm.includes('department me') ||
                      norm.includes('which department') || norm.includes('what department') || norm.includes('belongs to');
  const isDesignationQuery = norm.includes('designation') || norm.includes('pad kya') || norm.includes('post kya') || norm.includes('role kya') || norm.includes('kaam kya');
  const isProfileQuery = norm.includes('who is') || norm.includes('kaun hai') || norm.includes('profile of') || norm.includes('details of') || norm.includes('about ');

  if (extractedEmp && (isDeptQuery || isDesignationQuery || isProfileQuery) && !norm.includes('sales') && !norm.includes('invoice')) {
    return {
      isConversation: false,
      toolName: 'getEmployeeDetails',
      toolArgs: { employeeName: extractedEmp }
    };
  }

  // 9. Total Company Sales across dynamic timeframes (e.g. Total sales this month?, Aaj company ne kitni sales ki?)
  if (norm.includes('total sales') || norm.includes('company sales') || (norm.includes('sales') && (norm.includes('total') || norm.includes('company') || norm.includes('kul')))) {
    return {
      isConversation: false,
      toolName: 'getMonthlyCompanySales',
      toolArgs: { range: extractedRange }
    };
  }

  // 10. Purchase inquiries (e.g. How much purchase was made this month? / Aaj Purchase department ne kya kharida?)
  if (norm.includes('purchase')) {
    if (norm.includes('vendor') || norm.includes('supplier')) {
      return {
        isConversation: false,
        toolName: 'getVendorWisePurchase',
        toolArgs: { range: extractedRange }
      };
    }
    if (norm.includes('today') || norm.includes('aaj') || norm.includes('details') || norm.includes('kya')) {
      return {
        isConversation: false,
        toolName: 'getPurchaseDetails',
        toolArgs: { range: 'today' }
      };
    }
    return {
      isConversation: false,
      toolName: 'getMonthlyPurchase',
      toolArgs: { range: extractedRange }
    };
  }

  // 11. HR - New employees / joining report
  if (norm.includes('joined') || norm.includes('join') || norm.includes('new employee') || norm.includes('naye')) {
    return {
      isConversation: false,
      toolName: 'getEmployeeJoiningReport',
      toolArgs: { range: extractedRange, days: 30 }
    };
  }

  // 12. HR - Department-wise employee count
  if (norm.includes('department-wise') || norm.includes('dept wise') || norm.includes('department wise')) {
    if (norm.includes('task')) {
      return { isConversation: false, toolName: 'getDepartmentTaskReport', toolArgs: {} };
    }
    return {
      isConversation: false,
      toolName: 'getDepartmentEmployeeCount',
      toolArgs: {}
    };
  }

  // 13. Accounts - Pending Invoices
  if (norm.includes('pending invoice') || norm.includes('unpaid') || norm.includes('baki invoice')) {
    return {
      isConversation: false,
      toolName: 'getPendingInvoices',
      toolArgs: {}
    };
  }

  // 14. Operations - Tasks
  if (norm.includes('completed task') || norm.includes('activity') || norm.includes('activities')) {
    return {
      isConversation: false,
      toolName: 'getCompletedTasks',
      toolArgs: {}
    };
  }

  if (norm.includes('task') || norm.includes('pending') || norm.includes('kaam')) {
    return {
      isConversation: false,
      toolName: 'getPendingTasks',
      toolArgs: {}
    };
  }

  // 15. Total active employees in the company
  if (norm.includes('all active employees') || norm.includes('total employees') || (norm.includes('kitne employee') && !extractedDept) || (norm.includes('total employee') && !extractedDept)) {
    return {
      isConversation: false,
      toolName: 'getTotalEmployees',
      toolArgs: {}
    };
  }

  // Fallback: If an employee name was mentioned, check employee profile
  if (extractedEmp) {
    return {
      isConversation: false,
      toolName: 'getEmployeeDetails',
      toolArgs: { employeeName: extractedEmp }
    };
  }

  // Fallback: If a department name was mentioned, show department employees
  if (extractedDept) {
    return {
      isConversation: false,
      toolName: 'getEmployeesByDepartment',
      toolArgs: { departmentName: extractedDept }
    };
  }

  // Intelligent Polite Fallback (instead of blindly guessing a tool)
  const isHindiScript = /[\u0900-\u097F]/.test(userInput);
  const fallbackText = isHindiScript
    ? `क्षमा करें, मैं आपका प्रश्न पूरी तरह समझ नहीं पाया। 🙏\n\nआप मुझसे कंपनी डेटाबेस के बारे में ऐसे सवाल पूछ सकते हैं:\n- **कर्मचारी**: "रमेश किस डिपार्टमेंट का है?", "सेल्स विभाग में कितने कर्मचारी हैं?", "आईटी के मैनेजर कौन हैं?"\n- **सेल्स**: "आज रमेश ने कितना सेल किया?", "रमेश ने पिछले 15 दिन में कितना सेल किया?", "सुनीता ने इस हफ्ते कितना सेल किया?"\n- **खरीद**: "आज क्या-क्या खरीदा गया?", "वेंडर-वाइज खरीद दिखाओ"\n- **टास्क**: "पेंडिंग काम दिखाओ"`
    : `I couldn't quite understand your query. 🤔\n\nYou can ask about company operations in English, Hindi, or Hinglish, for example:\n- *"Which department does Ramesh belong to?"*\n- *"How many employees are working in Sales?"*\n- *"How much sales did Ramesh make in the last 15 days?"*\n- *"Who is the manager of IT department?"*\n- *"Show pending tasks"*`;

  const fallbackSpoken = isHindiScript
    ? "Kshama karein, main aapka prashn poori tarah samajh nahi paaya. Aap sales, employees ya purchase ke baare mein pooch sakte hain."
    : "I didn't quite understand. You can ask about sales, employees, purchase, or tasks.";

  return {
    isConversation: true,
    directResponse: fallbackText,
    spokenSummary: fallbackSpoken
  };
};

/**
 * Determine intent and tool call using OpenAI API or Intelligent Local Classifier
 */
export const planToolCall = async (userInput, conversationHistory = []) => {
  if (openai) {
    try {
      const messages = [
        {
          role: 'system',
          content: `You are the AI Company Assistant for an enterprise company with 1,000+ employees.
You understand English, Hindi (including Devanagari script), and Hinglish fluently.
If the user asks a greeting or general conversational question (e.g. 'hello', 'how are you', 'what can you do', 'who are you', 'thank you'), reply conversationally without calling tools.
If the user asks a business question regarding employees, departments, sales, purchases, HR, accounts, or operations, select the single most appropriate approved tool to fetch live data from SQL Server:
- For asking about total departments or list of all departments (e.g. "company mein kitne department hai?", "show department table", "list of departments", "how many departments in the company?"), call getDepartmentEmployeeCount.
- For asking about an employee's department, designation, or profile (e.g. "Ramesh kis department ka hai?", "Priya kis department ki hai?", "Ramesh ka designation kya hai?"), call getEmployeeDetails with { employeeName: "<Name>" }.
- For asking about employees or headcount in any department (e.g. "Sales department mein kitne employee hai?", "IT mein kitne log hain?"), call getEmployeesByDepartment with { departmentName: "<Dept>" }.
- For asking about department manager / head (e.g. "Who is the manager of IT?"), call getDepartmentManager with { departmentName: "<Dept>" }.
- For asking about employee sales across dynamic time periods (e.g. "Aaj Ramesh ne kitni sales ki?", "Ramesh ne is week kitni sales ki?", "Ramesh ne pichle 15 din mein kitna sale kiya?", "Sunita ne is saal kitna sale kiya?"), call getEmployeeSales with { employeeName: "<Name>", range: "<today|yesterday|week|15 days|this month|last month|this year>" }.
- For asking about total company sales (e.g. "Total company sales this month?"), call getMonthlyCompanySales with { range }.
Always pass parameterized, normalized arguments.`
        },
        ...conversationHistory.slice(-6).map(m => ({
          role: m.role,
          content: m.content
        })),
        { role: 'user', content: userInput }
      ];

      const response = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages,
        tools: openAiToolDefinitions,
        tool_choice: 'auto',
        temperature: 0.1
      });

      const message = response.choices[0]?.message;

      // If OpenAI called a tool
      if (message && message.tool_calls && message.tool_calls.length > 0) {
        const call = message.tool_calls[0];
        const toolName = call.function.name;
        let toolArgs = {};
        try {
          toolArgs = JSON.parse(call.function.arguments || '{}');
        } catch (e) {
          toolArgs = {};
        }
        return {
          provider: 'OpenAI (Live)',
          isConversation: false,
          toolName,
          toolArgs
        };
      }

      // If OpenAI answered conversationally without a tool
      if (message && message.content) {
        return {
          provider: 'OpenAI (Live)',
          isConversation: true,
          directResponse: message.content,
          spokenSummary: message.content.replace(/\|.*\|/g, '').replace(/[#*`_~]/g, '').slice(0, 150)
        };
      }
    } catch (err) {
      console.warn('[OpenAI Service] OpenAI tool planning failed, switching to local NLU engine:', err.message);
    }
  }

  // Reliable Local Multilingual Semantic Classifier
  const fallbackPlan = classifyQueryLocally(userInput);
  return {
    provider: 'Enterprise Multilingual NLU Engine',
    ...fallbackPlan
  };
};
