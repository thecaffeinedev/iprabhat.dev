# Personal Website

This is a static site powering my blog built using Astro.

## Quick start

```bash
git clone https://github.com/thecaffeinedev/iprabhat.dev.git
cd iprabhat.dev
bun install
bun run dev
```

I would recommend checking the [Deployment Methods](https://vercel.com/docs/concepts/deployments/overview) page on Vercel website.

## Prepare photos for R2

From the project root, create a folder for the post and copy your photos into it.

```bash
mkdir -p images/raw/hampi
open images/raw/hampi
```

After copying the photos, run `bun run optimize hampi`. Review the WebP files
in `images/optimized/hampi/`, upload them manually to `blog-posts/hampi/` in R2,
and use their public URLs in MDX. Git ignores the entire root `images/` folder.

The script keeps originals, preserves subfolders, corrects orientation, strips
metadata and limits width to 1600px without enlarging small images. WebP quality
defaults to 82. It accepts JPEG, PNG, WebP and HEIC/HEIF (via macOS `sips`).
Rename files with matching stems in the same folder before converting.

```bash
bun run optimize                            # All folders under images/raw/
bun run optimize ~/Downloads/hampi          # Also writes to images/optimized/hampi/
bun run optimize hampi --width 1920 --quality 85 --force
```

Existing exports are skipped even if the source or settings changed. Use
`--force` to replace them. Use distinct folder names for different posts.

## Credits

This site is based on [Astro Micro](https://github.com/trevortylerlee/astro-micro) by Trevor Tyler Lee, with modifications for my specific needs.
