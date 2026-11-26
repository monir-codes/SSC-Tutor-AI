import https from "https";

function fetchGoogleTts(url: string): Promise<{ statusCode: number; headers: any; stream: any }> {
  return new Promise((resolve, reject) => {
    const request = https.get(
      url,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
          Referer: "https://translate.google.com/",
          Accept: "audio/mpeg, audio/*;q=0.9, */*;q=0.8",
        },
      },
      (ttsRes) => {
        resolve({
          statusCode: ttsRes.statusCode || 500,
          headers: ttsRes.headers,
          stream: ttsRes,
        });
      }
    );
    request.on("error", reject);
    request.setTimeout(10000, () => {
      request.destroy(new Error("TTS upstream timeout"));
    });
  });
}

export default async function handler(req: any, res: any) {
  const rawText = (req.query.text || req.body?.text || "") as string;
  const text = rawText.replace(/\s+/g, " ").trim();

  if (!text) {
    return res.status(400).json({ error: "Text is required" });
  }

  // Google Translate TTS rejects long URLs; keep each chunk <= 180 chars
  const chunk = text.slice(0, 180);
  const encoded = encodeURIComponent(chunk);

  // Use Bengali unless chunk is strictly ASCII/English
  const hasBengali = /[\u0980-\u09FF]/.test(chunk);
  const lang = hasBengali ? "bn" : "en";

  const clients = ["tw-ob", "gtx"];

  for (const client of clients) {
    try {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${lang}&client=${client}&q=${encoded}`;
      const result = await fetchGoogleTts(url);

      if (result.statusCode === 200) {
        res.setHeader("Content-Type", "audio/mpeg");
        res.setHeader("Cache-Control", "public, max-age=86400");
        result.stream.pipe(res);
        return;
      }
      result.stream.resume();
    } catch (err) {
      console.warn(`TTS client ${client} failed:`, err);
    }
  }

  return res.status(502).json({ error: "TTS service unavailable" });
}
