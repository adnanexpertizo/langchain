import { EntityMemory } from "langchain/memory";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { LLMChain } from "langchain/chains";
import model from "../services/GeminiService.js";

// store entity memory per session
const entityMemories = {};

export const askQuestionEntityMemory = async (req, res) => {
  const { question, sessionId } = req.body;

  if (!entityMemories[sessionId]) {
    entityMemories[sessionId] = new EntityMemory({
      memoryKey: "entity_history",
      llm: model,
      returnMessages: false,
      inputKey: "input",
      outputKey: "output",
    });
  }

  const memory = entityMemories[sessionId];

  // Memory before LLM
  const memoryContent = await memory.loadMemoryVariables({});
  console.log("Memory BEFORE LLM:", JSON.stringify(memoryContent, null, 2));

  const chain = new LLMChain({
    llm: model,
    prompt: ChatPromptTemplate.fromMessages([
      ["system", "You are a helpful assistant."],
      ["placeholder", "{entity_history}"],
      ["human", "{input}"],
    ]),
    memory,
    outputKey: "output", // 🔑 Required
  });

  const finalPrompt = await chain.prompt.format({
    input: question,
    ...memoryContent,
  });

  // Approx. token count
  const tokenCount = model?.encoding?.encode
    ? model.encoding.encode(finalPrompt).length
    : finalPrompt.split(/\s+/).length;

  const response = await chain.call({ input: question });

  res.json({ answer: response.output, tokens: tokenCount });
};
