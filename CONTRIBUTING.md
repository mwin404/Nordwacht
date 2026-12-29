# Contributing to Nordwacht

Bug reports and design feedback are welcome in [GitHub Issues](https://github.com/mwin404/Nordwacht/issues). Please discuss changes before submitting code or artwork while licensing is pending.

## Build and check

Use Node.js 22 or newer. No packages need to be installed.

```sh
node nordwacht.cjs
node --test
```

Edit the sprite rows, palette and animation rules in [nordwacht.cjs](nordwacht.cjs). The generator writes both the import file and the standalone preview. Keep the generated files in sync with the source.

## Visual checks

1. Open the preview in a narrow and a wide window. Check that the figures stay on the ridge and the campfire remains visible.
2. Verify that the North Star appears after a few seconds. Enable reduced motion, reload and confirm that only a still gradient is visible.
3. Import the JSON into T3 Code and check a long chat, a code block and the composer. Never include private chats in screenshots.

Keep all artwork embedded. Do not introduce tracking, external assets or third-party sprites.
