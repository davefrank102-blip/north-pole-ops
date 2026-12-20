# North Pole Operations Center

A single-page Elf on the Shelf dashboard for the Frank family. It runs in the browser: no accounts, no API keys, and no images loaded from the network.

The date, the countdown to Christmas, and every saved change stay on this device in `localStorage` (`north-pole-ops.v2`).

## Run it

```bash
npm install
npm run dev
```

Open the local URL Vite prints. `npm run build` makes the production bundle, and `npm test` checks the countdown and Nice List math.

The screen the children see is the operations center only: the Frank family, Pennsy, Bryant, Powder, Minty, the Nice List, Santa’s letters, gift preparation, and the elf work station. Letters are read on the workshop desk.

David and Kristen can open a hidden editing mode from the workshop seal or with Alt+Shift+P (Ctrl+Shift+P also works), then leave with Exit to Kids View or Esc. Edits save automatically.
