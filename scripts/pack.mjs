// Same portable game for offline play and the host's lazy iframe.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const { name, version, dependencies } = JSON.parse(
  readFileSync("package.json"),
);
const dir = "dist/package";
mkdirSync(dir, { recursive: true });
let notices = readFileSync("dist/portable/.vite/license.md", "utf8");
for (const lib of Object.keys(dependencies).filter((k) =>
  k.startsWith("@fontsource/"),
)) {
  notices +=
    "\n" +
    lib +
    "\n" +
    readFileSync("node_modules/" + lib + "/LICENSE", "utf8");
}
const html =
  readFileSync("dist/portable/index.html", "utf8") +
  "\n<!--\n" +
  notices.replaceAll("--", "—") +
  "\n-->";
writeFileSync("dist/Snap-Zero.html", html);
writeFileSync(
  dir + "/package.json",
  JSON.stringify({
    name,
    version,
    type: "module",
    main: "index.js",
    types: "index.d.ts",
  }),
);
writeFileSync(dir + "/index.js", "export default " + JSON.stringify(html));
writeFileSync(
  dir + "/index.d.ts",
  "declare const html: string; export default html;",
);
writeFileSync(dir + "/NOTICES.md", notices);
