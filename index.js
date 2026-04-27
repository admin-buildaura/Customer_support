require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");
const { AgentExecutor, createToolCallingAgent } = require("@langchain/classic/agents");
const { ChatPromptTemplate, MessagesPlaceholder } = require("@langchain/core/prompts");
const { BufferMemory } = require("@langchain/classic/memory");
const { DynamicTool } = require("@langchain/core/tools");
const faqTool = require("./tools/faqTool");
const ticketTool = require("./tools/ticketTool");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// 1. Setup LLM
const llm = new ChatGoogleGenerativeAI({
  model: "gemini-2.0-flash",
  temperature: 0.3,
  apiKey: process.env.GEMINI_API_KEY,
});

// 2. Wrap tools
const tools = [
  new DynamicTool({ name: faqTool.name, description: faqTool.description, func: faqTool.func }),
  new DynamicTool({ name: ticketTool.name, description: ticketTool.description, func: ticketTool.func }),
];

// 3. Prompt
const prompt = ChatPromptTemplate.fromMessages([
  ["system", `You are a helpful customer support agent for an e-commerce store.
  - Always be polite and empathetic
  - Use the faq_lookup tool first to answer questions
  - If you cannot resolve the issue, use create_ticket tool
  - Keep responses concise and clear`],
  new MessagesPlaceholder("chat_history"),
  ["human", "{input}"],
  new MessagesPlaceholder("agent_scratchpad"),
]);

// 4. Memory
const memory = new BufferMemory({
  memoryKey: "chat_history",
  returnMessages: true,
});

// 5. Build agent
const agent = createToolCallingAgent({ llm, tools, prompt });
const executor = new AgentExecutor({ agent, tools, memory, verbose: true });

// 6. Chat API endpoint
app.post("/chat", async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  try {
    const result = await executor.invoke({ input: message });
    res.json({ reply: result.output });
  } catch (error) {
    console.error("Agent error:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({ error: "Agent failed to respond. Try again." });
  }
});

// 7. Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🤖 Customer Support Agent running at http://localhost:${PORT}`);
});