export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });

  try {
    const {
      studentName,
      examId,
      studentClass,
      score,
      totalQuestions,
      percentage,
      grade,
      timestamp
    } = req.body || {};

    if (!studentName || !studentClass || typeof score !== "number") {
      return res.status(400).json({ success: false, error: "Invalid payload" });
    }

    const record = {
      studentName: studentName.trim(),
      examId: examId ? String(examId).trim() : "N/A",
      studentClass: studentClass.trim(),
      score,
      totalQuestions,
      percentage,
      grade: grade || "",
      timestamp: timestamp || new Date().toISOString()
    };

    // Forward submission directly to your Google Sheet
    if (process.env.GOOGLE_SHEETS_WEBHOOK_URL) {
      const sheetRes = await fetch(process.env.GOOGLE_SHEETS_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record)
      });

      if (!sheetRes.ok) {
        throw new Error("Google Sheets Webhook failed");
      }
    }

    return res.status(200).json({
      success: true,
      message: "Saved to Victory Schools Central Sheet",
      data: record
    });
  } catch (error) {
    console.error("[VICTORY_CBT_ERROR]", error);
    return res.status(500).json({ success: false, error: error.message });
  }
}
