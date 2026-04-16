import { Hono } from "hono";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import users from "./routes";
const app = new Hono();
const webAppPath = resolve(process.cwd(), "public", "index.html");
app.get("/", async (c) => {
    try {
        const html = await readFile(webAppPath, "utf-8");
        return c.html(html);
    }
    catch {
        return c.text("UI not found. Please ensure public/index.html exists.", 500);
    }
});
// ====== ルートマウント ======
app.route("/users", users);
// ====== ヘルスチェック ======
app.get("/health", (c) => {
    return c.json({ status: "ok" });
});
// ====== 404ハンドラー ======
app.notFound((c) => {
    return c.json({ error: "Not found" }, 404);
});
export default app;
//# sourceMappingURL=index.js.map