// Taxonomy values are stored in the database, so keep ids stable.
// MUST stay in sync with server/src/config/taxonomy.js.

export const LEVELS = [
  { id: 'ug', name: { en: 'Undergraduate', bn: 'স্নাতক' } },
  { id: 'pg', name: { en: 'Postgraduate', bn: 'স্নাতকোত্তর' } },
]

export const FACULTIES = [
  { id: 'fdt', name: { en: 'Faculty of Design & Technology', bn: 'ডিজাইন ও টেকনোলজি অনুষদ' } },
  { id: 'fet', name: { en: 'Faculty of Engineering & Technology', bn: 'ইঞ্জিনিয়ারিং ও টেকনোলজি অনুষদ' } },
  { id: 'fob', name: { en: 'Faculty of Business', bn: 'ব্যবসায় অনুষদ' } },
  { id: 'fhss', name: { en: 'Faculty of Humanities & Social Sciences', bn: 'মানবিক ও সামাজিক বিজ্ঞান অনুষদ' } },
  { id: 'ffpa', name: { en: 'Faculty of Fine & Performing Arts', bn: 'চারু ও পরিবেশনা কলা অনুষদ' } },
]

const P = (id, faculty, level, en, bn) => ({ id, faculty, level, name: { en, bn } })

export const PROGRAMS = [
  // ── Undergraduate ──
  P('fashion', 'fdt', 'ug', 'BA (Hons) in Fashion Design and Technology', 'বিএ (অনার্স) ফ্যাশন ডিজাইন ও টেকনোলজি'),
  P('apparel', 'fdt', 'ug', 'BA (Hons) in Apparel Manufacturing Management and Technology', 'বিএ (অনার্স) অ্যাপারেল ম্যানুফ্যাকচারিং ম্যানেজমেন্ট ও টেকনোলজি'),
  P('interior', 'fdt', 'ug', 'BA (Hons) in Interior Architecture', 'বিএ (অনার্স) ইন্টেরিয়র আর্কিটেকচার'),
  P('graphic', 'fdt', 'ug', 'BA (Hons) in Graphic Design and Multimedia', 'বিএ (অনার্স) গ্রাফিক ডিজাইন ও মাল্টিমিডিয়া'),
  P('barch', 'fdt', 'ug', 'Bachelor of Architecture', 'ব্যাচেলর অব আর্কিটেকচার'),
  P('cse', 'fet', 'ug', 'B.Sc. (Hons) in Computer Science and Engineering (CSE)', 'বিএসসি (অনার্স) কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং (সিএসই)'),
  P('csit', 'fet', 'ug', 'B.Sc. (Hons) in Computer Science and Information Technology (CSIT)', 'বিএসসি (অনার্স) কম্পিউটার সায়েন্স অ্যান্ড ইনফরমেশন টেকনোলজি (সিএসআইটি)'),
  P('bba', 'fob', 'ug', 'Bachelor of Business Administration (BBA)', 'ব্যাচেলর অব বিজনেস অ্যাডমিনিস্ট্রেশন (বিবিএ)'),
  P('english', 'fhss', 'ug', 'BA (Hons) in English (Language & Literature)', 'বিএ (অনার্স) ইংরেজি (ভাষা ও সাহিত্য)'),
  P('llb', 'fhss', 'ug', 'Bachelor of Laws (LLB)', 'ব্যাচেলর অব ল’জ (এলএলবি)'),
  P('sociology', 'fhss', 'ug', 'BSS (Hons) in Sociology & Anthropology', 'বিএসএস (অনার্স) সমাজবিজ্ঞান ও নৃবিজ্ঞান'),
  P('bangla', 'fhss', 'ug', 'BA (Hons) in Bangla', 'বিএ (অনার্স) বাংলা'),
  P('govt', 'fhss', 'ug', 'BSS (Hons) in Government & Politics', 'বিএসএস (অনার্স) সরকার ও রাজনীতি'),
  P('islamic', 'fhss', 'ug', 'BA (Hons) in Islamic Studies', 'বিএ (অনার্স) ইসলামিক স্টাডিজ'),
  P('painting', 'ffpa', 'ug', 'Bachelor of Fine Arts (Hons) Drawing & Painting', 'ব্যাচেলর অব ফাইন আর্টস (অনার্স) ড্রয়িং ও পেইন্টিং'),
  P('music', 'ffpa', 'ug', 'Bachelor of Music (Hons) Rabindra, Nazrul, Classical', 'ব্যাচেলর অব মিউজিক (অনার্স) রবীন্দ্র, নজরুল, শাস্ত্রীয়'),
  P('dance', 'ffpa', 'ug', 'Bachelor of Music (Hons) in Dance', 'ব্যাচেলর অব মিউজিক (অনার্স) নৃত্য'),
  // ── Postgraduate ──
  P('ma-fashion', 'fdt', 'pg', 'M.A. in Fashion Design', 'এমএ ফ্যাশন ডিজাইন'),
  P('ma-interior', 'fdt', 'pg', 'M.A. in Interior Design', 'এমএ ইন্টেরিয়র ডিজাইন'),
  P('ma-graphic', 'fdt', 'pg', 'M.A. in Graphic Design and Multimedia', 'এমএ গ্রাফিক ডিজাইন ও মাল্টিমিডিয়া'),
  P('mba-merch', 'fdt', 'pg', 'MBA in Product & Fashion Merchandising', 'এমবিএ প্রোডাক্ট ও ফ্যাশন মার্চেন্ডাইজিং'),
  P('mba', 'fob', 'pg', 'Master of Business Administration (MBA)', 'মাস্টার্স অব বিজনেস অ্যাডমিনিস্ট্রেশন (এমবিএ)'),
  P('ma-english', 'fhss', 'pg', 'MA in English', 'এমএ ইংরেজি'),
  P('llm', 'fhss', 'pg', 'Master of Laws (LLM)', 'মাস্টার অব ল’জ (এলএলএম)'),
  P('ma-bangla', 'fhss', 'pg', 'MA in Bangla', 'এমএ বাংলা'),
  P('mss-sociology', 'fhss', 'pg', 'MSS in Sociology & Anthropology', 'এমএসএস সমাজবিজ্ঞান ও নৃবিজ্ঞান'),
  P('mss-govt', 'fhss', 'pg', 'MSS in Government & Politics', 'এমএসএস সরকার ও রাজনীতি'),
  P('ma-islamic', 'fhss', 'pg', 'MA in Islamic Studies', 'এমএ ইসলামিক স্টাডিজ'),
  P('mfa', 'ffpa', 'pg', 'Master of Fine Arts', 'মাস্টার অব ফাইন আর্টস'),
  P('mmusic', 'ffpa', 'pg', 'Master of Music in Rabindra, Nazrul, Classical', 'মাস্টার অব মিউজিক রবীন্দ্র, নজরুল, শাস্ত্রীয়'),
  P('mmusic-dance', 'ffpa', 'pg', 'Master of Music in Dance', 'মাস্টার অব মিউজিক নৃত্য'),
]

