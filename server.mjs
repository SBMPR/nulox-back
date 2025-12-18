import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

console.log(
  "🔑 GROQ KEY =",
  process.env.GROQ_API_KEY ? "Loaded ✅" : "NOT Loaded ❌"
);

const app = express();
app.use(cors());
app.use(express.json());

// TEST ROUTE
app.get("/test", (req, res) => {
  res.json({ ok: true, message: "Backend alive" });
});

// AI ROUTE
app.post("/ask-ai", async (req, res) => {
  try {
    const userText = req.body.question;
    if (!userText) {
      return res.status(400).json({ error: "No question provided" });
    }

    const aiRes = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [
            { role: "system", content: "You are Nulox, a helpful AI assistant." },
            { role: "user", content: userText }
          ]
        })
      }
    );

    const data = await aiRes.json();
    console.log("🧠 Groq raw:", data);

    const reply = data?.choices?.[0]?.message?.content;

    if (!reply) {
      return res.status(500).json({ error: "Empty response from Groq" });
    }

    res.json({ reply });

  } catch (err) {
    console.error("❌ Backend error:", err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});

