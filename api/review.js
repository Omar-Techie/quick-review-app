export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Use POST" });
  }

  const { keywords } = req.body || {};
  if (!Array.isArray(keywords) || keywords.length === 0) {
    return res.status(400).json({ error: "Pick at least one keyword" });
  }

  const prompt =
    "Write a short, natural Google review for a barbershop, 2 to 3 sentences, " +
    "like a real customer would write it. No hashtags, no emojis overload. " +
    "Mention these things: " + keywords.join(", ");

  const model = "gemini-4-hydrogen";
  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    const data = await response.json();
    const review = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!review) {
      return res.status(500).json({ error: "No review came back", details: data });
    }

    res.status(200).json({ review: review.trim() });
  } catch (err) {
    res.status(500).json({ error: "Something went wrong" });
  }
}