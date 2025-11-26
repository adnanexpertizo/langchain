import { BufferWindowMemory } from "langchain/memory";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { LLMChain } from "langchain/chains";
import model from "../services/GeminiService.js";

const windowMemories = {};

export const askQuestionWindowMemory = async (req, res) => {
  const { question, sessionId } = req.body;

  if (!windowMemories[sessionId]) {
    windowMemories[sessionId] = new BufferWindowMemory({
      memoryKey: "window_history",
      returnMessages: true,
      k: 2,
    });
  }

  const memory = windowMemories[sessionId];
  const chain = new LLMChain({
    llm: model,
    prompt: ChatPromptTemplate.fromMessages([
      ["system", "You are a helpful assistant."],
      ["placeholder", "{window_history}"],
      ["human", "{input}"],
    ]),
    memory,
  });
const memoryContent = await memory.loadMemoryVariables({});
console.log("Memory BEFORE LLM:", JSON.stringify(memoryContent, null, 2));

// Format the prompt with memory and input
const finalPrompt = await chain.prompt.format({
  input: question,
  ...memoryContent,  // inject all memory keys
});

// console.log("📨 Final prompt sent to LLM:\n", finalPrompt);
  const response = await chain.call({ input: question });

//   const updatedMemory = await memory.loadMemoryVariables({});
//   console.log(
//     "✅ WindowMemory AFTER LLM:",
//     JSON.stringify(updatedMemory, null, 2)
//   );

  res.json({ answer: response.text });
};
