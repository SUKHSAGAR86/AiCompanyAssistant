/**
 * Devanagari-to-Hinglish (Romanized Hindi + English loanwords) transliterator.
 * Used when the user selects English mode and speaks in Hindi/Hinglish so that
 * spoken words appear in clean Romanized Hinglish inside the chat input box.
 */

// Exact word-level mappings for common Hindi words, English loanwords written in
// Devanagari by SpeechRecognition, company departments, and employee names.
const WORD_DICTIONARY = {
  // Greetings & conversational
  'नमस्ते': 'namaste',
  'नमस्कार': 'namaskar',
  'प्रणाम': 'pranam',
  'हेलो': 'hello',
  'हेल्लो': 'hello',
  'हाय': 'hi',
  'हे': 'hey',
  'धन्यवाद': 'dhanyawad',
  'शुक्रिया': 'shukriya',
  'थैंक': 'thank',
  'थैंक्स': 'thanks',
  'यू': 'you',
  'प्लीज': 'please',
  'ओके': 'ok',
  'सॉरी': 'sorry',

  // Common Hindi pronouns, postpositions, verbs & question words
  'मैं': 'main',
  'में': 'me',
  'मे': 'me',
  'मुझको': 'mujhko',
  'मुझे': 'mujhe',
  'मुझसे': 'mujhse',
  'मेरा': 'mera',
  'मेरी': 'meri',
  'मेरे': 'mere',
  'हम': 'hum',
  'हमारा': 'hamara',
  'हमारी': 'hamari',
  'हमारे': 'hamare',
  'आप': 'aap',
  'आपका': 'aapka',
  'आपकी': 'aapki',
  'आपके': 'aapke',
  'तुम': 'tum',
  'तुम्हारा': 'tumhara',
  'यह': 'yah',
  'ये': 'ye',
  'वह': 'wah',
  'वो': 'woh',
  'इस': 'is',
  'उस': 'us',
  'इन': 'in',
  'उन': 'un',
  'ने': 'ne',
  'को': 'ko',
  'से': 'se',
  'का': 'ka',
  'की': 'ki',
  'के': 'ke',
  'पर': 'par',
  'पे': 'pe',
  'तक': 'tak',
  'लिए': 'liye',
  'लिये': 'liye',
  'साथ': 'saath',
  'बारे': 'baare',
  'और': 'aur',
  'या': 'ya',
  'भी': 'bhi',
  'तो': 'toh',
  'ही': 'hi',
  'नहीं': 'nahi',
  'नही': 'nahi',
  'ना': 'na',
  'न': 'na',
  'हाँ': 'haan',
  'हां': 'haan',
  'जी': 'ji',
  'है': 'hai',
  'हैं': 'hain',
  'हो': 'ho',
  'हूँ': 'hoon',
  'हूं': 'hoon',
  'था': 'tha',
  'थी': 'thi',
  'थे': 'the',
  'हुआ': 'hua',
  'हुई': 'hui',
  'हुए': 'hue',
  'होगी': 'hogi',
  'होगा': 'hoga',
  'होंगे': 'honge',
  'कुल': 'kul',
  'कितने': 'kitne',
  'कितनी': 'kitni',
  'कितना': 'kitna',
  'क्या': 'kya',
  'कौन': 'kaun',
  'किस': 'kis',
  'किसने': 'kisne',
  'किसका': 'kiska',
  'किसकी': 'kiski',
  'किसके': 'kiske',
  'किसमें': 'kisme',
  'कहाँ': 'kahan',
  'कहां': 'kahan',
  'कब': 'kab',
  'क्यों': 'kyun',
  'क्योंकि': 'kyunki',
  'कैसे': 'kaise',
  'कैसा': 'kaisa',
  'कैसी': 'kaisi',
  'सारे': 'saare',
  'सभी': 'sabhi',
  'सब': 'sab',
  'पूरा': 'poora',
  'पूरी': 'poori',
  'पूरे': 'poore',
  'हर': 'har',
  'कोई': 'koi',
  'कुछ': 'kuch',
  'ज्यादा': 'zyada',
  'कम': 'kam',
  'अच्छा': 'accha',
  'ठीक': 'theek',
  'बढ़िया': 'badhiya',
  'किया': 'kiya',
  'किए': 'kiye',
  'किये': 'kiye',
  'करो': 'karo',
  'करें': 'karen',
  'करना': 'karna',
  'करते': 'karte',
  'करता': 'karta',
  'करती': 'karti',
  'सकता': 'sakta',
  'सकते': 'sakte',
  'सकती': 'sakti',
  'बताओ': 'batao',
  'बताइए': 'bataiye',
  'बताइये': 'bataiye',
  'बताएं': 'batayein',
  'दिखाओ': 'dikhao',
  'दिखाइए': 'dikhaiye',
  'दिखाइये': 'dikhaiye',
  'दिखाएं': 'dikhayein',
  'बोलो': 'bolo',
  'दो': 'do',
  'दीजिए': 'dijiye',
  'दीजिये': 'dijiye',
  'लो': 'lo',
  'रहा': 'raha',
  'रही': 'rahi',
  'रहे': 'rahe',
  'काम': 'kaam',
  'बाकी': 'baki',
  'नया': 'naya',
  'नए': 'naye',
  'नये': 'naye',
  'नई': 'nayi',
  'नयी': 'nayi',
  'दिया': 'diya',
  'लिया': 'liya',
  'गया': 'gaya',
  'गई': 'gayi',
  'गए': 'gaye',
  'जाता': 'jata',
  'जाती': 'jati',
  'जाते': 'jate',
  'चाहिए': 'chahiye',
  'चाहिये': 'chahiye',
  'चला': 'chala',
  'चल': 'chal',
  'रही': 'rahi',
  'मिल': 'mil',
  'मिला': 'mila',
  'मिले': 'mile',
  'जोड़': 'jod',

  // Time & Date words (Hindi)
  'आज': 'aaj',
  'आजके': 'aaj ke',
  'कल': 'kal',
  'बीता': 'beeta',
  'परसों': 'parso',
  'पिछले': 'pichle',
  'पिछला': 'pichla',
  'पिछली': 'pichli',
  'अगले': 'agle',
  'अगला': 'agla',
  'दिन': 'din',
  'दिनों': 'dino',
  'हफ्ता': 'hafta',
  'हफ्ते': 'hafte',
  'हफ्तों': 'hafto',
  'सप्ताह': 'saptah',
  'सप्ताहों': 'saptaho',
  'महीना': 'mahina',
  'महीने': 'mahine',
  'महीनों': 'mahino',
  'माह': 'maah',
  'मास': 'maas',
  'साल': 'saal',
  'सालों': 'saalo',
  'वर्ष': 'varsh',
  'वित्तीय': 'financial',
  'वर्तमान': 'current',

  // Hindi business terms
  'कर्मचारी': 'karmchari',
  'कर्मचारियों': 'karmchariyon',
  'लोग': 'log',
  'सदस्य': 'sadasya',
  'विभाग': 'vibhag',
  'विभागों': 'vibhagon',
  'प्रबंधक': 'prabandhak',
  'प्रमुख': 'pramukh',
  'पद': 'pad',
  'पदवी': 'padvi',
  'बिक्री': 'bikri',
  'बेचा': 'becha',
  'बेची': 'bechi',
  'बेचे': 'beche',
  'बिका': 'bika',
  'खरीद': 'kharid',
  'खरीदा': 'kharida',
  'खरीदी': 'kharidi',
  'खरीदे': 'kharide',
  'क्रय': 'kray',
  'विक्रेता': 'vikreta',
  'चालान': 'chalan',
  'बिल': 'bill',
  'कार्य': 'karya',
  'तुलना': 'tulna',
  'परिचय': 'parichay',
  'जानकारी': 'jankari',
  'खाता': 'khata',
  'वित्त': 'vitt',
  'परिचालन': 'parichalan',
  'प्रशासन': 'prashasan',
  'संसाधन': 'sansadhan',
  'मानव': 'manav',
  'मदद': 'madad',
  'सहायता': 'sahayata',

  // English company / business / UI words commonly returned in Devanagari by hi-IN STT
  'कंपनी': 'company',
  'कम्पनी': 'company',
  'डिपार्टमेंट': 'department',
  'डिपार्टमेन्ट': 'department',
  'डिपार्टमेंट्स': 'departments',
  'डिपार्टमेन्ट्स': 'departments',
  'डिपार्टमेंटल': 'departmental',
  'एम्प्लॉई': 'employee',
  'एम्प्लॉयी': 'employee',
  'इम्प्लॉई': 'employee',
  'इम्प्लॉयी': 'employee',
  'एम्प्लॉईज': 'employees',
  'एम्प्लॉइज': 'employees',
  'एम्प्लॉयीज': 'employees',
  'इम्प्लॉईज': 'employees',
  'इम्प्लॉइज': 'employees',
  'सेल': 'sale',
  'सेल्स': 'sales',
  'परचेज': 'purchase',
  'पर्चेज': 'purchase',
  'पर्चेस': 'purchase',
  'परचेजेस': 'purchases',
  'प्रोक्योरमेंट': 'procurement',
  'अकाउंट': 'account',
  'अकाउंट्स': 'accounts',
  'अकाउंटिंग': 'accounting',
  'फाइनेंस': 'finance',
  'फाइनेंशियल': 'financial',
  'ऑपरेशन': 'operation',
  'ऑपरेशंस': 'operations',
  'ऑपरेशन्स': 'operations',
  'एडमिनिस्ट्रेशन': 'administration',
  'एडमिन': 'admin',
  'आईटी': 'IT',
  'एचआर': 'HR',
  'मैनेजर': 'manager',
  'मैनेजर्स': 'managers',
  'हेड': 'head',
  'डायरेक्टर': 'director',
  'लीड': 'lead',
  'डेजिग्नेशन': 'designation',
  'रोल': 'role',
  'पोस्ट': 'post',
  'स्टाफ': 'staff',
  'टीम': 'team',
  'मेंबर': 'member',
  'मेंबर्स': 'members',
  'इन्वॉइस': 'invoice',
  'इनवॉइस': 'invoice',
  'इन्वॉइसेस': 'invoices',
  'इनवॉइसेस': 'invoices',
  'टास्क': 'task',
  'टास्क्स': 'tasks',
  'पेंडिंग': 'pending',
  'कंप्लीटेड': 'completed',
  'कम्प्लीटेड': 'completed',
  'कंपेयर': 'compare',
  'कम्पेयर': 'compare',
  'कंपैरिजन': 'comparison',
  'टोटल': 'total',
  'ग्रांड': 'grand',
  'ग्रैंड': 'grand',
  'अमाउंट': 'amount',
  'रेवेन्यू': 'revenue',
  'प्रॉफिट': 'profit',
  'एक्सपेंस': 'expense',
  'एक्सपेंसेस': 'expenses',
  'सैलरी': 'salary',
  'पेरोल': 'payroll',
  'बैलेंस': 'balance',
  'पेमेंट': 'payment',
  'पेड': 'paid',
  'अनपेड': 'unpaid',
  'वेंडर': 'vendor',
  'वेंडर्स': 'vendors',
  'सप्लायर': 'supplier',
  'सप्लायर्स': 'suppliers',
  'कस्टमर': 'customer',
  'कस्टमर्स': 'customers',
  'प्रोडक्ट': 'product',
  'प्रोडक्ट्स': 'products',
  'रिपोर्ट': 'report',
  'रिपोर्ट्स': 'reports',
  'समरी': 'summary',
  'डिटेल': 'detail',
  'डिटेल्स': 'details',
  'प्रोफाइल': 'profile',
  'स्टेटस': 'status',
  'टेबल': 'table',
  'टेबल्स': 'tables',
  'लिस्ट': 'list',
  'काउंट': 'count',
  'नंबर': 'number',
  'जॉइन': 'join',
  'जॉइंड': 'joined',
  'जॉइनिंग': 'joining',
  'एक्टिव': 'active',
  'इनएक्टिव': 'inactive',
  'वाइज': 'wise',
  'चेक': 'check',
  'शो': 'show',
  'व्यू': 'view',
  'डिस्प्ले': 'display',
  'ऑल': 'all',
  'मंथ': 'month',
  'मंथ्स': 'months',
  'वीक': 'week',
  'वीक्स': 'weeks',
  'ईयर': 'year',
  'इयर': 'year',
  'ईयर्स': 'years',
  'डे': 'day',
  'डेज': 'days',
  'टुडे': 'today',
  'यस्टरडे': 'yesterday',
  'लास्ट': 'last',
  'दिस': 'this',
  'करंट': 'current',
  'मंथली': 'monthly',
  'डेली': 'daily',
  'वीकली': 'weekly',
  'ईयरली': 'yearly',
  'एनुअल': 'annual',
  'सॉफ्टवेयर': 'software',
  'टेक': 'tech',
  'लॉजिस्टिक्स': 'logistics',
  'इंफॉर्मेशन': 'information',
  'टेक्नोलॉजी': 'technology',

  // Common English function words (in case pure English is spoken in hi-IN mode)
  'हू': 'who',
  'व्हाट': 'what',
  'व्हिच': 'which',
  'व्हेन': 'when',
  'व्हेयर': 'where',
  'हाउ': 'how',
  'मेनी': 'many',
  'मच': 'much',
  'इज': 'is',
  'आर': 'are',
  'वाज': 'was',
  'वर': 'were',
  'द': 'the',
  'ऑफ': 'of',
  'फॉर': 'for',
  'टू': 'to',
  'फ्रॉम': 'from',
  'विद': 'with',
  'एंड': 'and',
  'बाय': 'by',
  'डिड': 'did',
  'मेक': 'make',
  'मेड': 'made',
  'वर्क': 'work',
  'वर्किंग': 'working',
  'हैव': 'have',
  'हैज': 'has',
  'डज': 'does',
  'बिलॉन्ग': 'belong',
  'बिलॉन्ग्स': 'belongs',
  'टेल': 'tell',
  'गिव': 'give',
  'अबाउट': 'about',

  // Common Hindi number words
  'एक': 'ek',
  'दो': 'do',
  'तीन': 'teen',
  'चार': 'chaar',
  'पांच': 'paanch',
  'पाँच': 'paanch',
  'छह': 'chhah',
  'सात': 'saat',
  'आठ': 'aath',
  'नौ': 'nau',
  'दस': 'das',
  'पंद्रह': '15',
  'बीस': '20',
  'पच्चीस': '25',
  'तीस': '30',
  'सौ': 'sau',
  'हजार': 'hazaar',
  'लाख': 'lakh',
  'करोड़': 'crore',

  // Known Company Employees (keep proper capitalization)
  'रमेश': 'Ramesh',
  'विक्रम': 'Vikram',
  'प्रिया': 'Priya',
  'अमित': 'Amit',
  'कविता': 'Kavita',
  'रोहन': 'Rohan',
  'सुनीता': 'Sunita',
  'राजेश': 'Rajesh',
  'नेहा': 'Neha',
  'सुरेश': 'Suresh',
  'मनोज': 'Manoj',
  'अनन्या': 'Ananya',
  'अनीता': 'Anita',
  'पूजा': 'Pooja',
  'संजय': 'Sanjay',
  'दीपा': 'Deepa',
  'राहुल': 'Rahul',
  'मीरा': 'Meera',
  'अर्जुन': 'Arjun',
  'करण': 'Karan',
  'सुनील': 'Sunil',
  'शर्मा': 'Sharma',
  'पटेल': 'Patel',
  'वर्मा': 'Verma',
  'जोशी': 'Joshi',
  'कुलकर्णी': 'Kulkarni',
  'सिंह': 'Singh',
  'मेनन': 'Menon',
  'कुमार': 'Kumar',
  'नायर': 'Nair',
  'तिवारी': 'Tiwari',
  'सेन': 'Sen',
  'रॉय': 'Roy',
  'हेगड़े': 'Hegde',
  'राव': 'Rao',
  'गुप्ता': 'Gupta',
  'सक्सेना': 'Saxena',
  'कृष्णन': 'Krishnan',
  'मेहता': 'Mehta',
  'भाटिया': 'Bhatia',
  'कपूर': 'Kapoor'
};

