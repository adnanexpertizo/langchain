import { useState } from "react";

export default function ChatApp() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const askNormal = async () => {
    if (!question.trim()) return;
    
    setAnswer("Loading...");
    try {
      const res = await fetch("http://localhost:5000/api/chat/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, sessionId: "user-123" }),
      });
      const data = await res.json();
      console.log("Response data:", data);
      setAnswer(data.answer || "No answer received");
    } catch (err) {
      setAnswer("Error: Could not connect. Please try again.");
    }
  };

  return (
    <div className="container">
      <h1 className="title">Gemini Q&A with Memory</h1>

      <div className="inputRow">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && askNormal()}
          placeholder="Ask something..."
          className="questionInput"
        />

        <button onClick={askNormal} className="btn">
          Ask
        </button>
      </div>

      {answer && (
        <div className="answerBox">
          <b>Answer:</b>
          <p>{answer}</p>
        </div>
      )}
    </div>
  );
}