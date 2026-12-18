# Image prompts for ChatGPT (illustrations only)

Use these in ChatGPT image generation. File names and where each image goes match the manifest in section 10 of `01-frontend-prompt.md`. Save the files to `public/images/`.

**What NOT to generate with AI:**
- Book covers. Real covers come from Open Library through a script.
- Service logos. Use official files from each company's press page.
- Any photo of a person, including the editor. Use a real photo of yourself.

Those must be real. Generated versions would break the "everything real" rule and the affiliate agreement.

---

## Step 1: lock the style with a character sheet

Generate this first, in a fresh chat, and keep using the same chat for every image after it. This keeps all the characters consistent.

```
Create a character lineup sheet for a cute illustration system used on a book review website.

STYLE: flat 2D vector illustration, soft and cute. Simple rounded blob characters with tiny solid black dot eyes and a small curved black smile. Solid flat fills only. No gradients, no shading, no texture, no 3D, no drop shadows, no outlines around the blobs. Props are drawn as thin black lines with one consistent stroke weight, like a 2px pen line. Lots of empty space.

CHARACTERS, standing in one row on a single thin black baseline, evenly spaced:
1. Pip: a round green blob (#14E25B)
2. Tango: a soft five point star shaped blob, orange (#F28C4E)
3. Rosie: a four petal flower shaped blob, coral (#EF8A8A)
4. Blu: a perfect circle blob, blue (#6E9BF5)
5. Sunny: a rounded square blob, sunflower yellow (#F5C842)
6. Lila: a fluffy cloud shaped blob, lilac (#D7A6F2)
7. Bean: a bean shaped blob, deep green (#2FBF71)

Each character has short thin black line arms and legs, and some wear thin black line over ear headphones.

Plain white background. No text, no letters, no numbers, no logos, no brand references.
Not photorealistic, not anime, not glossy, not clip art.
```

Pick the best result. In every prompt below, start with: **"Use the exact same style and characters as the character sheet above."**

---

## Shared rules (paste at the end of every prompt)

```
RULES: flat 2D vector style, solid flat colors only, no gradients, no shading, no shadows, no 3D, no textures. Thin black 2px line props. Transparent background (PNG). Subject centered with at least 15% empty margin on every side. No text, no letters, no numbers, no logos, no brand colors, no UI elements, no people.
```

If ChatGPT returns a white background instead of transparency, ask: "Same image, transparent background PNG."

---

## Home page

### hero-peek.png (1024×1024, shown on white, on the hero shelf)
```
Use the exact same style and characters as the character sheet above.
Pip, the round green blob, peeking up from behind a thin horizontal black line as if peeking over the edge of a bookshelf. Only the top half of Pip is visible above the line. Two tiny line hands grip the line. Pip looks up and to the right with a small happy smile.
[RULES]
```

### service-audiobooks-com.png (1024×1024, shown on a mint block)
```
Use the exact same style and characters as the character sheet above.
Tango, the orange star blob, sitting cross legged and wearing thin black line headphones, holding one open book in both hands. A thin black line bookmark ribbon hangs from the book. Calm, happy expression.
[RULES]
```

### service-audible.png (1024×1024, shown on a butter block)
```
Use the exact same style and characters as the character sheet above.
Rosie, the coral flower blob, on tiptoe placing a book onto a tall bookshelf drawn in thin black lines. The shelf is full of book spines drawn as simple outlines with no writing on them.
[RULES]
```

### service-spotify.png (1024×1024, shown on a lavender block)
```
Use the exact same style and characters as the character sheet above.
Blu, the blue circle blob, wearing headphones and swaying happily. A thin black line music note floats on one side and a thin black line open book floats on the other side, balanced like a playful scale.
[RULES]
```

### service-librofm.png (1024×1024, shown on a sky block)
```
Use the exact same style and characters as the character sheet above.
Sunny, the yellow rounded square blob, standing in front of a tiny bookshop front drawn in thin black lines, with a striped awning and a door. Sunny holds a small paper bag with a book sticking out of it. No sign text.
[RULES]
```

### service-storytel.png (1024×1024, shown on a peach block)
```
Use the exact same style and characters as the character sheet above.
Lila, the lilac cloud blob, lying relaxed in a hammock drawn with thin black lines between two posts, wearing headphones with eyes happily closed. A small stack of books sits on the ground under the hammock.
[RULES]
```

### service-everand.png (1024×1024, shown on a pink block)
```
Use the exact same style and characters as the character sheet above.
Bean, the green bean blob, holding an open book in one hand while wearing headphones whose thin black cable curls playfully around it. Reading and listening at the same time, content smile.
[RULES]
```

