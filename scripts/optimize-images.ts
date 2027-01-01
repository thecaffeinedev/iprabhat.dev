import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import {
  mkdir,
  mkdtemp,
  readdir,
  realpath,
  rename,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import {
  basename,
  dirname,
  extname,
  isAbsolute,
  join,
  relative,
  resolve,
  sep,
} from "node:path";
import { parseArgs, promisify } from "node:util";
import sharp from "sharp";

const usage =
  "bun run optimize [post-folder | /absolute/path] [--width 1600] [--quality 82] [--force]";
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    width: { type: "string", default: "1600" },
    quality: { type: "string", default: "82" },
    force: { type: "boolean" },
    help: { type: "boolean", short: "h" },
  },
});
const width = Number(values.width);
const quality = Number(values.quality);
if (values.help) {
  console.log(usage);
  process.exit(0);
}
if (
  positionals.length > 1 ||
  !Number.isInteger(width) ||
  width < 1 ||
  width > 16383 ||
  !Number.isInteger(quality) ||
  quality < 1 ||
  quality > 100
) {
  console.error(usage, "\nWidth must be 1–16383 and quality 1–100.");
  process.exit(1);
}

function inside(root: string, path: string) {
  const rel = relative(root, path);
  return rel !== ".." && !rel.startsWith(".." + sep) && !isAbsolute(rel);
}

async function* photos(dir: string): AsyncGenerator<string> {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) yield* photos(file);
    else if (entry.isFile() && /\.(jpe?g|png|webp|heic|heif)$/i.test(file))
      yield file;
  }
}

async function convert(file: string) {
  let temp: string | undefined;
  try {
    // macOS can decode iPhone HEIC files even when Sharp lacks the codec.
    if (/\.hei[cf]$/i.test(file) && process.platform === "darwin") {
      temp = await mkdtemp(join(tmpdir(), "blog-photo-"));
      const png = join(temp, "photo.png");
      await promisify(execFile)("sips", [
        "-s",
        "format",
        "png",
        file,
        "--out",
        png,
      ]);
      file = png;
    }
    return await sharp(file)
      .autoOrient()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality })
      .toBuffer();
  } finally {
    if (temp) await rm(temp, { recursive: true, force: true });
  }
}

const size = (bytes: number) =>
  bytes >= 1048576
    ? (bytes / 1048576).toFixed(2) + " MiB"
    : (bytes / 1024).toFixed(1) + " KiB";

async function main() {
  const raw = resolve("images/raw");
  const optimized = resolve("images/optimized");
  const arg = positionals[0] ?? "";
  const source = resolve(raw, arg);
  if (!isAbsolute(arg) && !inside(raw, source)) throw Error(usage);
  await mkdir(raw, { recursive: true });
  await mkdir(optimized, { recursive: true });
  if (!existsSync(source)) throw Error("Folder not found: " + source);
  const input = await realpath(source);
  const root = await realpath(optimized);
  if (inside(input, root) || inside(root, input))
    throw Error("Choose a source folder separate from images/optimized.");
  const output = join(
    root,
    inside(raw, source) ? relative(raw, source) : basename(input),
  );

  const jobs = new Map<string, { file: string; dest: string }>();
  const conflicts = new Set<string>();
  for await (const file of photos(input)) {
    const dest = join(
      output,
      relative(input, file).slice(0, -extname(file).length) + ".webp",
    );
    const key = dest.normalize().toLowerCase();
    const previous = jobs.get(key);
    if (previous) {
      conflicts.add(key);
      console.error("Rename conflicting photos:", previous.file, file);
    } else jobs.set(key, { file, dest });
  }

  let done = 0,
    skipped = 0,
    failed = 0,
    before = 0,
    after = 0;
  const queue = jobs.entries();
  async function worker() {
    for (const [key, { file, dest }] of queue) {
      if (conflicts.has(key)) continue;
      try {
        if (!values.force && existsSync(dest)) {
          skipped++;
          continue;
        }
        const original = (await stat(file)).size;
        const data = await convert(file);
        await mkdir(dirname(dest), { recursive: true });
        if (!inside(root, await realpath(dirname(dest))))
          throw Error("Output directory outside images/optimized");
        // Publish only complete files, even when replacing a previous export.
        const temp = await mkdtemp(join(dirname(dest), ".export-"));
        try {
          const path = join(temp, "photo.webp");
          await writeFile(path, data);
          await rename(path, dest);
        } finally {
          await rm(temp, { recursive: true, force: true });
        }
        before += original;
        after += data.length;
        done++;
        console.log(
          relative(input, file),
          size(original),
          "→",
          size(data.length),
        );
      } catch (error) {
        failed++;
        console.error(file, error instanceof Error ? error.message : error);
      }
    }
  }
  await Promise.all([worker(), worker()]);
  if (!jobs.size) console.log("No supported photos in", input);
  console.log(
    `${done} optimized, ${skipped} skipped, ${failed} failed, ${conflicts.size} conflicting output names`,
  );
  if (before)
    console.log(
      size(before),
      "→",
      size(after),
      `(${Math.round(100 * (after / before - 1))}% change)`,
    );
  console.log("Output:", output);
  if (failed || conflicts.size) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
