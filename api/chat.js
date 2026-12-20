
/* =========================================
   PIE.AI — SECURE AI CHAT API
   File: api/chat.js
========================================= */

export default async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");

        return res.status(405).json({
            error: "Method not allowed."
        });
    }

    try {
        // 1. Validate request
        const { message, history = [] } = req.body || {};

        if (
            typeof message !== "string" ||
            !message.trim()
        ) {
            return res.status(400).json({
                error: "Please enter a message."
            });
        }

        if (message.length > 12000) {
            return res.status(400).json({
                error: "Message is too long."
            });
        }

        if (!Array.isArray(history) || history.length > 30) {
            return res.status(400).json({
                error: "Invalid chat history."
            });
        }

        // 2. API key stays on the server
        const apiKey = process.env.OPENAI_API_KEY;

        if (!apiKey) {
            console.error("OPENAI_API_KEY is not configured.");

            return res.status(500).json({
                error: "AI service is not configured yet."
            });
        }

        // 3. Validate conversation history
        const safeHistory = history
            .filter(item =>
                item &&
                ["user", "assistant"].includes(item.role) &&
                typeof item.content === "string"
            )
            .slice(-20)
            .map(item => ({
                role: item.role,
                content: item.content.slice(0, 12000)
            }));

        // 4. Build conversation
        const messages = [
            {
                role: "system",
                content: `
You are pie.ai, a helpful AI assistant.

Your responsibilities:
- Give accurate and useful answers.
- Communicate clearly and naturally.
- Support English, Urdu and Roman Urdu.
- Explain complicated topics in simple language.
- Never claim to have performed actions you did not perform.
- Be respectful and professional.
                `.trim()
            },
            ...safeHistory,
            {
                role: "user",
                content: message.trim()
            }
        ];

        // 5. Call OpenAI
        const response = await fetch(
            "https://api.openai.com/v1/chat/completions",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${apiKey}`
                },

                body: JSON.stringify({
                    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
                    messages,
                    temperature: 0.7,
                    max_tokens: 2000
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            console.error("OpenAI API error:", {
                status: response.status,
                code: result.error?.code || "unknown"
            });

            return res.status(502).json({
                error: "AI service could not process your request."
            });
        }

        const reply = result.choices?.[0]?.message?.content;

        if (!reply) {
            return res.status(502).json({
                error: "The AI returned an empty response."
            });
        }

        // 6. Return AI response
        return res.status(200).json({
            reply
        });

    } catch (error) {

        console.error("pie.ai chat error:", error.message);

        return res.status(500).json({
            error: "Something went wrong. Please try again."
        });
    }
}
