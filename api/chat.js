
export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const {
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    SUPABASE_SERVICE_ROLE_KEY,
    OPENAI_API_KEY,
    OPENAI_MODEL
  } = process.env;

  if (
    !SUPABASE_URL ||
    !SUPABASE_PUBLISHABLE_KEY ||
    !SUPABASE_SERVICE_ROLE_KEY ||
    !OPENAI_API_KEY
  ) {
    return res.status(500).json({
      error: "Server configuration is incomplete."
    });
  }

  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : "";

  if (!token) {
    return res.status(401).json({ error: "Please login first." });
  }

  const message =
    typeof req.body?.message === "string"
      ? req.body.message.trim()
      : "";

  const history = Array.isArray(req.body?.history)
    ? req.body.history
    : [];

  if (!message || message.length > 10000) {
    return res.status(400).json({ error: "Invalid message." });
  }

  try {
    // Verify the logged-in user.
    const userResponse = await fetch(
      `${SUPABASE_URL}/auth/v1/user`,
      {
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!userResponse.ok) {
      return res.status(401).json({ error: "Invalid session." });
    }

    const user = await userResponse.json();

    // Prepare safe conversation history.
    const safeHistory = history
      .filter(
        item =>
          item &&
          ["user", "assistant"].includes(item.role) &&
          typeof item.content === "string"
      )
      .slice(-12)
      .map(item => ({
        role: item.role,
        content: item.content.slice(0, 10000)
      }));

    // Ask OpenAI first.
    const aiResponse = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: OPENAI_MODEL || "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are pie.ai, a helpful AI assistant. Answer clearly and accurately."
            },
            ...safeHistory,
            { role: "user", content: message }
          ]
        })
      }
    );

    if (!aiResponse.ok) {
      return res.status(502).json({
        error: "AI service is temporarily unavailable."
      });
    }

    const aiData = await aiResponse.json();
    const reply = aiData.choices?.[0]?.message?.content;

    if (typeof reply !== "string" || !reply.trim()) {
      return res.status(502).json({
        error: "The AI returned an empty response."
      });
    }

    // Deduct one token after a successful AI response.
    const tokenResponse = await fetch(
      `${SUPABASE_URL}/rest/v1/rpc/consume_one_token`,
      {
        method: "POST",
        headers: {
          apikey: SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          p_user_id: user.id
        })
      }
    );

    if (!tokenResponse.ok) {
      const errorData = await tokenResponse.json().catch(() => ({}));

      if (
        errorData.message === "INSUFFICIENT_TOKENS" ||
        errorData.details === "INSUFFICIENT_TOKENS"
      ) {
        return res.status(402).json({
          error: "You have run out of tokens."
        });
      }

      console.error("Token deduction failed.");
      return res.status(500).json({
        error: "Could not process token balance."
      });
    }

    const remainingTokens = await tokenResponse.json();

    return res.status(200).json({
      reply,
      remainingTokens
    });
  } catch (error) {
    console.error("Chat API error:", error.message);

    return res.status(500).json({
      error: "Something went wrong. Please try again."
    });
  }
}
