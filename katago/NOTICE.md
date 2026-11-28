# KataGo runtime notice

Bundled for local, personal play in 一隅:

- **KataGo v1.18.2**, macOS arm64, Metal backend, from the Homebrew `katago` 1.18.2 bottle.
  - Source: https://github.com/lightvector/KataGo
  - Code license: see `LICENSE` in this directory.
- **Model**: `kata1-b18c384nbt-s9996604416-d4316597426.bin.gz`
  - Source: KataGo Training / official KataGo releases.
  - Network terms: https://katagotraining.org/networks/
- **Dependency libraries** (from Homebrew bottles): abseil, protobuf, libzip, xz, zstd.
  - Their notices are in `licenses/`.

The runtime is included for local, non-commercial use. For redistribution or commercial use, verify the KataGo code license, the selected network's terms, and all dependency licenses. The model is not covered by the code license in `LICENSE`.

This binary is arm64 macOS only. On other platforms, replace `katago/bin/katago` (and its libraries) with a matching build; `katago_server.py` will use the same directory layout.
