# Third-party notices

## KataGo

This project runs KataGo for high-dan play and analysis.

- KataGo: https://github.com/lightvector/KataGo
- KataGo code license: MIT (see `katago/LICENSE`)
- The selected neural network model is covered by the **KataGo Neural Network
  License** (MIT-style, with attribution). See `katago/NETWORK_LICENSE.md`.
- Current model filename: `kata1-b18c384nbt-s9996604416-d4316597426.bin.gz`
- Official model URL:
  https://media.katagotraining.org/uploaded/networks/models/kata1/kata1-b18c384nbt-s9996604416-d4316597426.bin.gz

The Windows release package downloads the official model from KataGo Training
and verifies its SHA256. The public repository itself does not contain the model
or Windows binaries.

## Python

The Windows package embeds Python 3.11.9 embeddable. See the Python Software
Foundation License included in `runtime/python/LICENSE.txt` in the built
package.

## KataGo dependencies

KataGo bundles or links several third-party libraries. See `katago/LICENSE`
and the upstream `licenses/` directory in the KataGo distribution.

## GoGameGuru Weekly Go Problems

The bundled tsumego packs under `web/puzzles/ggg-*.json` are converted from
[gogameguru/go-problems](https://github.com/gogameguru/go-problems) by An Younggil
(8p) and David Ormerod.

- License: CC BY-NC-SA 4.0
- See `web/puzzles/LICENSE-CC-BY-NC-SA-4.0.md` and `web/puzzles/SOURCE.md`.
- This data is non-commercial; it must be removed or separately licensed before
  any commercial distribution.
