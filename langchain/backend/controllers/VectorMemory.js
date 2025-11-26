// import dotenv from "dotenv";
// dotenv.config();

// import { ChatPromptTemplate } from "@langchain/core/prompts";
// import { LLMChain } from "langchain/chains";

// // Fixed imports compatible with your older setup
// import { VectorStoreRetrieverMemory } from "@langchain/community/memory/vector_store";
// import { MemoryVectorStore } from "@langchain/community/vectorstores/memory";

// import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
// import model from "../services/GeminiService.js";

// // Store vector memory per session
// const vectorMemories = {};

// const createVectorMemoryForSession = async (sessionId) => {
//   console.log(`[VectorMemory] creating new vector memory for sessionId=${sessionId}`);

//   const embeddings = new GoogleGenerativeAIEmbeddings({
//     apiKey: process.env.GEMINI_API_KEY,
//   });

//   const vectorStore = new MemoryVectorStore(embeddings);
//   const retriever = vectorStore.asRetriever();

//   const memory = new VectorStoreRetrieverMemory({
//     vectorStore: retriever,
//     memoryKey: "vector_history",
//     returnDocs: false,
//     inputKey: "input", // important!
//   });

//   return { memory, vectorStore };
// };

// export const askQuestionVectorMemory = async (req, res) => {
//   try {
//     const { question, sessionId } = req.body;

//     if (!question || !sessionId) {
//       return res.status(400).json({ error: "Missing question or sessionId in body" });
//     }

//     // Initialize memory per session
//     if (!vectorMemories[sessionId]) {
//       const created = await createVectorMemoryForSession(sessionId);
//       vectorMemories[sessionId] = {
//         memory: created.memory,
//         vectorStore: created.vectorStore,
//       };
//       console.log(`[VectorMemory] Initialized session memory for sessionId=${sessionId}`);
//     }

//     const { memory } = vectorMemories[sessionId];

//     // Load memory BEFORE LLM call
//     const memoryBefore = await memory.loadMemoryVariables({ input: question });
//     console.log(`[VectorMemory][${sessionId}] Memory BEFORE LLM:`, JSON.stringify(memoryBefore, null, 2));

//     // Create chain
//     const chain = new LLMChain({
//       llm: model,
//       prompt: ChatPromptTemplate.fromMessages([
//         ["system", "You are a helpful assistant."],
//         ["placeholder", "{vector_history}"],
//         ["human", "{input}"],
//       ]),
//       memory,
//       inputKey: "input",
//       outputKey: "output",
//     });

//     // Call the chain
//     const response = await chain.call({ input: question });

//     // Log memory AFTER LLM
//     const memoryAfter = await memory.loadMemoryVariables({ input: question });
//     console.log(`[VectorMemory][${sessionId}] Memory AFTER LLM:`, JSON.stringify(memoryAfter, null, 2));

//     res.json({ answer: response.output });
//   } catch (error) {
//     console.error("[VectorMemory] Error in askQuestionVectorMemory:", error);
//     res.status(500).json({ error: "Internal server error", detail: error?.message ?? error });
//   }
// };