const INDEPENDENT_VOWELS = {
  'अ': 'a',
  'आ': 'aa',
  'इ': 'i',
  'ई': 'ee',
  'उ': 'u',
  'ऊ': 'oo',
  'ऋ': 'ri',
  'ए': 'e',
  'ऐ': 'ai',
  'ओ': 'o',
  'औ': 'au',
  'ऑ': 'o',
  'ऍ': 'e',
  'अं': 'an',
  'अः': 'ah'
};

const MATRAS = {
  'ा': 'a',
  'ि': 'i',
  'ी': 'ee',
  'ु': 'u',
  'ू': 'oo',
  'ृ': 'ri',
  'े': 'e',
  'ै': 'ai',
  'ो': 'o',
  'ौ': 'au',
  'ॉ': 'o',
  'ॅ': 'e'
};

const CONSONANTS = {
  'क': 'k',
  'ख': 'kh',
  'ग': 'g',
  'घ': 'gh',
  'ङ': 'ng',
  'च': 'ch',
  'छ': 'chh',
  'ज': 'j',
  'झ': 'jh',
  'ञ': 'ny',
  'ट': 't',
  'ठ': 'th',
  'ड': 'd',
  'ढ': 'dh',
  'ण': 'n',
  'त': 't',
  'थ': 'th',
  'द': 'd',
  'ध': 'dh',
  'न': 'n',
  'प': 'p',
  'फ': 'ph',
  'ब': 'b',
  'भ': 'bh',
  'म': 'm',
  'य': 'y',
  'र': 'r',
  'ल': 'l',
  'ळ': 'l',
  'व': 'v',
  'श': 'sh',
  'ष': 'sh',
  'स': 's',
  'ह': 'h',
  // Precomposed nukta consonants
  'क़': 'q',
  'ख़': 'kh',
  'ग़': 'gh',
  'ज़': 'z',
  'ड़': 'd',
  'ढ़': 'dh',
  'फ़': 'f',
  'य़': 'y'
};

