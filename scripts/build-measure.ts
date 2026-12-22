// Leaves in public/measure what measuring by photo needs: its worker and the
// big files that the worker downloads the first time it is used. Their names
// change with their version, so browsers can keep them for good.
import { copyFile, mkdir, readFile, rm } from "node:fs/promises";
import { build } from "esbuild";

const folder = "public/measure";

async function versionOf(name: string) {
  const file = await readFile(`node_modules/${name}/package.json`, "utf8");
  return JSON.parse(file).version as string;
}

const opencv = `opencv-${await versionOf("@techstark/opencv-js")}.js`;
const runtime = `onnxruntime-${await versionOf("onnxruntime-web")}.wasm`;
const model = "u2netp-309c8469.onnx"; // the start of its SHA-256

await rm(folder, { recursive: true, force: true });
await mkdir(folder, { recursive: true });
await Promise.all([
  copyFile(
    "node_modules/@techstark/opencv-js/dist/opencv.js",
    `${folder}/${opencv}`,
  ),
  copyFile(
    "node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm",
    `${folder}/${runtime}`,
  ),
  copyFile("models/u2netp.onnx", `${folder}/${model}`),
  build({
    entryPoints: ["lib/measure/worker.ts"],
    outfile: `${folder}/worker.js`,
    bundle: true,
    minify: true,
    format: "iife",
    target: "es2022",
    define: {
      OPENCV_URL: JSON.stringify(`/measure/${opencv}`),
      RUNTIME_URL: JSON.stringify(`/measure/${runtime}`),
      MODEL_URL: JSON.stringify(`/measure/${model}`),
      "import.meta.url": "self.location.href",
    },
    logLevel: "warning",
  }),
]);
