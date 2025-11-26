import { BufferMemory } from "langchain/memory";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { LLMChain } from "langchain/chains";
import model from "../services/GeminiService.js";

// Memory per session
const memories = {};

export const askQuestion = async (req, res) => {
  const { question, sessionId } = req.body;

  if (!memories[sessionId]) {
    memories[sessionId] = new BufferMemory({
      memoryKey: "chat_history", // name of the variable inside memory
      returnMessages: true,      // keeps it structured as messages
    });
  }

  const memory = memories[sessionId];

  // Chain = Prompt + Model + Memory
  const chain = new LLMChain({
    llm: model,
    prompt: ChatPromptTemplate.fromMessages([
      ["system", "You are a helpful assistant."],
      ["placeholder", "{chat_history}"], // 👈 important to include past history
      ["human", "{input}"],
    ]),
    memory,
  });

  const response = await chain.call({ input: question });

  // 🔥 Console memory after each call
  const memVars = await memory.loadMemoryVariables({});
  console.log("🧠 Memory history:", JSON.stringify(memVars, null, 2));

  res.json({ answer: response.text });
};

// ---------------- Streaming Question ----------------
export const streamQuestion = async (req, res) => {
  const { question, sessionId } = req.query;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  if (!memories[sessionId]) {
    memories[sessionId] = new BufferMemory();
  }

  const memory = memories[sessionId];

  const chain = new LLMChain({
    llm: model,
    prompt: ChatPromptTemplate.fromMessages([
      ["system", "You are a helpful assistant."],
      ["human", "{input}"],
    ]),
    memory,
  });

  // Run with streaming
  const stream = await chain.llm.stream(question);

  for await (const chunk of stream) {
    if (chunk.content) {
      res.write(`data: ${chunk.content}\n\n`);
      res.flush?.();
    }
  }

  res.write("data: [DONE]\n\n");
  res.end();
};
;
