import { SummaryBufferMemory } from "langchain/memory"; // Hybrid summary + buffer memory
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { LLMChain } from "langchain/chains";
import model from "../services/GeminiService.js";

// Store memory per session
const summaryBufferMemories = {};

export const askQuestionSummaryBufferMemory = async (req, res) => {
  try {
    const { question, sessionId } = req.body;

    if (!question || !sessionId) {
      return res.status(400).json({ error: "Missing question or sessionId" });
    }

    if (!summaryBufferMemories[sessionId]) {
      summaryBufferMemories[sessionId] = new SummaryBufferMemory({
        memoryKey: "summary_buffer_history", 
        llm: model,                         
        returnMessages: true,                
        maxBufferSize: 5,                   
      });
    }

    const memory = summaryBufferMemories[sessionId];

    // 2️⃣ Create LLM chain
    const chain = new LLMChain({
      llm: model,
      prompt: ChatPromptTemplate.fromMessages([
        ["system", "You are a helpful assistant."],
        ["placeholder", "{summary_buffer_history}"], // inject memory
        ["human", "{input}"],
      ]),
      memory,
    });

    // 3️⃣ Inspect memory BEFORE LLM call
    const memoryContent = await memory.loadMemoryVariables({});
    console.log("Memory BEFORE LLM:", JSON.stringify(memoryContent, null, 2));

    // 4️⃣ Format the prompt (optional, for debugging / token count)
    const finalPrompt = await chain.prompt.format({
      input: question,
      ...memoryContent,
    });
    // console.log("Final Prompt (snippet):", finalPrompt.slice(0, 1000));

    // 5️⃣ Call the LLM
    const response = await chain.call({ input: question });

    // 6️⃣ Inspect memory AFTER LLM call
    const memoryAfter = await memory.loadMemoryVariables({});
    // console.log("Memory AFTER LLM:", JSON.stringify(memoryAfter, null, 2));

    // 7️⃣ Send response
    res.json({ answer: response.text });
  } catch (error) {
    console.error("Error in SummaryBufferMemory:", error);
    res.status(500).json({ error: error.message });
  }
};
