const faq = require("../data/faq.json");

const faqTool = {
  name: "faq_lookup",
  description: "Use this to answer common customer questions about refunds, shipping, passwords, cancellations.",
  func: async (query) => {
    const q = query.toLowerCase();
    for (const [keyword, answer] of Object.entries(faq)) {
      if (q.includes(keyword)) return answer;
    }
    return "I don't have a specific answer for that. Let me create a support ticket for you.";
  }
};

module.exports = faqTool;