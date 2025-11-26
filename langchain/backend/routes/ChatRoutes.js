import express from "express";
import { askQuestionBufferMemory} from "../controllers/BufferMemory.js";
import { askQuestionWindowMemory } from "../controllers/BufferWidowMemory.js";
import { askQuestionSummaryMemory } from "../controllers/summaryMemory.js";
import { askQuestionCombinedMemory } from "../controllers/CombinedMemory.js";
import { askQuestionEntityMemory } from "../controllers/EntityMemory.js";
// import { askQuestionVectorMemory } from "../controllers/VectorMemory.js";
// import { askQuestionTokenMemory } from "../controllers/TokenBufferMemory.js";

const router = express.Router();

// router.post("/ask", askQuestionBufferMemory);
// router.post("/ask", askQuestionWindowMemory);
router.post("/ask", askQuestionSummaryMemory);
// router.post("/ask", askQuestionEntityMemory);
// router.post("/ask", askQuestionCombinedMemory);

// router.post("/ask", askQuestionVectorMemory);
// router.post("/ask", askQuestionSummaryBufferMemor);
// router.post("/ask", askQuestionTokenMemory);


export default router;
