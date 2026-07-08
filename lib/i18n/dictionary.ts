export type Lang = "en" | "hi" | "mr" | "gu";

export const LANGUAGES: { code: Lang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "mr", label: "मराठी" },
  { code: "gu", label: "ગુજરાતી" },
];

/** A focused slice of the UI translated across all 4 languages — nav, composer, greeting, disclaimer. */
export const DICTIONARY: Record<Lang, Record<string, string>> = {
  en: {
    nav_chatbot: "Chatbot",
    nav_dashboard: "Dashboard",
    nav_agents: "Agents",
    nav_portfolio: "Portfolio",
    nav_chart: "Advanced Chart",
    nav_deepdive: "Deep Dive",
    nav_discover: "Discover",
    greeting: "Hi, I'm",
    greeting_sub: "Your AI research companion for Indian markets.",
    composer_placeholder: "Ask StockSage anything about Indian stocks… (Type @ to mention a stock)",
    disclaimer: "Sage can make mistakes. Not investment advice.",
  },
  hi: {
    nav_chatbot: "चैटबॉट",
    nav_dashboard: "डैशबोर्ड",
    nav_agents: "एजेंट्स",
    nav_portfolio: "पोर्टफोलियो",
    nav_chart: "एडवांस्ड चार्ट",
    nav_deepdive: "डीप डाइव",
    nav_discover: "डिस्कवर",
    greeting: "नमस्ते, मैं हूँ",
    greeting_sub: "भारतीय बाज़ारों के लिए आपका AI रिसर्च साथी।",
    composer_placeholder: "भारतीय शेयरों के बारे में कुछ भी पूछें… (स्टॉक टैग करने के लिए @ टाइप करें)",
    disclaimer: "सेज गलतियाँ कर सकता है। यह निवेश सलाह नहीं है।",
  },
  mr: {
    nav_chatbot: "चॅटबॉट",
    nav_dashboard: "डॅशबोर्ड",
    nav_agents: "एजंट्स",
    nav_portfolio: "पोर्टफोलिओ",
    nav_chart: "प्रगत चार्ट",
    nav_deepdive: "डीप डाइव्ह",
    nav_discover: "डिस्कव्हर",
    greeting: "नमस्कार, मी आहे",
    greeting_sub: "भारतीय बाजारांसाठी तुमचा AI संशोधन सहकारी.",
    composer_placeholder: "भारतीय शेअर्सबद्दल काहीही विचारा… (स्टॉक टॅग करण्यासाठी @ टाइप करा)",
    disclaimer: "सेज चुका करू शकतो. ही गुंतवणूक सल्ला नाही.",
  },
  gu: {
    nav_chatbot: "ચેટબોટ",
    nav_dashboard: "ડેશબોર્ડ",
    nav_agents: "એજન્ટ્સ",
    nav_portfolio: "પોર્ટફોલિયો",
    nav_chart: "એડવાન્સ્ડ ચાર્ટ",
    nav_deepdive: "ડીપ ડાઇવ",
    nav_discover: "ડિસ્કવર",
    greeting: "નમસ્તે, હું છું",
    greeting_sub: "ભારતીય બજારો માટે તમારો AI રિસર્ચ સાથી.",
    composer_placeholder: "ભારતીય શેરો વિશે કંઈપણ પૂછો… (સ્ટોક ટેગ કરવા @ ટાઈપ કરો)",
    disclaimer: "સેજ ભૂલો કરી શકે છે. આ રોકાણ સલાહ નથી.",
  },
};
