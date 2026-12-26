import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.cwd();
const required = ["index.html", "sw.js", "manifest.webmanifest", "icon.svg", "health.html", "support.html", "privacy.html", "partners.html", "integrations.html", "operations.html", "workhub.html", "enterprise.html", "payment-sandbox.html", "sitemap.xml", "robots.txt"];
const errors = [];
for (const file of required) if (!fs.existsSync(path.join(root, file))) errors.push("Missing required file: " + file);

const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const refs = [...html.matchAll(/\b(?:src|href)\s*=\s*["']([^"'#]+)["']/gi)].map(match => match[1]);
for (const ref of refs) {
  if (/^(?:https?:|mailto:|tel:|data:|javascript:|about:|\/\/)/i.test(ref)) continue;
  const clean = decodeURIComponent(ref.split(/[?#]/)[0]);
  if (!clean || clean.startsWith("#")) continue;
  const target = path.resolve(root, clean.replace(/^\.\//, ""));
  if (!target.startsWith(root + path.sep) && target !== root) continue;
  if (!fs.existsSync(target)) errors.push("Missing local asset referenced by index.html: " + ref);
}

const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
let checked = 0;
for (const [, attrs, code] of scripts) {
  if (!code.trim() || /\bsrc\s*=/.test(attrs) || /\btype\s*=\s*["'](?:module|application\/ld\+json|application\/json)["']/.test(attrs)) continue;
  try { new vm.Script(code, { filename: "index.html:inline-script-" + (++checked) }); }
  catch (error) { errors.push("Inline JavaScript syntax error in script " + checked + ": " + error.stack); }
}
try { new vm.Script(fs.readFileSync(path.join(root, "sw.js"), "utf8"), { filename: "sw.js" }); }
catch (error) { errors.push("Service worker syntax error: " + error.message); }

console.log("WORLDHUB validation: " + (errors.length ? "FAILED" : "PASSED"));
console.log("Checked " + required.length + " required files, " + refs.length + " local/external references, and " + checked + " inline scripts.");
for (const error of errors) console.error("::error::" + error);
if (errors.length) process.exit(1);
