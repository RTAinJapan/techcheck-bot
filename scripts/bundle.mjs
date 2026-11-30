// bot を 1 つのファイル (release/techcheck-bot/index.js) にまとめ、配る資材を release/techcheck-bot に並べる。
// 使い方は docs/development.md の「Release を作る」。
//   node scripts/bundle.mjs
import { build } from "esbuild";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "release", "techcheck-bot");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

await build({
    entryPoints: [join(root, "src", "index.ts")],
    outfile: join(out, "index.js"),
    bundle: true,
    platform: "node",
    target: "node22",
    format: "cjs",
    // discord.js が、入っていれば使う追加のパッケージ (無くても動く)。
    // playwright-core は、自分の package.json や browsers.json をパッケージの中の場所から読むので、まとめずに node_modules ごと置く
    external: ["zlib-sync", "bufferutil", "utf-8-validate", "playwright-core"],
    legalComments: "none",
    logLevel: "warning",
});

cpSync(join(root, "messages"), join(out, "messages"), { recursive: true });
// playwright-core は依存の無いパッケージなので、そのまま写せば動く
cpSync(join(root, "node_modules", "playwright-core"), join(out, "node_modules", "playwright-core"), { recursive: true });
for (const f of ["config.example.yaml", "ecosystem.config.cjs"]) cpSync(join(root, f), join(out, f));
// index.js を CommonJS として読ませる (上のフォルダに "type": "module" の package.json があっても)。版もここに残る
const relPkg = { name: pkg.name, version: pkg.version, private: true, type: "commonjs", main: "index.js", engines: pkg.engines };
writeFileSync(join(out, "package.json"), `${JSON.stringify(relPkg, null, 2)}\n`);
console.log(`${out} に作りました (版 ${pkg.version})`);
