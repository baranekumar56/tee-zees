// Run with the Vite dev server on port 5173 after changing built-in styles.
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
try {
  const page = await browser.newPage();
  await page.route("**/preview.html", (route) =>
    route.fulfill({ contentType: "text/html", body: "<html></html>" }),
  );
  await page.goto("http://127.0.0.1:5173/preview.html");
  page.on("console", (msg) => {
    if (msg.type() === "error") console.error(msg.text());
  });
  const files = await page.evaluate(async (only) => {
    const { PRODUCTS, getColor } = await import("/src/lib/catalog.ts");
    const { paintGarment } = await import("/src/lib/garment.ts");
    const { emptySlots } = await import("/src/lib/types.ts");
    const files = {};
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1060;
    const ctx = canvas.getContext("2d");
    for (const id of PRODUCTS.filter((p) => !p.id.startsWith("style-")).map((p) => p.id)) {
      if (only && only !== id) continue;
      const { fit, design, defaultColorId } = PRODUCTS.find((p) => p.id === id);
      const { hex: color, dark } = getColor(defaultColorId, design);
      for (const view of ["front", "back"]) {
        const input = { ctx, fit, design, color, dark, view, slots: emptySlots(), images: {} };
        async function save(name, options = {}) {
          ctx.clearRect(0, 0, 900, 1060);
          await paintGarment({ ...input, ...options });
          files[name] = canvas.toDataURL("image/webp", 0.91).split(",")[1];
        }
        await save(id + "-" + view);
        if (view === "front" && id === "everyday-crew")
          await save("guide", { guides: true, activeZone: "chest" });
        if (view === "front" && id === "heavy-street") {
          const art = document.createElement("canvas");
          art.width = 600;
          art.height = 600;
          const a = art.getContext("2d");
          a.translate(300, 300);
          a.fillStyle = "#deff65";
          for (let i = 0; i < 18; i++) {
            a.rotate(Math.PI / 9);
            a.fillRect(-19, -270, 38, 540);
          }
          a.fillStyle = "#181818";
          a.beginPath();
          a.arc(0, 0, 125, 0, Math.PI * 2);
          a.fill();
          a.fillStyle = "#deff65";
          a.font = "italic 900 130px Arial";
          a.textAlign = "center";
          a.fillText("TZ", 0, 45);
          await save("feature", { images: { chest: art } });
        }
      }
    }
    return files;
  }, process.argv[2]);
  await mkdir("public/previews", { recursive: true });
  for (const [name, data] of Object.entries(files))
    await writeFile("public/previews/" + name + ".webp", Buffer.from(data, "base64"));
} finally {
  await browser.close();
}