const NUKTA_MAP = {
  'क': 'q',
  'ख': 'kh',
  'ग': 'gh',
  'ज': 'z',
  'ड': 'd',
  'ढ': 'dh',
  'फ': 'f',
  'य': 'y'
};

const DEVANAGARI_DIGITS = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9'
};

const VIRAMA = '्';
const NUKTA = '़';
const ANUSVARA = 'ं';
const CHANDRABINDU = 'ँ';
const VISARGA = 'ः';
const LABIAL_CONSONANTS = new Set(['प', 'फ', 'ब', 'भ', 'म', 'फ़']);

const isConsonant = (ch) => Object.prototype.hasOwnProperty.call(CONSONANTS, ch);
const isMatra = (ch) => Object.prototype.hasOwnProperty.call(MATRAS, ch);
const isVowel = (ch) => Object.prototype.hasOwnProperty.call(INDEPENDENT_VOWELS, ch);

/**
 * Rule-based phonetic transliteration for a single Devanagari word
 */
const transliterateDevanagariWord = (word) => {
  if (!word) return '';
  if (Object.prototype.hasOwnProperty.call(WORD_DICTIONARY, word)) {
    return WORD_DICTIONARY[word];
  }

  // Handle Devanagari digits-only tokens quickly
  if (/^[०-९]+$/.test(word)) {
    return word.replace(/[०-९]/g, (d) => DEVANAGARI_DIGITS[d]);
  }

  const chars = Array.from(word);
  let out = '';
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i];

    if (DEVANAGARI_DIGITS[ch]) {
      out += DEVANAGARI_DIGITS[ch];
      i++;
      continue;
    }

    if (ch === '।' || ch === '॥') {
      out += '.';
      i++;
      continue;
    }

    if (isVowel(ch)) {
      out += INDEPENDENT_VOWELS[ch];
      i++;
      if (chars[i] === ANUSVARA || chars[i] === CHANDRABINDU) {
        const nextC = chars[i + 1];
        out += chars[i] === ANUSVARA && LABIAL_CONSONANTS.has(nextC) ? 'm' : 'n';
        i++;
      } else if (chars[i] === VISARGA) {
        out += 'h';
        i++;
      }
      continue;
    }

    if (isConsonant(ch)) {
      const prevWasVirama = i > 0 && chars[i - 1] === VIRAMA;

      // Special common conjuncts: क्ष, त्र, ज्ञ
      if (ch === 'क' && chars[i + 1] === VIRAMA && chars[i + 2] === 'ष') {
        out += 'ksh';
        i += 3;
        // Check vowel/matra after ष
        if (i < chars.length && isMatra(chars[i])) {
          const matra = chars[i];
          const isFinalMatra = i === chars.length - 1;
          out += matra === 'ी' && isFinalMatra ? 'i' : MATRAS[matra];
          i++;
        } else if (i < chars.length && chars[i] === VIRAMA) {
          i++;
        } else if (i < chars.length) {
          out += 'a';
        }
        continue;
      }

      if (ch === 'ज' && chars[i + 1] === VIRAMA && chars[i + 2] === 'ञ') {
        out += 'gy';
        i += 3;
        if (i < chars.length && isMatra(chars[i])) {
          const matra = chars[i];
          const isFinalMatra = i === chars.length - 1;
          out += matra === 'ी' && isFinalMatra ? 'i' : MATRAS[matra];
          i++;
        } else if (i < chars.length && chars[i] === VIRAMA) {
          i++;
        } else {
          out += 'a';
        }
        continue;
      }

      let base = CONSONANTS[ch];
      i++;

      // Handle combining Nukta
      if (i < chars.length && chars[i] === NUKTA) {
        base = NUKTA_MAP[ch] || base;
        i++;
      }

      out += base;

      // Check following character: virama, matra, or inherent schwa 'a'
      if (i < chars.length && chars[i] === VIRAMA) {
        // Explicit virama: suppress inherent 'a'
        i++;
        continue;
      }

      if (i < chars.length && isMatra(chars[i])) {
        const matra = chars[i];
        const isFinalMatra = i === chars.length - 1 ||
          (i === chars.length - 2 && (chars[i + 1] === ANUSVARA || chars[i + 1] === CHANDRABINDU));
        out += matra === 'ी' && isFinalMatra ? 'i' : MATRAS[matra];
        i++;
      } else {
        // Inherent schwa 'a' handling (Hindi schwa deletion):
        // - Drop at end of word (unless it's a single consonant or preceded by virama)
        // - Drop before a consonant that has an explicit matra when not at word start or after virama
        const atWordEnd = i >= chars.length;
        const followedByAnusvaraAtEnd =
          (chars[i] === ANUSVARA || chars[i] === CHANDRABINDU || chars[i] === VISARGA) &&
          i === chars.length - 1;

        if (atWordEnd) {
          if (out === base || prevWasVirama) {
            out += 'a';
          }
        } else if (followedByAnusvaraAtEnd) {
          out += 'a';
        } else {
          // Look ahead at next consonant: if mid-word bare consonant precedes a consonant with a matra,
          // Hindi usually deletes the schwa (e.g., करना -> karna, सकते -> sakte).
          const nextCh = chars[i];
          const afterNext = chars[i + 1];
          const isMidWordBare = out !== base && !prevWasVirama;
          const nextHasMatra = isConsonant(nextCh) && (isMatra(afterNext) || (afterNext === NUKTA && isMatra(chars[i + 2])));
          if (!(isMidWordBare && nextHasMatra)) {
            out += 'a';
          }
        }
      }

      // Trailing anusvara / chandrabindu / visarga
      if (i < chars.length && (chars[i] === ANUSVARA || chars[i] === CHANDRABINDU)) {
        const nextC = chars[i + 1];
        out += chars[i] === ANUSVARA && LABIAL_CONSONANTS.has(nextC) ? 'm' : 'n';
        i++;
      } else if (i < chars.length && chars[i] === VISARGA) {
        out += 'h';
        i++;
      }
      continue;
    }

    // Any other Devanagari mark
    if (isMatra(ch)) {
      out += MATRAS[ch];
    } else if (ch === ANUSVARA || ch === CHANDRABINDU) {
      out += 'n';
    } else if (ch === VISARGA) {
      out += 'h';
    }
    i++;
  }

  return out;
};

/**
 * Converts Devanagari (or mixed Devanagari + English) text into clean Hinglish (Roman script).
 * Non-Devanagari words, English text, numbers, and punctuation are preserved as-is.
 */
export const transliterateToHinglish = (text) => {
  if (!text || typeof text !== 'string') return '';

  // Fast path if there are no Devanagari characters at all
  if (!/[\u0900-\u097F]/.test(text)) {
    return text.replace(/\s+/g, ' ').trim();
  }

  // Split around contiguous Devanagari runs so mixed English/numbers/punctuation stay intact
  const parts = text.split(/([\u0900-\u097F]+)/g);
  const converted = parts
    .map((part) => {
      if (!part) return '';
      if (/^[\u0900-\u097F]+$/.test(part)) {
        return transliterateDevanagariWord(part);
      }
      return part;
    })
    .join('');

  return converted.replace(/\s+/g, ' ').trim();
};
