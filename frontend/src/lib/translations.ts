import type { LanguageCode } from '../stores/languageStore';

export interface StarterCard {
    iconName: 'Shield' | 'AlertCircle' | 'HelpCircle' | 'Scale' | 'FileText' | 'Search';
    label: string;
    text: string;
}

export interface Translations {
    langSelectTitle: string;
    langSelectSubtitle: string;
    langSelectBtn: string;
    welcomeSubtitle: string;
    welcomeDisclaimer: string;
    starters: StarterCard[];
    placeholder: string;
    streamingMsg: string;
    inputHint: string;
    recencyAny: string;
    recency3y: string;
    recency1y: string;
    newQuestion: string;
    noConversations: string;
    sidebarFooter: string;
    groupToday: string;
    groupYesterday: string;
    groupLast7: string;
    groupEarlier: string;
    dropPdf: string;
    changeLang: string;
}

const T: Record<LanguageCode, Translations> = {
    en: {
        langSelectTitle: 'Choose your preferred language',
        langSelectSubtitle: 'Pixie will guide you through insurance in your language',
        langSelectBtn: 'Continue',
        welcomeSubtitle: 'Your AI-powered insurance education guide for India — every answer grounded in official IRDAI documents and verified policy wordings.',
        welcomeDisclaimer: 'For educational purposes only. Always consult a licensed IRDAI-registered insurance advisor before making any insurance decision.',
        starters: [
            { iconName: 'Shield',       label: 'What is covered?',      text: 'What does a standard health insurance policy cover in India?' },
            { iconName: 'Scale',        label: 'Government Schemes',     text: 'What is Ayushman Bharat PM-JAY and who is eligible for it?' },
            { iconName: 'FileText',     label: 'How to file a claim?',   text: 'How do I file a cashless claim at a network hospital?' },
            { iconName: 'AlertCircle',  label: 'Pre-existing Diseases',  text: 'When do pre-existing diseases get covered under health insurance in India?' },
            { iconName: 'HelpCircle',   label: 'IRDAI Rules',            text: 'What is the free-look period as per IRDAI regulations?' },
            { iconName: 'Search',       label: 'Claim Rejected?',        text: 'What should I do if my insurance company rejects my claim?' },
        ],
        placeholder: 'Ask about insurance coverage, claims, IRDAI regulations, premiums…',
        streamingMsg: 'Pixie is researching your question…',
        inputHint: 'Enter to send · Shift+Enter for newline',
        recencyAny: 'Any time',
        recency3y: 'Last 3 years',
        recency1y: 'Last year',
        newQuestion: 'New question',
        noConversations: 'No conversations yet. Ask your first insurance question.',
        sidebarFooter: 'Evidence-first insurance education',
        groupToday: 'Today', groupYesterday: 'Yesterday', groupLast7: 'Last 7 days', groupEarlier: 'Earlier',
        dropPdf: 'Drop insurance policy PDF to add to knowledge base',
        changeLang: 'Change language',
    },

    hi: {
        langSelectTitle: 'अपनी पसंदीदा भाषा चुनें',
        langSelectSubtitle: 'Pixie आपकी भाषा में बीमा की जानकारी देगा',
        langSelectBtn: 'जारी रखें',
        welcomeSubtitle: 'भारत के लिए आपका AI बीमा शिक्षा गाइड — IRDAI के आधिकारिक दस्तावेज़ों पर आधारित हर जानकारी।',
        welcomeDisclaimer: 'केवल शैक्षिक उद्देश्यों के लिए। कोई भी बीमा निर्णय लेने से पहले IRDAI-पंजीकृत बीमा सलाहकार से परामर्श करें।',
        starters: [
            { iconName: 'Shield',       label: 'क्या कवर होता है?',      text: 'एक सामान्य स्वास्थ्य बीमा पॉलिसी में क्या-क्या कवर होता है?' },
            { iconName: 'Scale',        label: 'सरकारी योजना',           text: 'आयुष्मान भारत PM-JAY योजना क्या है और इसके लिए कौन पात्र है?' },
            { iconName: 'FileText',     label: 'क्लेम कैसे करें?',       text: 'नेटवर्क अस्पताल में कैशलेस क्लेम कैसे फाइल करें?' },
            { iconName: 'AlertCircle',  label: 'पहले की बीमारियाँ',      text: 'स्वास्थ्य बीमा में पहले से मौजूद बीमारियाँ कब से कवर होती हैं?' },
            { iconName: 'HelpCircle',   label: 'IRDAI नियम',             text: 'IRDAI नियमों के अनुसार फ्री-लुक अवधि क्या है?' },
            { iconName: 'Search',       label: 'क्लेम अस्वीकार?',        text: 'अगर बीमा कंपनी मेरा क्लेम अस्वीकार कर दे तो मुझे क्या करना चाहिए?' },
        ],
        placeholder: 'बीमा कवरेज, दावे, IRDAI नियम, प्रीमियम के बारे में पूछें…',
        streamingMsg: 'Pixie आपके सवाल का जवाब ढूंढ रहा है…',
        inputHint: 'भेजने के लिए Enter · नई लाइन के लिए Shift+Enter',
        recencyAny: 'कभी भी', recency3y: 'पिछले 3 साल', recency1y: 'पिछला 1 साल',
        newQuestion: 'नया सवाल',
        noConversations: 'अभी कोई बातचीत नहीं। अपना पहला बीमा सवाल पूछें।',
        sidebarFooter: 'सरल भाषा में बीमा की पूरी जानकारी',
        groupToday: 'आज', groupYesterday: 'कल', groupLast7: 'पिछले 7 दिन', groupEarlier: 'पहले',
        dropPdf: 'बीमा पॉलिसी PDF यहाँ छोड़ें',
        changeLang: 'भाषा बदलें',
    },

    bn: {
        langSelectTitle: 'আপনার পছন্দের ভাষা বেছে নিন',
        langSelectSubtitle: 'Pixie আপনার ভাষায় বীমার তথ্য দেবে',
        langSelectBtn: 'চালিয়ে যান',
        welcomeSubtitle: 'ভারতের জন্য আপনার AI বীমা শিক্ষা গাইড — IRDAI-র সরকারি নথির উপর ভিত্তি করে প্রতিটি উত্তর।',
        welcomeDisclaimer: 'শুধুমাত্র শিক্ষামূলক উদ্দেশ্যে। কোনো বীমা সিদ্ধান্ত নেওয়ার আগে IRDAI-নিবন্ধিত বীমা পরামর্শদাতার সাথে কথা বলুন।',
        starters: [
            { iconName: 'Shield',       label: 'কী কভার হয়?',          text: 'একটি সাধারণ স্বাস্থ্য বীমা পলিসিতে কী কী কভার হয়?' },
            { iconName: 'Scale',        label: 'সরকারি প্রকল্প',        text: 'আয়ুষ্মান ভারত PM-JAY যোজনা কী এবং কে যোগ্য?' },
            { iconName: 'FileText',     label: 'ক্লেম কীভাবে করবেন?',  text: 'নেটওয়ার্ক হাসপাতালে ক্যাশলেস ক্লেম কীভাবে দাখিল করবেন?' },
            { iconName: 'AlertCircle',  label: 'পুরনো রোগ',             text: 'স্বাস্থ্য বীমায় আগে থেকে থাকা রোগ কখন থেকে কভার হয়?' },
            { iconName: 'HelpCircle',   label: 'IRDAI নিয়ম',           text: 'IRDAI বিধিমালা অনুযায়ী ফ্রি-লুক সময়কাল কী?' },
            { iconName: 'Search',       label: 'ক্লেম প্রত্যাখ্যাত?',  text: 'বীমা কোম্পানি ক্লেম প্রত্যাখ্যান করলে কী করব?' },
        ],
        placeholder: 'বীমা কভারেজ, দাবি, IRDAI নিয়ম, প্রিমিয়াম সম্পর্কে জিজ্ঞাসা করুন…',
        streamingMsg: 'Pixie আপনার প্রশ্নের উত্তর খুঁজছে…',
        inputHint: 'পাঠাতে Enter · নতুন লাইনে Shift+Enter',
        recencyAny: 'যেকোনো সময়', recency3y: 'শেষ ৩ বছর', recency1y: 'শেষ ১ বছর',
        newQuestion: 'নতুন প্রশ্ন',
        noConversations: 'এখনো কোনো কথোপকথন নেই। আপনার প্রথম বীমা প্রশ্ন করুন।',
        sidebarFooter: 'সহজ ভাষায় সম্পূর্ণ বীমা তথ্য',
        groupToday: 'আজ', groupYesterday: 'গতকাল', groupLast7: 'গত ৭ দিন', groupEarlier: 'আগে',
        dropPdf: 'বীমা পলিসি PDF এখানে ছাড়ুন',
        changeLang: 'ভাষা পরিবর্তন',
    },

    te: {
        langSelectTitle: 'మీ ఇష్టమైన భాషను ఎంచుకోండి',
        langSelectSubtitle: 'Pixie మీ భాషలో బీమా సమాచారం అందిస్తుంది',
        langSelectBtn: 'కొనసాగించు',
        welcomeSubtitle: 'భారతదేశానికి మీ AI బీమా విద్యా గైడ్ — IRDAI అధికారిక పత్రాల ఆధారంగా ప్రతి సమాధానం.',
        welcomeDisclaimer: 'కేవలం విద్యా ప్రయోజనాల కోసం. ఏదైనా బీమా నిర్ణయం తీసుకోవడానికి ముందు IRDAI నమోదైన బీమా సలహాదారుని సంప్రదించండి.',
        starters: [
            { iconName: 'Shield',       label: 'ఏమి కవర్ అవుతుంది?',    text: 'ఒక సాధారణ ఆరోగ్య బీమా పాలసీలో ఏమేమి కవర్ అవుతాయి?' },
            { iconName: 'Scale',        label: 'ప్రభుత్వ పథకం',          text: 'ఆయుష్మాన్ భారత్ PM-JAY పథకం అంటే ఏమిటి, ఎవరికి అర్హత ఉంది?' },
            { iconName: 'FileText',     label: 'క్లెయిమ్ ఎలా చేయాలి?',  text: 'నెట్‌వర్క్ ఆసుపత్రిలో క్యాష్‌లెస్ క్లెయిమ్ ఎలా దాఖలు చేయాలి?' },
            { iconName: 'AlertCircle',  label: 'పాత జబ్బులు',            text: 'ఆరోగ్య బీమాలో ముందే ఉన్న జబ్బులు ఎప్పటి నుండి కవర్ అవుతాయి?' },
            { iconName: 'HelpCircle',   label: 'IRDAI నిబంధనలు',        text: 'IRDAI నిబంధనల ప్రకారం ఫ్రీ-లుక్ వ్యవధి అంటే ఏమిటి?' },
            { iconName: 'Search',       label: 'క్లెయిమ్ తిరస్కరణ?',    text: 'బీమా కంపెనీ నా క్లెయిమ్ తిరస్కరిస్తే నేను ఏమి చేయాలి?' },
        ],
        placeholder: 'బీమా కవరేజ్, క్లెయిమ్‌లు, IRDAI నిబంధనలు, ప్రీమియంల గురించి అడగండి…',
        streamingMsg: 'Pixie మీ ప్రశ్నకు సమాధానం వెతుకుతోంది…',
        inputHint: 'పంపడానికి Enter · కొత్త పంక్తికి Shift+Enter',
        recencyAny: 'ఎప్పుడైనా', recency3y: 'చివరి 3 సంవత్సరాలు', recency1y: 'చివరి 1 సంవత్సరం',
        newQuestion: 'కొత్త ప్రశ్న',
        noConversations: 'ఇంకా సంభాషణలు లేవు. మీ మొదటి బీమా ప్రశ్న అడగండి.',
        sidebarFooter: 'సరళమైన భాషలో పూర్తి బీమా సమాచారం',
        groupToday: 'ఈరోజు', groupYesterday: 'నిన్న', groupLast7: 'చివరి 7 రోజులు', groupEarlier: 'ముందు',
        dropPdf: 'బీమా పాలసీ PDF ఇక్కడ వేయండి',
        changeLang: 'భాష మార్చు',
    },

    mr: {
        langSelectTitle: 'तुमची आवडती भाषा निवडा',
        langSelectSubtitle: 'Pixie तुमच्या भाषेत विमा माहिती देईल',
        langSelectBtn: 'पुढे जा',
        welcomeSubtitle: 'भारतासाठी तुमचे AI विमा शिक्षण मार्गदर्शक — IRDAI अधिकृत दस्तऐवजांवर आधारित.',
        welcomeDisclaimer: 'केवल शैक्षणिक हेतूंसाठी. कोणताही विमा निर्णय घेण्यापूर्वी IRDAI-नोंदणीकृत विमा सल्लागाराचा सल्ला घ्या.',
        starters: [
            { iconName: 'Shield',       label: 'काय कव्हर होते?',        text: 'एका सामान्य आरोग्य विमा पॉलिसीत काय-काय कव्हर होते?' },
            { iconName: 'Scale',        label: 'सरकारी योजना',           text: 'आयुष्मान भारत PM-JAY योजना काय आहे आणि कोण पात्र आहे?' },
            { iconName: 'FileText',     label: 'क्लेम कसा करावा?',       text: 'नेटवर्क रुग्णालयात कॅशलेस क्लेम कसा दाखल करावा?' },
            { iconName: 'AlertCircle',  label: 'जुने आजार',              text: 'आरोग्य विम्यात पूर्वीचे आजार कधीपासून कव्हर होतात?' },
            { iconName: 'HelpCircle',   label: 'IRDAI नियम',             text: 'IRDAI नियमांनुसार फ्री-लुक कालावधी काय आहे?' },
            { iconName: 'Search',       label: 'क्लेम नाकारला?',         text: 'विमा कंपनीने माझा क्लेम नाकारला तर मी काय करावे?' },
        ],
        placeholder: 'विमा संरक्षण, दावे, IRDAI नियम, प्रीमियमबद्दल विचारा…',
        streamingMsg: 'Pixie तुमच्या प्रश्नाचे उत्तर शोधत आहे…',
        inputHint: 'पाठवण्यासाठी Enter · नवीन ओळीसाठी Shift+Enter',
        recencyAny: 'कधीही', recency3y: 'मागील 3 वर्षे', recency1y: 'मागील 1 वर्ष',
        newQuestion: 'नवीन प्रश्न',
        noConversations: 'अजून कोणतीही संभाषणे नाहीत. तुमचा पहिला विमा प्रश्न विचारा.',
        sidebarFooter: 'सोप्या भाषेत संपूर्ण विमा माहिती',
        groupToday: 'आज', groupYesterday: 'काल', groupLast7: 'मागील 7 दिवस', groupEarlier: 'आधी',
        dropPdf: 'विमा पॉलिसी PDF येथे टाका',
        changeLang: 'भाषा बदला',
    },

    ta: {
        langSelectTitle: 'உங்கள் விருப்பமான மொழியை தேர்ந்தெடுக்கவும்',
        langSelectSubtitle: 'Pixie உங்கள் மொழியில் காப்பீட்டு தகவல் வழங்கும்',
        langSelectBtn: 'தொடரவும்',
        welcomeSubtitle: 'இந்தியாவிற்கான உங்கள் AI காப்பீட்டு கல்வி வழிகாட்டி — IRDAI அதிகாரப்பூர்வ ஆவணங்களின் அடிப்படையில்.',
        welcomeDisclaimer: 'கல்வி நோக்கங்களுக்கு மட்டுமே. எந்த காப்பீட்டு முடிவும் எடுக்கும் முன் IRDAI பதிவுபெற்ற காப்பீட்டு ஆலோசகரை அணுகவும்.',
        starters: [
            { iconName: 'Shield',       label: 'என்ன கவர் ஆகும்?',      text: 'ஒரு சாதாரண உடல்நல காப்பீட்டு பாலிசியில் என்ன என்ன கவர் ஆகும்?' },
            { iconName: 'Scale',        label: 'அரசு திட்டம்',           text: 'ஆயுஷ்மான் பாரத் PM-JAY திட்டம் என்ன, யாருக்கு தகுதி உண்டு?' },
            { iconName: 'FileText',     label: 'க்ளெயிம் செயல்முறை',    text: 'நெட்வொர்க் மருத்துவமனையில் கேஷ்லெஸ் க்ளெயிம் எப்படி தாக்கல் செய்வது?' },
            { iconName: 'AlertCircle',  label: 'பழைய நோய்கள்',          text: 'உடல்நல காப்பீட்டில் முன்பே இருந்த நோய்கள் எப்போதிலிருந்து கவர் ஆகும்?' },
            { iconName: 'HelpCircle',   label: 'IRDAI விதிகள்',         text: 'IRDAI விதிமுறைகளின்படி இலவச பரிசோதனை காலம் என்ன?' },
            { iconName: 'Search',       label: 'க்ளெயிம் நிராகரிப்பு?', text: 'காப்பீட்டு நிறுவனம் என் க்ளெயிமை நிராகரித்தால் என்ன செய்வது?' },
        ],
        placeholder: 'காப்பீட்டு கவரேஜ், கோரல்கள், IRDAI விதிகள், பிரீமியம் பற்றி கேளுங்கள்…',
        streamingMsg: 'Pixie உங்கள் கேள்விக்கு பதில் தேடுகிறது…',
        inputHint: 'அனுப்ப Enter · புதிய வரிக்கு Shift+Enter',
        recencyAny: 'எப்போதும்', recency3y: 'கடந்த 3 ஆண்டுகள்', recency1y: 'கடந்த 1 ஆண்டு',
        newQuestion: 'புதிய கேள்வி',
        noConversations: 'இன்னும் உரையாடல்கள் இல்லை. உங்கள் முதல் காப்பீட்டு கேள்வி கேளுங்கள்.',
        sidebarFooter: 'எளிய மொழியில் முழுமையான காப்பீட்டு தகவல்',
        groupToday: 'இன்று', groupYesterday: 'நேற்று', groupLast7: 'கடந்த 7 நாட்கள்', groupEarlier: 'முன்பு',
        dropPdf: 'காப்பீட்டு பாலிசி PDF இங்கே போடுங்கள்',
        changeLang: 'மொழி மாற்று',
    },

    gu: {
        langSelectTitle: 'તમારી પ્રિય ભાષા પસંદ કરો',
        langSelectSubtitle: 'Pixie તમારી ભાષામાં વીમાની માહિતી આપશે',
        langSelectBtn: 'આગળ વધો',
        welcomeSubtitle: 'ભારત માટે તમારો AI વીમા શિક્ષણ માર્ગદર્શક — IRDAI સત્તાવાર દસ્તાવેજો પર આધારિત.',
        welcomeDisclaimer: 'માત્ર શૈક્ષણિક હેતુ માટે. કોઈ પણ વીમા નિર્ણય લેતા પહેલા IRDAI-નોંધાયેલ વીમા સલાહકારની સલાહ લો.',
        starters: [
            { iconName: 'Shield',       label: 'શું કવર થાય?',           text: 'એક સામાન્ય સ્વાસ્થ્ય વીમા પૉલિસીમાં શું-શું કવર થાય છે?' },
            { iconName: 'Scale',        label: 'સરકારી યોજના',           text: 'આયુષ્માન ભારત PM-JAY યોજના શું છે અને કોણ પાત્ર છે?' },
            { iconName: 'FileText',     label: 'ક્લેઇમ કેવી રીતે?',      text: 'નેટવર્ક હૉસ્પિટલમાં કૅશ્‌લેસ ક્લેઇમ કેવી રીતે ફાઇલ કરવો?' },
            { iconName: 'AlertCircle',  label: 'જૂની બીમારી',            text: 'સ્વાસ્થ્ય વીમામાં પૂર્વ-અસ્તિત્વ ધરાવતી બીમારીઓ ક્યારથી કવર થાય?' },
            { iconName: 'HelpCircle',   label: 'IRDAI નિયમ',             text: 'IRDAI નિયમો અનુસાર ફ્રી-લૂક સમયગાળો શું છે?' },
            { iconName: 'Search',       label: 'ક્લેઇમ નકારાયો?',        text: 'વીમા કંપની મારો ક્લેઇમ નકારે તો શું કરવું?' },
        ],
        placeholder: 'વીમા કવરેજ, દાવા, IRDAI નિયમો, પ્રીમિયમ વિશે પૂછો…',
        streamingMsg: 'Pixie તમારા સવાલનો જવાબ શોધી રહ્યો છે…',
        inputHint: 'મોકલવા Enter · નવી લાઇન Shift+Enter',
        recencyAny: 'ગમે ત્યારે', recency3y: 'છેલ્લા 3 વર્ષ', recency1y: 'છેલ્લું 1 વર્ષ',
        newQuestion: 'નવો સવાલ',
        noConversations: 'હજુ કોઈ વાર્તાલાપ નથી. તમારો પ્રથમ વીમા સવાલ પૂછો.',
        sidebarFooter: 'સરળ ભાષામાં સંપૂર્ણ વીમા માહિતી',
        groupToday: 'આજે', groupYesterday: 'ગઈ કાલ', groupLast7: 'છેલ્લા 7 દિવસ', groupEarlier: 'પહેલા',
        dropPdf: 'વીમા પૉલિસી PDF અહીં નાખો',
        changeLang: 'ભાષા બદલો',
    },

    kn: {
        langSelectTitle: 'ನಿಮ್ಮ ಆದ್ಯತೆಯ ಭಾಷೆ ಆಯ್ಕೆ ಮಾಡಿ',
        langSelectSubtitle: 'Pixie ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ವಿಮಾ ಮಾಹಿತಿ ನೀಡುತ್ತದೆ',
        langSelectBtn: 'ಮುಂದುವರಿಸಿ',
        welcomeSubtitle: 'ಭಾರತಕ್ಕಾಗಿ ನಿಮ್ಮ AI ವಿಮಾ ಶಿಕ್ಷಣ ಮಾರ್ಗದರ್ಶಿ — IRDAI ಅಧಿಕೃತ ದಾಖಲೆಗಳ ಆಧಾರದ ಮೇಲೆ.',
        welcomeDisclaimer: 'ಕೇವಲ ಶೈಕ್ಷಣಿಕ ಉದ್ದೇಶಗಳಿಗಾಗಿ. ಯಾವುದೇ ವಿಮಾ ನಿರ್ಧಾರ ತೆಗೆದುಕೊಳ್ಳುವ ಮೊದಲು IRDAI ನೋಂದಾಯಿತ ವಿಮಾ ಸಲಹೆಗಾರರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
        starters: [
            { iconName: 'Shield',       label: 'ಏನು ಕವರ್ ಆಗುತ್ತದೆ?',   text: 'ಒಂದು ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ವಿಮಾ ಪಾಲಿಸಿಯಲ್ಲಿ ಏನೇನು ಕವರ್ ಆಗುತ್ತದೆ?' },
            { iconName: 'Scale',        label: 'ಸರ್ಕಾರಿ ಯೋಜನೆ',          text: 'ಆಯುಷ್ಮಾನ್ ಭಾರತ್ PM-JAY ಯೋಜನೆ ಏನು ಮತ್ತು ಯಾರಿಗೆ ಅರ್ಹತೆ ಇದೆ?' },
            { iconName: 'FileText',     label: 'ಕ್ಲೇಮ್ ಹೇಗೆ ಮಾಡುವುದು?', text: 'ನೆಟ್‌ವರ್ಕ್ ಆಸ್ಪತ್ರೆಯಲ್ಲಿ ಕ್ಯಾಶ್‌ಲೆಸ್ ಕ್ಲೇಮ್ ಹೇಗೆ ಸಲ್ಲಿಸುವುದು?' },
            { iconName: 'AlertCircle',  label: 'ಹಳೆಯ ಕಾಯಿಲೆ',            text: 'ಆರೋಗ್ಯ ವಿಮೆಯಲ್ಲಿ ಮೊದಲಿನ ಕಾಯಿಲೆಗಳು ಯಾವಾಗಿನಿಂದ ಕವರ್ ಆಗುತ್ತವೆ?' },
            { iconName: 'HelpCircle',   label: 'IRDAI ನಿಯಮ',            text: 'IRDAI ನಿಯಮಗಳ ಪ್ರಕಾರ ಉಚಿತ ಪರೀಕ್ಷಾ ಅವಧಿ ಏನು?' },
            { iconName: 'Search',       label: 'ಕ್ಲೇಮ್ ತಿರಸ್ಕೃತ?',       text: 'ವಿಮಾ ಕಂಪನಿ ನನ್ನ ಕ್ಲೇಮ್ ತಿರಸ್ಕರಿಸಿದರೆ ಏನು ಮಾಡಬೇಕು?' },
        ],
        placeholder: 'ವಿಮಾ ಕವರೇಜ್, ಕ್ಲೇಮ್‌ಗಳು, IRDAI ನಿಯಮಗಳು, ಪ್ರೀಮಿಯಂ ಬಗ್ಗೆ ಕೇಳಿ…',
        streamingMsg: 'Pixie ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ ಉತ್ತರ ಹುಡುಕುತ್ತಿದೆ…',
        inputHint: 'ಕಳುಹಿಸಲು Enter · ಹೊಸ ಸಾಲಿಗೆ Shift+Enter',
        recencyAny: 'ಯಾವಾಗ ಬೇಕಾದರೂ', recency3y: 'ಕೊನೆಯ 3 ವರ್ಷಗಳು', recency1y: 'ಕೊನೆಯ 1 ವರ್ಷ',
        newQuestion: 'ಹೊಸ ಪ್ರಶ್ನೆ',
        noConversations: 'ಇನ್ನೂ ಯಾವುದೇ ಸಂಭಾಷಣೆಗಳಿಲ್ಲ. ನಿಮ್ಮ ಮೊದಲ ವಿಮಾ ಪ್ರಶ್ನೆ ಕೇಳಿ.',
        sidebarFooter: 'ಸರಳ ಭಾಷೆಯಲ್ಲಿ ಸಂಪೂರ್ಣ ವಿಮಾ ಮಾಹಿತಿ',
        groupToday: 'ಇಂದು', groupYesterday: 'ನಿನ್ನೆ', groupLast7: 'ಕೊನೆಯ 7 ದಿನಗಳು', groupEarlier: 'ಮೊದಲು',
        dropPdf: 'ವಿಮಾ ಪಾಲಿಸಿ PDF ಇಲ್ಲಿ ಹಾಕಿ',
        changeLang: 'ಭಾಷೆ ಬದಲಿಸಿ',
    },

    ml: {
        langSelectTitle: 'നിങ്ങളുടെ ഇഷ്ടഭാഷ തിരഞ്ഞെടുക്കൂ',
        langSelectSubtitle: 'Pixie നിങ്ങളുടെ ഭാഷയിൽ ഇൻഷുറൻസ് വിവരങ്ങൾ നൽകും',
        langSelectBtn: 'തുടരുക',
        welcomeSubtitle: 'ഇന്ത്യക്കായുള്ള നിങ്ങളുടെ AI ഇൻഷുറൻസ് വിദ്യാഭ്യാസ ഗൈഡ് — IRDAI ഔദ്യോഗിക രേഖകളുടെ അടിസ്ഥാനത്തിൽ.',
        welcomeDisclaimer: 'വിദ്യാഭ്യാസ ആവശ്യങ്ങൾക്ക് മാത്രം. ഏതെങ്കിലും ഇൻഷുറൻസ് തീരുമാനം എടുക്കുന്നതിനു മുൻപ് IRDAI രജിസ്ട്രേഡ് ഇൻഷുറൻസ് ഉപദേഷ്ടാവിനെ സമീപിക്കുക.',
        starters: [
            { iconName: 'Shield',       label: 'എന്ത് കവർ ചെയ്യും?',    text: 'ഒരു സാധാരണ ആരോഗ്യ ഇൻഷുറൻസ് പോളിസിയിൽ എന്തൊക്കെ കവർ ചെയ്യും?' },
            { iconName: 'Scale',        label: 'സർക്കാർ പദ്ധതി',         text: 'ആയുഷ്മാൻ ഭാരത് PM-JAY പദ്ധതി എന്താണ്, ആർക്ക് യോഗ്യതയുണ്ട്?' },
            { iconName: 'FileText',     label: 'ക്ലെയിം ചെയ്യാൻ?',       text: 'നെറ്റ്‌വർക്ക് ആശുപത്രിയിൽ ക്യാഷ്‌ലെസ് ക്ലെയിം എങ്ങനെ ഫയൽ ചെയ്യാം?' },
            { iconName: 'AlertCircle',  label: 'പഴയ അസുഖങ്ങൾ',          text: 'ആരോഗ്യ ഇൻഷുറൻസിൽ മുൻ‌കൂർ അസുഖങ്ങൾ എപ്പോൾ മുതൽ കവർ ചെയ്യും?' },
            { iconName: 'HelpCircle',   label: 'IRDAI നിയമം',            text: 'IRDAI ചട്ടങ്ങൾ അനുസരിച്ച് ഫ്രീ-ലൂക്ക് കാലയളവ് എന്താണ്?' },
            { iconName: 'Search',       label: 'ക്ലെയിം നിരസിച്ചോ?',    text: 'ഇൻഷുറൻസ് കമ്പനി എന്റെ ക്ലെയിം നിരസിച്ചാൽ ഞാൻ എന്ത് ചെയ്യണം?' },
        ],
        placeholder: 'ഇൻഷുറൻസ് കവറേജ്, ക്ലെയിം, IRDAI നിയമങ്ങൾ, പ്രീമിയം എന്നിവ പറ്റി ചോദിക്കൂ…',
        streamingMsg: 'Pixie നിങ്ങളുടെ ചോദ്യത്തിനുള്ള ഉത്തരം തിരയുന്നു…',
        inputHint: 'അയക്കാൻ Enter · പുതിയ വരിക്ക് Shift+Enter',
        recencyAny: 'ഏത് സമയത്തും', recency3y: 'കഴിഞ്ഞ 3 വർഷം', recency1y: 'കഴിഞ്ഞ 1 വർഷം',
        newQuestion: 'പുതിയ ചോദ്യം',
        noConversations: 'ഇനിയും സംഭാഷണങ്ങൾ ഇല്ല. നിങ്ങളുടെ ആദ്യ ഇൻഷുറൻസ് ചോദ്യം ചോദിക്കൂ.',
        sidebarFooter: 'ലളിതമായ ഭാഷയിൽ പൂർണ്ണ ഇൻഷുറൻസ് വിവരങ്ങൾ',
        groupToday: 'ഇന്ന്', groupYesterday: 'ഇന്നലെ', groupLast7: 'കഴിഞ്ഞ 7 ദിവസം', groupEarlier: 'മുൻപ്',
        dropPdf: 'ഇൻഷുറൻസ് പോളിസി PDF ഇവിടെ ഇടൂ',
        changeLang: 'ഭാഷ മാറ്റുക',
    },

    or: {
        langSelectTitle: 'ଆପଣଙ୍କ ପ୍ରିୟ ଭାଷା ଚୟନ କରନ୍ତୁ',
        langSelectSubtitle: 'Pixie ଆପଣଙ୍କ ଭାଷାରେ ବୀମା ତଥ୍ୟ ଦେବ',
        langSelectBtn: 'ଆଗେ ବଢ଼ନ୍ତୁ',
        welcomeSubtitle: 'ଭାରତ ପାଇଁ ଆପଣଙ୍କ AI ବୀମା ଶିକ୍ଷା ଗାଇଡ — IRDAI ଆଧିକାରିକ ନଥିପତ୍ର ଆଧାରରେ।',
        welcomeDisclaimer: 'କେବଳ ଶିକ୍ଷାମୂଳକ ଉଦ୍ଦେଶ୍ୟ ପାଇଁ। ଯେକୌଣସି ବୀମା ନିର୍ଣ୍ଣୟ ନେବା ପୂର୍ବରୁ IRDAI ପଞ୍ଜୀକୃତ ପରାମର୍ଶଦାତାଙ୍କ ସହ ଯୋଗାଯୋଗ କରନ୍ତୁ।',
        starters: [
            { iconName: 'Shield',       label: 'କ\'ଣ Cover ହୁଏ?',        text: 'ଏକ ସାଧାରଣ ସ୍ୱାସ୍ଥ୍ୟ ବୀମା ପଲିସିରେ କ\'ଣ-କ\'ଣ Cover ହୁଏ?' },
            { iconName: 'Scale',        label: 'ସରକାରୀ ଯୋଜନା',          text: 'ଆୟୁଷ୍ମାନ ଭାରତ PM-JAY ଯୋଜନା କ\'ଣ ଏବଂ କିଏ ଯୋଗ୍ୟ?' },
            { iconName: 'FileText',     label: 'Claim କିପରି କରିବେ?',    text: 'Network ଡାକ୍ତରଖାନାରେ Cashless Claim କିପରି ଦାଖଲ କରିବେ?' },
            { iconName: 'AlertCircle',  label: 'ପୁରୁଣା ରୋଗ',             text: 'ସ୍ୱାସ୍ଥ୍ୟ ବୀମାରେ ପୂର୍ବ ଅସୁସ୍ଥତା କେବେଠାରୁ Cover ହୁଏ?' },
            { iconName: 'HelpCircle',   label: 'IRDAI ନିୟମ',             text: 'IRDAI ନିୟମ ଅନୁଯାୟୀ Free-Look ଅବଧି କ\'ଣ?' },
            { iconName: 'Search',       label: 'Claim ଅସ୍ୱୀକୃତ?',        text: 'ବୀମା କମ୍ପାନୀ ମୋ Claim ଅସ୍ୱୀକାର କଲେ ମୁଁ କ\'ଣ କରିବି?' },
        ],
        placeholder: 'ବୀମା Coverage, ଦାବି, IRDAI ନିୟମ, Premium ବିଷୟରେ ପଚାରନ୍ତୁ…',
        streamingMsg: 'Pixie ଆପଣଙ୍କ ପ୍ରଶ୍ନର ଉତ୍ତର ଖୋଜୁଛି…',
        inputHint: 'ପଠାଇବାକୁ Enter · ନୂଆ ଧାଡ଼ି Shift+Enter',
        recencyAny: 'ଯେକୌଣସି ସମୟ', recency3y: 'ଶେଷ 3 ବର୍ଷ', recency1y: 'ଶେଷ 1 ବର୍ଷ',
        newQuestion: 'ନୂଆ ପ୍ରଶ୍ନ',
        noConversations: 'ଏ ପର୍ଯ୍ୟନ୍ତ କୌଣସି ବାର୍ତ୍ତାଳାପ ନାହିଁ। ଆପଣଙ୍କ ପ୍ରଥମ ବୀମା ପ୍ରଶ୍ନ ପଚାରନ୍ତୁ।',
        sidebarFooter: 'ସରଳ ଭାଷାରେ ସମ୍ପୂର୍ଣ ବୀମା ତଥ୍ୟ',
        groupToday: 'ଆଜି', groupYesterday: 'ଗତକାଲି', groupLast7: 'ଶେଷ 7 ଦିନ', groupEarlier: 'ଆଗରୁ',
        dropPdf: 'ବୀମା ପଲିସି PDF ଏଠାରେ ଛାଡ଼ନ୍ତୁ',
        changeLang: 'ଭାଷା ବଦଳାନ୍ତୁ',
    },

    pa: {
        langSelectTitle: 'ਆਪਣੀ ਪਸੰਦੀਦਾ ਭਾਸ਼ਾ ਚੁਣੋ',
        langSelectSubtitle: 'Pixie ਤੁਹਾਡੀ ਭਾਸ਼ਾ ਵਿੱਚ ਬੀਮਾ ਜਾਣਕਾਰੀ ਦੇਵੇਗਾ',
        langSelectBtn: 'ਅੱਗੇ ਜਾਓ',
        welcomeSubtitle: 'ਭਾਰਤ ਲਈ ਤੁਹਾਡਾ AI ਬੀਮਾ ਸਿੱਖਿਆ ਗਾਈਡ — IRDAI ਅਧਿਕਾਰਤ ਦਸਤਾਵੇਜ਼ਾਂ ਦੇ ਆਧਾਰ \'ਤੇ।',
        welcomeDisclaimer: 'ਸਿਰਫ਼ ਵਿੱਦਿਅਕ ਮਕਸਦਾਂ ਲਈ। ਕੋਈ ਵੀ ਬੀਮਾ ਫ਼ੈਸਲਾ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ IRDAI-ਰਜਿਸਟਰਡ ਬੀਮਾ ਸਲਾਹਕਾਰ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।',
        starters: [
            { iconName: 'Shield',       label: 'ਕੀ ਕਵਰ ਹੁੰਦਾ?',          text: 'ਇੱਕ ਆਮ ਸਿਹਤ ਬੀਮਾ ਪਾਲਿਸੀ ਵਿੱਚ ਕੀ-ਕੀ ਕਵਰ ਹੁੰਦਾ ਹੈ?' },
            { iconName: 'Scale',        label: 'ਸਰਕਾਰੀ ਸਕੀਮ',            text: 'ਆਯੁਸ਼ਮਾਨ ਭਾਰਤ PM-JAY ਸਕੀਮ ਕੀ ਹੈ ਅਤੇ ਕੌਣ ਯੋਗ ਹੈ?' },
            { iconName: 'FileText',     label: 'ਕਲੇਮ ਕਿਵੇਂ ਕਰੀਏ?',       text: 'ਨੈੱਟਵਰਕ ਹਸਪਤਾਲ ਵਿੱਚ ਕੈਸ਼ਲੈੱਸ ਕਲੇਮ ਕਿਵੇਂ ਦਰਜ ਕਰੀਏ?' },
            { iconName: 'AlertCircle',  label: 'ਪੁਰਾਣੀਆਂ ਬਿਮਾਰੀਆਂ',     text: 'ਸਿਹਤ ਬੀਮੇ ਵਿੱਚ ਪਹਿਲਾਂ ਤੋਂ ਮੌਜੂਦ ਬਿਮਾਰੀਆਂ ਕਦੋਂ ਤੋਂ ਕਵਰ ਹੁੰਦੀਆਂ ਹਨ?' },
            { iconName: 'HelpCircle',   label: 'IRDAI ਨਿਯਮ',             text: 'IRDAI ਨਿਯਮਾਂ ਅਨੁਸਾਰ ਫ੍ਰੀ-ਲੁੱਕ ਸਮਾਂ ਕੀ ਹੈ?' },
            { iconName: 'Search',       label: 'ਕਲੇਮ ਰੱਦ?',               text: 'ਜੇ ਬੀਮਾ ਕੰਪਨੀ ਮੇਰਾ ਕਲੇਮ ਰੱਦ ਕਰੇ ਤਾਂ ਮੈਂ ਕੀ ਕਰਾਂ?' },
        ],
        placeholder: 'ਬੀਮਾ ਕਵਰੇਜ, ਦਾਅਵੇ, IRDAI ਨਿਯਮਾਂ, ਪ੍ਰੀਮੀਅਮ ਬਾਰੇ ਪੁੱਛੋ…',
        streamingMsg: 'Pixie ਤੁਹਾਡੇ ਸਵਾਲ ਦਾ ਜਵਾਬ ਲੱਭ ਰਿਹਾ ਹੈ…',
        inputHint: 'ਭੇਜਣ ਲਈ Enter · ਨਵੀਂ ਲਾਈਨ Shift+Enter',
        recencyAny: 'ਕਿਸੇ ਵੀ ਸਮੇਂ', recency3y: 'ਪਿਛਲੇ 3 ਸਾਲ', recency1y: 'ਪਿਛਲਾ 1 ਸਾਲ',
        newQuestion: 'ਨਵਾਂ ਸਵਾਲ',
        noConversations: 'ਹਾਲੇ ਕੋਈ ਗੱਲਬਾਤ ਨਹੀਂ। ਆਪਣਾ ਪਹਿਲਾ ਬੀਮਾ ਸਵਾਲ ਪੁੱਛੋ।',
        sidebarFooter: 'ਸਰਲ ਭਾਸ਼ਾ ਵਿੱਚ ਪੂਰੀ ਬੀਮਾ ਜਾਣਕਾਰੀ',
        groupToday: 'ਅੱਜ', groupYesterday: 'ਕੱਲ੍ਹ', groupLast7: 'ਪਿਛਲੇ 7 ਦਿਨ', groupEarlier: 'ਪਹਿਲਾਂ',
        dropPdf: 'ਬੀਮਾ ਪਾਲਿਸੀ PDF ਇੱਥੇ ਛੱਡੋ',
        changeLang: 'ਭਾਸ਼ਾ ਬਦਲੋ',
    },

    as: {
        langSelectTitle: 'আপোনাৰ পছন্দৰ ভাষা বাছক',
        langSelectSubtitle: 'Pixie আপোনাৰ ভাষাত বীমাৰ তথ্য দিব',
        langSelectBtn: 'আগবাঢ়ক',
        welcomeSubtitle: 'ভাৰতৰ বাবে আপোনাৰ AI বীমা শিক্ষা গাইড — IRDAI চৰকাৰী নথিপত্ৰৰ ভিত্তিত।',
        welcomeDisclaimer: 'কেৱল শৈক্ষিক উদ্দেশ্যৰ বাবে। যিকোনো বীমা সিদ্ধান্ত লোৱাৰ আগতে IRDAI পঞ্জীভুক্ত বীমা পৰামৰ্শদাতাৰ সৈতে যোগাযোগ কৰক।',
        starters: [
            { iconName: 'Shield',       label: 'কি Cover হয়?',           text: 'এটা সাধাৰণ স্বাস্থ্য বীমা পলিচিত কি-কি Cover হয়?' },
            { iconName: 'Scale',        label: 'চৰকাৰী আঁচনি',          text: 'আয়ুষ্মান ভাৰত PM-JAY আঁচনি কি আৰু কোন যোগ্য?' },
            { iconName: 'FileText',     label: 'Claim কেনেকৈ কৰিব?',    text: 'Network হাস্পতালত Cashless Claim কেনেকৈ দাখিল কৰিব?' },
            { iconName: 'AlertCircle',  label: 'পুৰণি ৰোগ',              text: 'স্বাস্থ্য বীমাত আগৰ পৰাই থকা ৰোগ কেতিয়াৰ পৰা Cover হয়?' },
            { iconName: 'HelpCircle',   label: 'IRDAI নিয়ম',            text: 'IRDAI বিধি অনুযায়ী Free-Look সময়কাল কি?' },
            { iconName: 'Search',       label: 'Claim নাকচ?',             text: 'বীমা কোম্পানীয়ে Claim নাকচ কৰিলে মই কি কৰিব লাগে?' },
        ],
        placeholder: 'বীমা Coverage, দাবী, IRDAI নিয়ম, Premium সম্পৰ্কে সোধক…',
        streamingMsg: 'Pixie আপোনাৰ প্ৰশ্নৰ উত্তৰ বিচাৰিছে…',
        inputHint: 'পঠিয়াবলৈ Enter · নতুন শাৰী Shift+Enter',
        recencyAny: 'যিকোনো সময়', recency3y: 'শেষ 3 বছৰ', recency1y: 'শেষ 1 বছৰ',
        newQuestion: 'নতুন প্ৰশ্ন',
        noConversations: 'এতিয়ালৈকে কোনো কথোপকথন নাই। আপোনাৰ প্ৰথম বীমা প্ৰশ্ন সোধক।',
        sidebarFooter: 'সহজ ভাষাত সম্পূৰ্ণ বীমাৰ তথ্য',
        groupToday: 'আজি', groupYesterday: 'কালি', groupLast7: 'শেষ 7 দিন', groupEarlier: 'আগতে',
        dropPdf: 'বীমা পলিচি PDF ইয়াত এৰক',
        changeLang: 'ভাষা সলনি কৰক',
    },

    ur: {
        langSelectTitle: 'اپنی پسندیدہ زبان منتخب کریں',
        langSelectSubtitle: 'Pixie آپ کی زبان میں بیمہ کی معلومات دے گا',
        langSelectBtn: 'آگے بڑھیں',
        welcomeSubtitle: 'بھارت کے لیے آپ کا AI بیمہ تعلیمی گائیڈ — IRDAI سرکاری دستاویزات کی بنیاد پر ہر جواب۔',
        welcomeDisclaimer: 'صرف تعلیمی مقاصد کے لیے۔ کوئی بھی بیمہ فیصلہ کرنے سے پہلے IRDAI رجسٹرڈ بیمہ مشیر سے رجوع کریں۔',
        starters: [
            { iconName: 'Shield',       label: 'کیا کور ہوتا ہے؟',        text: 'ایک عام صحت بیمہ پالیسی میں کیا کیا کور ہوتا ہے؟' },
            { iconName: 'Scale',        label: 'سرکاری اسکیم',            text: 'آیوشمان بھارت PM-JAY اسکیم کیا ہے اور کون اہل ہے؟' },
            { iconName: 'FileText',     label: 'کلیم کیسے کریں؟',         text: 'نیٹ ورک ہسپتال میں کیش لیس کلیم کیسے دائر کریں؟' },
            { iconName: 'AlertCircle',  label: 'پرانی بیماریاں',          text: 'صحت بیمے میں پہلے سے موجود بیماریاں کب سے کور ہوتی ہیں؟' },
            { iconName: 'HelpCircle',   label: 'IRDAI قوانین',            text: 'IRDAI قوانین کے مطابق فری لک مدت کیا ہے؟' },
            { iconName: 'Search',       label: 'کلیم مسترد؟',              text: 'اگر بیمہ کمپنی میرا کلیم مسترد کرے تو مجھے کیا کرنا چاہیے؟' },
        ],
        placeholder: 'بیمہ کوریج، دعووں، IRDAI قوانین، پریمیم کے بارے میں پوچھیں…',
        streamingMsg: 'Pixie آپ کے سوال کا جواب تلاش کر رہا ہے…',
        inputHint: 'بھیجنے کے لیے Enter · نئی لائن Shift+Enter',
        recencyAny: 'کسی بھی وقت', recency3y: 'پچھلے 3 سال', recency1y: 'پچھلا 1 سال',
        newQuestion: 'نیا سوال',
        noConversations: 'ابھی کوئی گفتگو نہیں۔ اپنا پہلا بیمہ سوال پوچھیں۔',
        sidebarFooter: 'آسان زبان میں مکمل بیمہ معلومات',
        groupToday: 'آج', groupYesterday: 'کل', groupLast7: 'پچھلے 7 دن', groupEarlier: 'پہلے',
        dropPdf: 'بیمہ پالیسی PDF یہاں چھوڑیں',
        changeLang: 'زبان تبدیل کریں',
    },
};

export function getTranslations(lang: LanguageCode | null): Translations {
    return T[lang || 'en'] || T.en;
}
