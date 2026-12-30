import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "dist");
const publicFiles = [
  "index.html",
  "manifest.webmanifest",
  "app-icon.svg",
  "icon-192.png",
  "icon-512.png",
  "apple-touch-icon.png",
  "shell-update-0.4.57.js","hannun-pwa.js",
  "hannun-pwa.css",
  "sw.js",
  "privacy.html",
  "sources.html",
  "adfit-config.js",
  "adfit.js",
  "explore-0.4.47.js",
  "link-actions-0.4.46.js",
  "region-fallback-0.4.56.js",
  "location-help-0.4.55.js",
  "required-filter-0.4.64.js",
  "app.js",
  "account-client.mjs",
  "account-ui.js",
  "account-ui.css",
  "building-ledger.html",
  "building-ledger.css",
  "building-ledger.js",
  "browser-api.js",
  "history-model.js",
  "parcel-map.js",
  "property-documents.js",
  "report-export.js",
  "report-model.js",
  "share-model.js",
  "transaction-api.js",
  "transaction-model.js",
  "transaction-collected.js",
  "transaction-explorer.js",
  "transaction-explorer.css",
  "styles.css",
  "CNAME",
  "app-ads.txt",
  "robots.txt",
  "sitemap.xml",
  "google3963d25075aa9810.html"
];

fs.rmSync(output, {recursive: true, force: true});
fs.mkdirSync(output, {recursive: true});

for (const relativePath of publicFiles) {
  const source = path.join(root, relativePath);
  if (fs.existsSync(source)) fs.copyFileSync(source, path.join(output, relativePath));
}

const runtimeConfig = {
  molitApiKey: String(process.env.MOLIT_API_KEY || "").trim()
};
fs.writeFileSync(
  path.join(output, "runtime-config.js"),
  `globalThis.__TOJI_RUNTIME_CONFIG__ = Object.freeze(${JSON.stringify(runtimeConfig)});\n`,
  {encoding: "utf8", mode: 0o644}
);

console.log(`GitHub Pages artifact created: ${publicFiles.length + 1} files`);

// Version UI assets independently of scheduled data snapshots.
{
  const io = await import('node:fs/promises');
  const {createHash} = await import('node:crypto');
  const digest = createHash('sha256');
  const dist = new URL('../dist/',import.meta.url);
  const visit = async base => {
    const entries = await io.readdir(new URL(base,dist),{withFileTypes:true});
    for (const e of entries.sort((a,b)=>a.name.localeCompare(b.name))) {
      const name = base + e.name;
      if (e.isDirectory() && ['js','css','lib','shared'].includes(e.name)) await visit(name+'/');
      if (e.isFile() && /\.(?:html|css|m?js)$/.test(name) && !name.endsWith('runtime-config.js'))
        digest.update(name+'\0').update(await io.readFile(new URL(name,dist)));
    }
  };
  await visit('');
  const worker = new URL('sw.js',dist);
  const body = await io.readFile(worker,'utf8');
  await io.writeFile(worker,body.replace('auto057', 'auto057-'+digest.digest('hex').slice(0,16)));
}
