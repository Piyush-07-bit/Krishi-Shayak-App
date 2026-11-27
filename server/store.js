import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function createSeedData() {
  const now = Date.now();
  return {
    users: [
      {
        id: 'farmer-1',
        name: 'Ramesh Kumar',
        email: 'farmer@krishisahayak.in',
        phone: '9876543210',
        password: 'farmer123',
        role: 'farmer',
        district: 'Karnal',
        state: 'Haryana',
        crops: ['Wheat', 'Rice', 'Tomato'],
        season: 'Rabi',
        soilType: 'Alluvial Loam',
        landAcres: 4.5,
        farmerCategory: 'Small & Marginal',
        language: 'hi',
        lowBandwidth: false,
        createdAt: new Date(now - 86400000 * 14).toISOString(),
      },
      {
        id: 'expert-1',
        name: 'Dr. Anita Verma',
        email: 'officer@krishisahayak.in',
        phone: '9811223344',
        password: 'officer123',
        role: 'expert',
        district: 'East Delhi',
        state: 'Delhi',
        crops: ['Wheat', 'Rice', 'Mustard', 'Tomato'],
        season: 'Rabi',
        soilType: 'Alluvial',
        landAcres: 0,
        farmerCategory: 'Extension Officer (ICAR/KVK)',
        language: 'en',
        lowBandwidth: false,
        createdAt: new Date(now - 86400000 * 30).toISOString(),
      },
    ],
    queries: [
      {
        id: 'q-seed-1',
        userId: 'farmer-1',
        question: 'My wheat leaves have yellow rust stripes in Karnal. What should I spray?',
        inputType: 'text',
        language: 'en',
        intent: 'disease',
        keywords: ['wheat', 'yellow rust', 'stripes', 'spray'],
        context: { location: 'Karnal, Haryana', crop: 'Wheat', season: 'Rabi' },
        answer:
          'Based on ICAR-IIWBR Karnal guidelines for Yellow Rust (Puccinia striiformis) in Wheat:\n\n1. Immediate Action: Inspect nearby patches to confirm bright yellow powdery pustules arranged in linear stripes.\n2. Recommended Spray: Apply Propiconazole 25% EC (Tilt) at 1 ml per litre of water (200 ml in 200L water per acre) or Tebuconazole 25.9% EC.\n3. Organic/Preventive Option: Spray Neem-based formulation as early deterrent and avoid excess Nitrogen top-dressing.\n4. Weather Advisory: Spray during calm morning or evening hours when no rain is expected for 6 hours.',
        answerHi:
          'ICAR-IIWBR करनाल दिशानिर्देशों के अनुसार गेहूँ में पीला रतुआ (Yellow Rust) के लिए सलाह:\n\n1. तुरंत जांच: पत्तियों पर सीधी धारियों में पीले पाउडर जैसे धब्बे देखें।\n2. रासायनिक उपचार: प्रोपिकोनाज़ोल 25% EC (1 मिली प्रति लीटर पानी, यानी 200 मिली प्रति एकड़) का छिड़काव करें।\n3. जैविक व सावधानी: यूरिया का अत्यधिक प्रयोग न करें और साफ मौसम में सुबह या शाम को छिड़काव करें।',
        sources: [
          { title: 'ICAR-IIWBR Wheat Rust Advisory', url: 'https://iiwbr.icar.gov.in/' },
          { title: 'KAU Plant Protection Guidelines', url: 'https://kau.in/' },
        ],
        provider: 'ICAR/KAU Local RAG Engine',
        rating: 5,
        feedbackText: 'Worked well, yellow stripes stopped spreading after first spray.',
        consentGiven: true,
        status: 'resolved',
        correctedAnswer: '',
        reviewedBy: '',
        createdAt: new Date(now - 86400000 * 3).toISOString(),
      },
      {
        id: 'q-seed-2',
        userId: 'farmer-1',
        question: 'Can I apply urea before tomorrow rain?',
        inputType: 'voice',
        language: 'en',
        intent: 'fertilizer',
        keywords: ['urea', 'rain', 'apply'],
        context: { location: 'Karnal, Haryana', crop: 'Wheat', season: 'Rabi' },
        answer:
          'Avoid broadcasting urea right before heavy rainfall, as nitrogen will leach or wash off with runoff. Wait until rain stops and soil reaches moist field capacity.',
        answerHi:
          'तेज़ बारिश से पहले यूरिया का छिड़काव न करें, क्योंकि नाइट्रोजन बहकर नष्ट हो सकती है। बारिश रुकने और खेत में उचित नमी रहने पर ही प्रयोग करें।',
        sources: [{ title: 'ICAR Nutrient Management Guide', url: 'https://icar.org.in/' }],
        provider: 'ICAR/KAU Local RAG Engine',
        rating: 2,
        feedbackText: 'Needed exact dose per acre for HD-2967 wheat variety.',
        consentGiven: true,
        status: 'needs_review',
        correctedAnswer: '',
        reviewedBy: '',
        createdAt: new Date(now - 86400000 * 1).toISOString(),
      },
    ],
    diseaseScans: [
      {
        id: 'scan-seed-1',
        userId: 'farmer-1',
        crop: 'Tomato',
        location: 'Karnal, Haryana',
        imageName: 'tomato-leaf-sample.jpg',
        imageUrl: '',
        diseaseName: 'Late Blight (Phytophthora infestans)',
        diseaseNameHi: 'टमाटर का पछेती झुलसा रोग (Late Blight)',
        confidence: 91,
        severity: 'High',
        symptoms:
          'Dark water-soaked irregular lesions on leaf margins and stems, often with white fungal growth on the underside in humid weather.',
        organicTreatment:
          'Remove and destroy infected lower leaves immediately. Spray Copper Oxychloride (organic-approved fixed copper) or Trichoderma viride bio-fungicide (5g/L water) every 7 days.',
        chemicalTreatment:
          'Spray Mancozeb 75% WP @ 2.5 g/litre water or Metalaxyl + Mancozeb (Ridomil Gold) @ 2 g/litre water at 10-day intervals. Observe 7-day pre-harvest interval.',
        prevention:
          'Avoid overhead irrigation in the evening; maintain 60x45 cm spacing for airflow; use disease-free seedlings and crop rotation.',
        sources: [
          { title: 'ICAR-IIHR Tomato Disease Manual', url: 'https://iihr.res.in/' },
          { title: 'KAU Package of Practices - Vegetables', url: 'https://kau.in/' },
        ],
        createdAt: new Date(now - 86400000 * 2).toISOString(),
      },
    ],
    diaryEntries: [
      {
        id: 'diary-1',
        userId: 'farmer-1',
        date: new Date(now - 86400000 * 10).toISOString().slice(0, 10),
        activityType: 'Sowing',
        crop: 'Wheat (HD-2967)',
        notes: 'Completed line sowing at 20 cm row spacing with 40 kg/acre seed rate and basal DAP.',
        costInr: 4200,
        yieldKg: 0,
      },
      {
        id: 'diary-2',
        userId: 'farmer-1',
        date: new Date(now - 86400000 * 5).toISOString().slice(0, 10),
        activityType: 'Irrigation',
        crop: 'Wheat (HD-2967)',
        notes: 'First Crown Root Initiation (CRI) irrigation completed at 21 DAS.',
        costInr: 650,
        yieldKg: 0,
      },
      {
        id: 'diary-3',
        userId: 'farmer-1',
        date: new Date(now - 86400000 * 2).toISOString().slice(0, 10),
        activityType: 'Observation',
        crop: 'Tomato',
        notes: 'Noticed dark leaf spots after morning fog; scanned with Krishi Sahayak Disease Tool.',
        costInr: 0,
        yieldKg: 0,
      },
    ],
    forumPosts: [
      {
        id: 'post-1',
        authorId: 'farmer-1',
        authorName: 'Ramesh Kumar',
        authorRole: 'farmer',
        location: 'Karnal, Haryana',
        crop: 'Wheat',
        title: 'Best time for first irrigation and zinc application in wheat?',
        body: 'I sowed HD-2967 wheat 20 days ago. Soil test showed mild zinc deficiency. Should I mix zinc sulphate with first urea top dressing?',
        bodyHi:
          'मैंने 20 दिन पहले HD-2967 गेहूँ बोया था। मिट्टी की जांच में हल्की जिंक की कमी आई है। क्या पहली सिंचाई के बाद यूरिया के साथ जिंक सल्फेट डाल सकते हैं?',
        upvotes: 14,
        createdAt: new Date(now - 86400000 * 4).toISOString(),
        replies: [
          {
            id: 'rep-1',
            authorName: 'Dr. Anita Verma',
            authorRole: 'expert',
            body: 'Yes, apply 21% Zinc Sulphate @ 10 kg/acre mixed with dry soil or spray 0.5% Zinc Sulphate + 2% Urea solution after CRI irrigation (21-25 DAS). Do not mix directly with DAP.',
            bodyHi:
              'हाँ, पहली सिंचाई (21-25 दिन) के बाद 21% जिंक सल्फेट 10 किग्रा/एकड़ सूखी मिट्टी में मिलाकर डालें या 0.5% जिंक सल्फेट + 2% यूरिया का छिड़काव करें। इसे DAP के साथ न मिलाएं।',
            createdAt: new Date(now - 86400000 * 3).toISOString(),
          },
        ],
      },
      {
        id: 'post-2',
        authorId: 'farmer-2',
        authorName: 'Suresh Patil',
        authorRole: 'farmer',
        location: 'Nashik, Maharashtra',
        crop: 'Tomato',
        title: 'How to reduce fruit borer damage organically in tomato?',
        body: 'Seeing holes in young green tomatoes. Looking for low-cost organic control before flowering stage ends.',
        bodyHi:
          'हरे टमाटरों में छेद दिख रहे हैं। फूल आने की अवस्था में कम लागत वाला जैविक उपाय बताएं।',
        upvotes: 9,
        createdAt: new Date(now - 86400000 * 2).toISOString(),
        replies: [
          {
            id: 'rep-2',
            authorName: 'Mahesh Yadav',
            authorRole: 'farmer',
            body: 'Install 5 pheromone traps per acre and plant African Marigold as trap crop on every 16th row. Spray Neem Oil 1500 ppm @ 3 ml/L.',
            bodyHi:
              'प्रति एकड़ 5 फेरोमोन ट्रैप लगाएं और हर 16वीं कतार में गेंदा (Marigold) लगाएं। नीम का तेल 1500 ppm @ 3 मिली/लीटर का छिड़काव करें।',
            createdAt: new Date(now - 86400000 * 1).toISOString(),
          },
        ],
      },
    ],
    chatMessages: [
      {
        id: 'chat-1',
        authorId: 'farmer-1',
        authorName: 'Ramesh Kumar',
        authorRole: 'farmer',
        location: 'Karnal, Haryana',
        text: 'Good morning brothers! Karnal mandi tomato price reached ₹1,850/quintal today.',
        textHi: 'सुप्रभात किसान भाइयों! आज करनाल मंडी में टमाटर का भाव ₹1,850 प्रति क्विंटल रहा।',
        language: 'en',
        audioDataUrl: '',
        createdAt: new Date(now - 3600000 * 3).toISOString(),
      },
      {
        id: 'chat-2',
        authorId: 'expert-1',
        authorName: 'Dr. Anita Verma (KVK)',
        authorRole: 'expert',
        location: 'East Delhi',
        text: 'Light fog expected across North India tomorrow morning. Avoid foliar spraying before 10 AM.',
        textHi: 'कल सुबह उत्तर भारत में हल्का कोहरा रहने की संभावना है। सुबह 10 बजे से पहले पत्तियों पर छिड़काव न करें।',
        language: 'en',
        audioDataUrl: '',
        createdAt: new Date(now - 3600000 * 1).toISOString(),
      },
    ],
    learnedKnowledge: [
      {
        id: 'lk-1',
        keywords: ['pm kisan', 'installment', 'ekyc', 'pm-kisan'],
        crop: 'All',
        questionPattern: 'PM-KISAN installment not received or eKYC pending',
        verifiedAnswer:
          'To receive the ₹2,000 PM-KISAN installment, ensure: (1) Aadhaar-bank seeding (DBT enabled), (2) Land seeding status shows YES on pmkisan.gov.in Beneficiary Status, and (3) e-KYC is completed via OTP or nearest CSC centre.',
        verifiedAnswerHi:
          'पीएम-किसान की ₹2,000 की किस्त पाने के लिए सुनिश्चित करें: (1) बैंक खाता आधार से लिंक (DBT) हो, (2) pmkisan.gov.in पर Land Seeding "YES" हो, और (3) OTP या नजदीकी CSC केंद्र से e-KYC पूरा हो।',
        approvedBy: 'Dr. Anita Verma (Extension Officer)',
        source: 'PM-KISAN Official Guidelines & KVK Helpdesk',
        createdAt: new Date(now - 86400000 * 7).toISOString(),
      },
    ],
  };
}

export function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
  }
}

export function readDb() {
  ensureDb();
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

export function writeDb(data) {
  ensureDb();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}
