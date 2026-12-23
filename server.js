
const express = require("express");
const cloudinary = require("cloudinary").v2;
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("public"));
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "toktube",
    resource_type: "video"
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }
});

app.get("/", (req, res) => {
  res.send(`
    <h1>TokTube is running!</h1>
    <p>Universal video storage connected.</p>
    <a href="/videos">View videos</a>
  `);
});

app.post("/upload", upload.single("video"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No video selected" });
  }
  res.json({ success: true, url: req.file.path });
});

app.get("/videos", async (req, res) => {
  try {
    const result = await cloudinary.search
      .expression("folder:toktube AND resource_type:video")
      .sort_by("created_at", "desc")
      .max_results(30)
      .execute();

    res.json(result.resources.map(v => ({
      url: v.secure_url,
      name: v.public_id
    })));
  } catch (error) {
  console.error("VIDEO ERROR:", error);
  res.status(500).json({ error: "Could not load videos" });
}
});

app.listen(PORT, () => {
  console.log("TokTube running on port " + PORT);
});
