import { ConversationSummaryMemory } from "langchain/memory";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { LLMChain } from "langchain/chains";
import model from "../services/GeminiService.js";

const summaryMemories = {};

export const askQuestionSummaryMemory = async (req, res) => {
  const { question, sessionId } = req.body;

  if (!summaryMemories[sessionId]) {
    summaryMemories[sessionId] = new ConversationSummaryMemory({
      llm: model,
      memoryKey: "summary_history",
     returnMessages: false,
    });
  }

  const memory = summaryMemories[sessionId];

  const chain = new LLMChain({
    llm: model,
    prompt: ChatPromptTemplate.fromMessages([
      ["system", "You are a helpful assistant."],
      ["placeholder", "{summary_history}"],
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
//  console.log(
//     "SummaryMemory:", response)
//   console.log(
//     "SummaryMemory:",
//     JSON.stringify(await memory.loadMemoryVariables({}), null, 2)
//   );

  res.json({ answer: response.text });
};
