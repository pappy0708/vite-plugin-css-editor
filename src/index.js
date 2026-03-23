/**
 * vite-plugin-css-editor
 * Vite plugin for live SCSS editing with a browser panel.
 * Ctrl+Shift+E to open, edit values, save back to SCSS files.
 */
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import { resolveProperty, resolveAllProperties, parseCalcToRem, writeProperty, addProperty, deleteProperty, addModifier, setStylesDir } from "./scss-writer.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => (body += chunk));
    req.on("end", () => {
      try { resolve(JSON.parse(body)); }
      catch { reject(new Error("Invalid JSON")); }
    });
  });
}

function sendJson(res, data, status = 200) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(data));
}

/**
 * @param {Object} options
 * @param {string} options.stylesDir - SCSS source directory (absolute path or relative to project root)
 */
export default function cssEditorPlugin(options = {}) {
  return {
    name: "vite-plugin-css-editor",
    apply: "serve",

    configResolved(config) {
      const projectRoot = config.root ? resolve(config.root, "..") : process.cwd();
      const stylesDir = options.stylesDir
        ? resolve(projectRoot, options.stylesDir)
        : resolve(projectRoot, "src/assets/styles");
      setStylesDir(stylesDir);
    },

    configureServer(server) {
      // CORS preflight
      server.middlewares.use("/__css-editor", (req, res, next) => {
        if (req.method === "OPTIONS") {
          res.writeHead(204, {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
          });
          return res.end();
        }
        next();
      });

      // Serve panel JS
      server.middlewares.use("/__css-editor/panel.js", (req, res) => {
        const panelPath = resolve(__dirname, "panel.js");
        const content = fs.readFileSync(panelPath, "utf8");
        res.writeHead(200, {
          "Content-Type": "application/javascript",
          "Access-Control-Allow-Origin": "*",
        });
        res.end(content);
      });

      // POST /__css-editor/rules
      server.middlewares.use("/__css-editor/rules", async (req, res) => {
        if (req.method !== "POST") return sendJson(res, { error: "POST only" }, 405);
        try {
          const { selectors } = await parseJsonBody(req);
          const allRules = [];
          for (const sel of selectors) {
            const props = resolveAllProperties(sel);
            for (const p of props) {
              const parsed = parseCalcToRem(p.value);
              allRules.push({
                selector: p.selector, prop: p.prop, value: p.value,
                file: p.file, line: p.line, mediaQuery: p.mediaQuery,
                isCalc: parsed.isCalc, calcNumber: parsed.number ?? null,
              });
            }
          }
          sendJson(res, { rules: allRules });
        } catch (e) { sendJson(res, { error: e.message }, 500); }
      });

      // POST /__css-editor/resolve
      server.middlewares.use("/__css-editor/resolve", async (req, res) => {
        if (req.method !== "POST") return sendJson(res, { error: "POST only" }, 405);
        try {
          const { selector, property, mediaQuery } = await parseJsonBody(req);
          const result = resolveProperty(selector, property, mediaQuery || null);
          if (!result) return sendJson(res, { found: false });
          const parsed = parseCalcToRem(result.value);
          sendJson(res, { found: true, file: result.file, line: result.line, value: result.value, isCalc: parsed.isCalc, calcNumber: parsed.number ?? null });
        } catch (e) { sendJson(res, { error: e.message }, 500); }
      });

      // POST /__css-editor/save
      server.middlewares.use("/__css-editor/save", async (req, res) => {
        if (req.method !== "POST") return sendJson(res, { error: "POST only" }, 405);
        try {
          const { selector, property, mediaQuery, value, isCalcMode } = await parseJsonBody(req);
          const resolved = resolveProperty(selector, property, mediaQuery || null);
          if (!resolved) return sendJson(res, { success: false, error: "SCSS内に該当箇所が見つかりません" });
          const result = writeProperty(resolved.file, resolved.line, property, value, isCalcMode);
          sendJson(res, { success: result.success, file: resolved.file, line: resolved.line, oldLine: result.oldLine, newLine: result.newLine });
        } catch (e) { sendJson(res, { error: e.message }, 500); }
      });

      // POST /__css-editor/delete
      server.middlewares.use("/__css-editor/delete", async (req, res) => {
        if (req.method !== "POST") return sendJson(res, { error: "POST only" }, 405);
        try {
          const { selector, property, mediaQuery } = await parseJsonBody(req);
          const result = deleteProperty(selector, property, mediaQuery || null);
          sendJson(res, result);
        } catch (e) { sendJson(res, { error: e.message }, 500); }
      });

      // POST /__css-editor/add
      server.middlewares.use("/__css-editor/add", async (req, res) => {
        if (req.method !== "POST") return sendJson(res, { error: "POST only" }, 405);
        try {
          const { selector, property, value, mediaQuery } = await parseJsonBody(req);
          const result = addProperty(selector, property, value, mediaQuery || null);
          sendJson(res, result);
        } catch (e) { sendJson(res, { error: e.message }, 500); }
      });

      // POST /__css-editor/modifier
      server.middlewares.use("/__css-editor/modifier", async (req, res) => {
        if (req.method !== "POST") return sendJson(res, { error: "POST only" }, 405);
        try {
          const { baseSelector, modifier, properties } = await parseJsonBody(req);
          const result = addModifier(baseSelector, modifier, properties || []);
          sendJson(res, result);
        } catch (e) { sendJson(res, { error: e.message }, 500); }
      });
    },

    transformIndexHtml(html) {
      // Inject panel script for Vite-served HTML (non-WordPress)
      return html.replace("</body>", `<script type="module" src="/__css-editor/panel.js"></script></body>`);
    },
  };
}
