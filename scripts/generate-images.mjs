#!/usr/bin/env node
// Generates all course artwork via OpenAI's image API.
// Usage: OPENAI_API_KEY=sk-... node scripts/generate-images.mjs
// Idempotent: skips images that already exist in assets/img/.

import { writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KEY = process.env.OPENAI_API_KEY;
if (!KEY) {
  console.error('Set OPENAI_API_KEY in the environment.');
  process.exit(1);
}

const OUT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'img');

const STYLE =
  'Bright pop-art illustration, bold flat colors, thick black outlines, retro 70s groovy poster style. ' +
  'Color palette: lime green, forest green, cream, tangerine orange, hot pink accents. ' +
  'Fun, playful, hipster screen-print poster vibe. No text, no words, no lettering anywhere in the image.';

const IMAGES = [
  { file: 'hero.png',        size: '1536x1024', prompt: `A magnificent stylized bonsai tree in a chunky ceramic pot, radiating groovy sunburst rays behind it, sparkles and tiny leaves floating around. ${STYLE}` },
  { file: 'ch1-roots.png',   size: '1536x1024', prompt: `An ancient gnarled bonsai tree on a mountaintop with a rising sun and stylized clouds, evoking history and zen philosophy. ${STYLE}` },
  { file: 'ch2-trees.png',   size: '1536x1024', prompt: `A lineup of three different cute bonsai trees in different pots — a juniper, a ficus, and a Chinese elm — like a band poster of trees. ${STYLE}` },
  { file: 'ch3-tools.png',   size: '1536x1024', prompt: `A flat-lay arrangement of bonsai tools: pruning shears, concave cutters, coiled copper wire, a small rake, arranged like a groovy poster. ${STYLE}` },
  { file: 'ch4-soil.png',    size: '1536x1024', prompt: `A cross-section view of a bonsai pot showing colorful layers of soil, pumice and lava rock, with roots winding through, scientific-diagram-meets-pop-art. ${STYLE}` },
  { file: 'ch5-pruning.png', size: '1536x1024', prompt: `A giant pair of pruning shears trimming a bonsai tree, with stylized leaves flying off dramatically. ${STYLE}` },
  { file: 'ch6-wiring.png',  size: '1536x1024', prompt: `A bonsai tree with groovy spiraling copper wire wrapped around its curving branches, the wire forming fun swirls. ${STYLE}` },
  { file: 'ch7-care.png',    size: '1536x1024', prompt: `A cheerful watering can showering a happy bonsai tree with stylized water droplets, sun and moon in the sky corners showing daily rhythm. ${STYLE}` },
  { file: 'ch8-styles.png',  size: '1536x1024', prompt: `Five small bonsai silhouettes in different classic styles — upright, slanted, cascading over the pot edge, windswept — displayed like a gallery wall. ${STYLE}` },
  { file: 'og-card.png',     size: '1536x1024', prompt: `A single bold bonsai tree icon centered in a sunburst circle badge, simple and iconic like a sticker. ${STYLE}` },
];

async function generate(img, model) {
  const body = { model, prompt: img.prompt, n: 1, size: img.size };
  if (model === 'gpt-image-1') body.quality = 'high';
  if (model === 'dall-e-3') { body.size = '1792x1024'; body.response_format = 'b64_json'; }

  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${model} ${res.status}: ${text.slice(0, 400)}`);
  }
  const data = await res.json();
  const b64 = data.data[0].b64_json;
  await writeFile(path.join(OUT_DIR, img.file), Buffer.from(b64, 'base64'));
}

let model = 'gpt-image-1';
for (const img of IMAGES) {
  const dest = path.join(OUT_DIR, img.file);
  if (existsSync(dest)) {
    console.log(`skip ${img.file} (exists)`);
    continue;
  }
  try {
    await generate(img, model);
    console.log(`ok   ${img.file} (${model})`);
  } catch (err) {
    if (model === 'gpt-image-1') {
      console.warn(`gpt-image-1 failed for ${img.file}, falling back to dall-e-3: ${err.message}`);
      model = 'dall-e-3';
      try {
        await generate(img, model);
        console.log(`ok   ${img.file} (${model})`);
      } catch (err2) {
        console.error(`FAIL ${img.file}: ${err2.message}`);
      }
    } else {
      console.error(`FAIL ${img.file}: ${err.message}`);
    }
  }
}
console.log('done');
