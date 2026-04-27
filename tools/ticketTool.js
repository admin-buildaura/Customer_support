let tickets = [];
let ticketCounter = 1000;

const ticketTool = {
  name: "create_ticket",
  description: "Use this to create a support ticket when you cannot resolve the customer's issue.",
  func: async (issue) => {
    ticketCounter++;

    const newTicket = {
      id: ticketCounter,
      issue: issue,
      status: "open",
      createdAt: new Date().toISOString(),
    };

    tickets.push(newTicket);
    console.log(`📋 Ticket created:`, newTicket); // visible in terminal

    return `✅ Support ticket #${newTicket.id} created for: "${issue}". Our team will respond within 24 hours.`;
  }
};

module.exports = ticketTool;