import express from "express";
import axios from "axios";
import * as cheerio from "cheerio";

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/api/fetch", async (req, res) => {
  try {
    const url = req.query.url;

    if (!url) {
      return res.status(400).json({ error: "Missing ?url= parameter" });
    }

    const response = await axios.get(url);
    const $ = cheerio.load(response.data);

    const title = $("title").text();
    const headings = [];
    const pdfs = [];

    $("h1, h2, h3").each((_, el) => headings.push($(el).text().trim()));
    $("a[href$='.pdf']").each((_, el) => pdfs.push($(el).attr("href")));

    res.json({
      source: url,
      title,
      headings,
      pdfs
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch or parse content." });
  }
});

app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`);
});
