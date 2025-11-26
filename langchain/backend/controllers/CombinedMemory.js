import {
  BufferMemory,
  ConversationSummaryMemory,
  BufferWindowMemory,
  CombinedMemory,
} from "langchain/memory";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { LLMChain } from "langchain/chains";
import model from "../services/GeminiService.js";

// Store memory per session
const combinedMemories = {};

export const askQuestionCombinedMemory = async (req, res) => {
  try {
    const { question, sessionId } = req.body;

    // 1️⃣ Create memories once per session
    if (!combinedMemories[sessionId]) {
      const buffer = new BufferMemory({
        memoryKey: "buffer_history",
        returnMessages: true,
        inputKey: "input",
        outputKey: "output",
      });

      const summary = new ConversationSummaryMemory({
        llm: model,
        memoryKey: "summary_history",
        returnMessages: false,
        inputKey: "input",
        outputKey: "output",
      });

      const window = new BufferWindowMemory({
        memoryKey: "window_history",
        returnMessages: true,
        k: 4,
        inputKey: "input",
        outputKey: "output",
      });

      combinedMemories[sessionId] = new CombinedMemory({
        memories: [buffer, summary, window],
      });
    }

    const memory = combinedMemories[sessionId];

    // 🔹 Console memory BEFORE sending to LLM
    const memoryBefore = await memory.loadMemoryVariables({});
    console.log("Memory BEFORE LLM:", JSON.stringify(memoryBefore, null, 2));

    // 2️⃣ Create chain with memory placeholders
    const chain = new LLMChain({
      llm: model,
      prompt: ChatPromptTemplate.fromMessages([
        ["system", "You are a helpful assistant."],
        ["placeholder", "{buffer_history}"],
        ["placeholder", "{summary_history}"],
        ["placeholder", "{window_history}"],
        ["human", "{input}"],
      ]),
      memory,
      outputKey: "output",
    });

    const response = await chain.call({ input: question });

    const memoryAfter = await memory.loadMemoryVariables({});
    // console.log("🧠 CombinedMemory AFTER LLM:", JSON.stringify(memoryAfter, null, 2));

    res.json({ answer: response.output });
  } catch (error) {
    console.error("Error in CombinedMemory:", error);
    res.status(500).json({ error: error.message });
  }
};