export const SEMESTERS = Array.from({ length: 12 }, (_, i) => `${i + 1}-sem`)

export const TERMS = [
  { id: 'spring', name: { en: 'Spring', bn: 'স্প্রিং' } },
  { id: 'summer', name: { en: 'Summer', bn: 'সামার' } },
  { id: 'autumn', name: { en: 'Autumn', bn: 'অটাম' } },
]

export const EXAM_TYPES = [
  { id: 'mid', name: { en: 'Mid-term', bn: 'মিড-টার্ম' } },
  { id: 'final', name: { en: 'Semester final', bn: 'সেমিস্টার ফাইনাল' } },
  { id: 'quiz', name: { en: 'Class test', bn: 'ক্লাস টেস্ট' } },
]

/** Programs narrowed by optional level and/or faculty (for cascading selects). */
export const programsOf = ({ level, faculty } = {}) =>
  PROGRAMS.filter((p) => (!level || p.level === level) && (!faculty || p.faculty === faculty))

/** Faculties that actually have programs at the given level. */
export const facultiesOf = (level) => FACULTIES.filter((f) => !level || PROGRAMS.some((p) => p.faculty === f.id && p.level === level))

export const programById = (id) => PROGRAMS.find((p) => p.id === id)

const ORD = (n) => {
  const v = n % 100
  if (v >= 11 && v <= 13) return `${n}th`
  return `${n}${{ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'}`
}
export function semesterLabel(value, lang = 'en') {
  const n = parseInt(String(value), 10)
  if (!n) return value || ''
  return lang === 'bn' ? `${n.toLocaleString('bn-BD')} নং সেমিস্টার` : `${ORD(n)} semester`
}

const nameOf = (list, id, lang) => list.find((x) => x.id === id)?.name?.[lang] ?? id
export const examLabel = (id, lang = 'en') => nameOf(EXAM_TYPES, id, lang)
export const termLabel = (id, lang = 'en') => nameOf(TERMS, id, lang)
export const levelLabel = (id, lang = 'en') => nameOf(LEVELS, id, lang)
export const facultyLabel = (id, lang = 'en') => nameOf(FACULTIES, id, lang)
export const departmentLabel = (id, lang = 'en') => (id === 'general' ? (lang === 'bn' ? 'সাধারণ' : 'General') : nameOf(PROGRAMS, id, lang))
