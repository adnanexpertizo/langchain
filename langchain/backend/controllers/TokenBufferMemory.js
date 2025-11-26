// import { TokenBufferMemory } from "langchain/memory";
// import { ChatPromptTemplate } from "@langchain/core/prompts";
// import { LLMChain } from "langchain/chains";
// import model from "../services/GeminiService.js";

// // store per session
// const tokenMemories = {};

// export const askQuestionTokenMemory = async (req, res) => {
//   const { question, sessionId } = req.body;

//   if (!tokenMemories[sessionId]) {
//     tokenMemories[sessionId] = new TokenBufferMemory({
//       memoryKey: "token_history", // memory variable name
//       returnMessages: true,       // keeps messages structured
//       maxTokenLimit: 500,         // max tokens to keep in memory
//       inputKey: "input",
//       outputKey: "output",
//     });
//   }

//   const memory = tokenMemories[sessionId];

//   // load memory content
//   const memoryContent = await memory.loadMemoryVariables({});
//   console.log("Memory BEFORE LLM:", JSON.stringify(memoryContent, null, 2));

//   // create chain
//   const chain = new LLMChain({
//     llm: model,
//     prompt: ChatPromptTemplate.fromMessages([
//       ["system", "You are a helpful assistant."],
//       ["placeholder", "{token_history}"],
//       ["human", "{input}"],
//     ]),
//     memory,
//   });

//   // format final prompt
//   const finalPrompt = await chain.prompt.format({
//     input: question,
//     ...memoryContent,
//   });

//   // token count (approximate)
//   let tokenCount = 0;
//   if (model?.encoding?.encode) {
//     tokenCount = model.encoding.encode(finalPrompt).length;
//   } else {
//     tokenCount = finalPrompt.split(/\s+/).length;
//   }
//   console.log("tokens in final prompt:", tokenCount);

//   // call LLM
//   const response = await chain.call({ input: question });

//   res.json({ answer: response.output, tokens: tokenCount });
// };
