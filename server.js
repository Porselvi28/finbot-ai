const express = require('express');
const app = express();

app.use(express.json());
app.use(express.static('public'));

/* =========================
   FinBot Intent Knowledge
   ========================= */

const intents = [
    {
        name: 'loan_reduce',
        keywords: ['loan', 'rejected', 'declined', 'reduce', 'not approved', 'eligibility down'],
        score: 3,
        reply: {
            en: 'Loan eligibility can reduce due to recent instability, frequent changes, or trust signals.',
            ta: 'சமீபத்திய நிலைத்தன்மை குறைவு அல்லது நடத்தை மாற்றங்களால் கடன் தகுதி குறையலாம்.'
        }
    },
    {
        name: 'loan_eligible',
        keywords: ['eligible', 'can i get loan', 'loan available', 'approve'],
        score: 8,
        reply: {
            en: 'Loan eligibility depends on income trends, consistency, and trust over time.',
            ta: 'வருமான நிலைத்தன்மை மற்றும் நம்பிக்கையைப் பொறுத்து கடன் தகுதி தீர்மானிக்கப்படுகிறது.'
        }
    },
    {
        name: 'credit_score',
        keywords: ['credit', 'score', 'cibil', 'points'],
        score: 7,
        reply: {
            en: 'FinBot uses a behaviour-based credit score, not traditional credit history.',
            ta: 'FinBot கடன் மதிப்பெண் பாரம்பரிய வரலாறு இல்லாமல் நடத்தை அடிப்படையில் கணக்கிடுகிறது.'
        }
    },
    {
        name: 'income_edit',
        keywords: ['income edit', 'change income', 'update salary'],
        score: 4,
        reply: {
            en: 'Frequent income edits can temporarily reduce confidence until stable behaviour is observed.',
            ta: 'வருமானத்தை அடிக்கடி மாற்றுவது தற்காலிகமாக நம்பகத்தன்மையை குறைக்கலாம்.'
        }
    },
    {
        name: 'income_irregular',
        keywords: ['irregular', 'not fixed', 'fluctuating income', 'unstable income'],
        score: 6,
        reply: {
            en: 'Irregular income is normal. FinBot evaluates long-term patterns instead of single values.',
            ta: 'மாறுபடும் வருமானம் சாதாரணம். FinBot நீண்டகால போக்குகளை மதிப்பிடுகிறது.'
        }
    },
    {
        name: 'trust_score',
        keywords: ['trust', 'confidence', 'reliable'],
        score: 6,
        reply: {
            en: 'Trust score reflects data reliability and improves with consistent behaviour.',
            ta: 'நம்பிக்கை மதிப்பெண் தொடர்ச்சியான நடத்தை மூலம் மேம்படும்.'
        }
    },

    /* ===== SCENARIO MODE ===== */

    {
        name: 'scenario_income_drop',
        keywords: ['income drop', 'income decreases', 'salary reduce', 'what if income drops'],
        score: 3,
        reply: {
            en: 'If income drops suddenly, confidence may reduce temporarily. Recovery patterns matter more than one-time drops.',
            ta: 'வருமானம் திடீரென குறைந்தால் நம்பகத்தன்மை தற்காலிகமாக குறையலாம். மீட்பு போக்குகள் முக்கியம்.'
        }
    },
    {
        name: 'scenario_income_increase',
        keywords: ['income increase', 'salary increase', 'income goes up', 'what if income increases'],
        score: 8,
        reply: {
            en: 'An income increase improves stability signals. Consistent growth strengthens loan eligibility.',
            ta: 'வருமானம் உயர்ந்தால் நிலைத்தன்மை மேம்படும். தொடர்ந்து உயர்வு இருந்தால் கடன் தகுதி அதிகரிக்கும்.'
        }
    }
];

/* =========================
   Intent Detection
   ========================= */
function detectIntent(text) {
    return intents.find(intent =>
        intent.keywords.some(k => text.includes(k))
    );
}

/* =========================
   FinBot AI Reasoning
   ========================= */
function finbotAI(userInput, lang = 'en') {
    const text = userInput.toLowerCase();

    // Greetings
    if (['hi', 'hello', 'hey'].includes(text)) {
        return {
            reply: lang === 'ta'
                ? 'வணக்கம்! நான் FinBot. வருமானம், கடன், மதிப்பெண் பற்றி கேளுங்கள்.'
                : 'Hi! I’m FinBot. Ask me about income, credit score, or loans.',
            score: 7
        };
    }

    // FinBot domain check
    const domainKeywords = [
        'income', 'salary', 'credit', 'score', 'loan',
        'eligibility', 'trust', 'repayment'
    ];

    const isFinbot = domainKeywords.some(k => text.includes(k));
    if (!isFinbot) {
        return {
            reply: lang === 'ta'
                ? 'FinBot தொடர்பான கேள்விகளுக்கு மட்டுமே பதிலளிக்க முடியும்.'
                : 'I can answer only FinBot-related questions.',
            score: 5
        };
    }

    // Intent match
    const intent = detectIntent(text);
    if (intent) {
        return {
            reply: intent.reply[lang] || intent.reply.en,
            score: intent.score
        };
    }

    // Smart default (AI-like)
    return {
        reply: lang === 'ta'
            ? 'FinBot உங்கள் நடத்தை மற்றும் வருமான போக்குகளைப் பார்த்து முடிவெடுக்கிறது.'
            : 'FinBot evaluates behaviour patterns over time to make decisions.',
        score: 6
    };
}

/* =========================
   API
   ========================= */
app.post('/chat', (req, res) => {
    const { message, lang } = req.body;
    const result = finbotAI(message || '', lang || 'en');
    res.json(result);
});

/* =========================
   Server (DEPLOY READY)
   ========================= */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`FinBot running on port ${PORT}`);
});