### service-libby.png (1024×1024, shown on a sand block)
```
Use the exact same style and characters as the character sheet above.
Tango, the orange star blob, proudly holding up a blank rectangular card (a library card with no writing), with a thin black line stack of three books beside it.
[RULES]
```

### listen-credits.png (1024×1024, shown on a sand card)
```
Use the exact same style and characters as the character sheet above.
Rosie, the coral flower blob, dropping one round token into the slot of a small box shaped like a closed book, drawn in thin black lines. One token, one book.
[RULES]
```

### listen-unlimited.png (1024×1024, shown on a sand card)
```
Use the exact same style and characters as the character sheet above.
Blu, the blue circle blob, sitting on top of a tall slightly leaning stack of books drawn in thin black lines, legs dangling, wearing headphones, very relaxed.
[RULES]
```

### listen-free.png (1024×1024, shown on a sand card)
```
Use the exact same style and characters as the character sheet above.
Pip, the green blob, walking happily out of a simple arched library doorway drawn in thin black lines, carrying an armful of three books.
[RULES]
```

### spotlight.png (1536×1024, shown on a mint block)
```
Use the exact same style and characters as the character sheet above.
Tango (orange star blob) and Lila (lilac cloud blob) sitting side by side on a simple bench drawn in thin black lines, sharing one pair of headphones, one earcup each, the thin cable looping between them. A small stack of books sits on the bench between them. Wide composition.
[RULES]
```

### newsletter.png (1024×1024, shown on the grey page)
```
Use the exact same style and characters as the character sheet above.
Sunny, the yellow rounded square blob, popping out of an open envelope drawn in thin black lines, waving with one hand and holding a tiny book in the other.
[RULES]
```

---

## Guides

All 1536×1024, wide composition.

### guide-credits.png (butter block)
```
Use the exact same style and characters as the character sheet above.
Bean, the green bean blob, counting round tokens on a simple abacus drawn in thin black lines, with a single book resting next to it.
[RULES]
```

### guide-cancel.png (peach block)
```
Use the exact same style and characters as the character sheet above.
Rosie, the coral flower blob, gently closing a small door drawn in thin black lines while holding a book safely under one arm, calm and smiling. The book is kept, the door is closed.
[RULES]
```

### guide-library.png (sky block)
```
Use the exact same style and characters as the character sheet above.
Pip, the green blob, at a simple library desk drawn in thin black lines, holding a blank card, with a phone showing a blank screen and a pair of headphones on the desk.
[RULES]
```

### guide-compare.png (lavender block)
```
Use the exact same style and characters as the character sheet above.
Blu (blue circle blob) and Sunny (yellow rounded square blob) on either end of a seesaw drawn in thin black lines, perfectly balanced, each holding one book.
[RULES]
```

### guide-hours.png (mint block)
```
Use the exact same style and characters as the character sheet above.
Lila, the lilac cloud blob, wearing headphones and looking up at a large round wall clock drawn in thin black lines, with an open book in its lap.
[RULES]
```

### guide-roadtrip.png (pink block)
```
Use the exact same style and characters as the character sheet above.
Tango, the orange star blob, driving a tiny rounded car drawn in thin black lines, wearing headphones, with a small stack of books on the back seat and a thin wavy road line underneath.
[RULES]
```

---

## Other pages

### about-desk.png (1536×1024, sand block)
```
Use the exact same style and characters as the character sheet above.
A tidy desk drawn in thin black lines with a pair of headphones, a phone with a blank screen, a mug, and a stack of books. Pip, the green blob, sits on top of the book stack, smiling. No people.
[RULES]
```

### contact.png (1024×1024, sky block)
```
Use the exact same style and characters as the character sheet above.
Tango, the orange star blob, holding a paper airplane drawn in thin black lines, arm raised and ready to throw it, cheerful expression.
[RULES]
```

### 404-shelf.png (1536×1024, shown on white)
```
Use the exact same style and characters as the character sheet above.
Blu, the blue circle blob, looking puzzled at an empty bookshelf drawn in thin black lines, with one book lying on the floor beside it.
[RULES]
```

### empty-search.png (1024×1024, shown on white)
```
Use the exact same style and characters as the character sheet above.
Lila, the lilac cloud blob, holding a magnifying glass drawn in thin black lines, squinting curiously at empty space.
[RULES]
```

---

## After generating

1. Check each image: no stray text, no extra fingers or odd limbs, colors close to the palette, a transparent background.
2. Name each file exactly as listed and put it in `public/images/`.
3. You do not need to compress them by hand. next/image serves WebP or AVIF. Do run them through a lossless optimizer if any file is over 1.5 MB.
4. Tell Claude Code the images are in place. `npm run preflight` lists any that are still missing.
