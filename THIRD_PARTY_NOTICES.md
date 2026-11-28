# Third-party notices

## KataGo

This project runs KataGo for high-dan play and analysis.

- KataGo: https://github.com/lightvector/KataGo
- KataGo code license: MIT (see `katago/LICENSE`)
- The selected neural network model is **not** covered by the KataGo code
  license. Before redistributing a model, verify the model's own terms.
- Current model filename: `kata1-b18c384nbt-s9996604416-d4316597426.bin.gz`

The Windows release package downloads or bundles KataGo according to the
repository variables `KATAGO_MODEL_URL` and `KATAGO_MODEL_SHA256`. The public
repository itself does not contain the model or Windows binaries.

## Python

The Windows package embeds Python 3.11.9 embeddable. See the Python Software
Foundation License included in `runtime/python/LICENSE.txt` in the built
package.

## KataGo dependencies

KataGo bundles or links several third-party libraries. See `katago/LICENSE`
and the upstream `licenses/` directory in the KataGo distribution.
