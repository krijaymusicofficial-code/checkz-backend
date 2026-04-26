import express from "express";
 import cors from "cors";
 import multer from "multer";
 import "dotenv/config";

const app = express();

const upload = multer({
 storage: multer.memoryStorage(),
 limits: { fileSize: 8 * 1024 * 1024 },
 });

const allowedOrigin = process.env.ALLOWED_ORIGIN || "*";
 app.use(cors({ origin: allowedOrigin === "*" ? true : allowedOrigin }));
 app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
 res.json({ ok: true, app: "CheckZ backend free version" });
 });

app.post("/api/analyze-style", upload.single("image"), async (req, res) => {
 const vibe = req.body.vibe || "Streetwear";
 const event = req.body.event || "Night Out";

 res.json({
 headline: `${vibe} ${event} Look`,
 suggestion: `Try a ${vibe} inspired outfit for ${event}. Go with clean layers, statement accessories, and shoes that match the occasion.`,
 tags: [vibe, event, "AIStyle", "CheckZ"],
 inspo: ["Pinterest Fit", "Gen Z Street Style", vibe],
 });
 });

app.post("/api/generate-outfit", upload.single("image"), async (req, res) => {
 try {
 const event = req.body.event || "Night Out";
 const vibe = req.body.vibe || "Streetwear";

 const prompt = `
 full body realistic fashion editorial photo,
 stylish ${vibe} outfit for ${event},
 Gen Z fashion,
 modern outfit,
 clean studio background,
 high detail,
 magazine style,
 4k,
 safe non sexual styling
 `;

 const seed = Math.floor(Math.random() * 999999);

 const imageUrl =
 "https://image.pollinations.ai/prompt/" +
 encodeURIComponent(prompt) +
 `?width=768&height=1024&seed=${seed}&nologo=true`;

 const imageRes = await fetch(imageUrl);

 if (!imageRes.ok) {
 throw new Error("Free image service failed");
 }

 const buffer = Buffer.from(await imageRes.arrayBuffer());
 const base64 = buffer.toString("base64");

 res.json({
 image: `data:image/jpeg;base64,${base64}`,
 headline: `${event} Fit Check`,
 description: `A free AI generated ${vibe} outfit idea for ${event}.`,
 });
 } catch (err) {
 console.error("generate-outfit error", err);
 res.status(500).json({ error: "Free image generation failed" });
 }
 });

const port = Number(process.env.PORT || 3001);
 app.listen(port, () =>
 console.log(`CheckZ backend FREE running on http://localhost:${port}`)
 );