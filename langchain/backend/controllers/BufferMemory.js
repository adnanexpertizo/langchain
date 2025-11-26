import { BufferMemory } from "langchain/memory";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { LLMChain } from "langchain/chains";
import model from "../services/GeminiService.js";

const bufferMemories = {};

export const askQuestionBufferMemory = async (req, res) => {
  const { question, sessionId } = req.body;

  if (!bufferMemories[sessionId]) {
    bufferMemories[sessionId] = new BufferMemory({
      memoryKey: "buffer_history",
      returnMessages: true,
    });
  }

  const memory = bufferMemories[sessionId];
  const chain = new LLMChain({
    llm: model,
    prompt: ChatPromptTemplate.fromMessages([
      ["system", "You are a helpful assistant."],
      ["placeholder", "{buffer_history}"],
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

  const response = await chain.call({ input: question });

// console.log(response)
//   console.log(
//     "BufferMemory:",
//     JSON.stringify(await memory.loadMemoryVariables({}), null, 2)
//   );

  res.json({ answer: response.text });
};
