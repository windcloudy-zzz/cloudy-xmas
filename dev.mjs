import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import "./build.mjs";
// Support common development host/port flags. Always keep D1 local in development.
const args = process.argv.slice(2);
function selected(names) {
  const i = args.findIndex(value => names.includes(value.split("=")[0]));
  if (i === -1) return null;
  return args[i].split("=")[1] ?? args[i + 1];
}
const host = selected(["--ip", "--host", "--hostname"]) || "127.0.0.1";
const port = selected(["--port", "-p"]) || process.env.PORT || "8787";
const cli = fileURLToPath(new URL("./node_modules/wrangler/bin/wrangler.js", import.meta.url));
const result = spawnSync(process.execPath, [cli, "dev", "--local", "--inspector-port", "0", "--ip", host, "--port", port], {stdio:"inherit"});
process.exitCode = result.status ?? 1;
