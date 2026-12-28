# Vendored Liquid Glass plugin source

- Upstream: https://github.com/nxwish/dsh-liquid-glass
- Commit: `056486492bb35babad6898d1a54027a5c97230c0` (Release 2.3.0, 2026-12-27)
- License: MIT (upstream `LICENSE` and `licenses/` are retained verbatim)
- Synced: 2026-12-28

This is a source snapshot kept inside the theme switcher as a reference for the compatibility layer
(the Liquid Glass plugin's DOM markers, theme variables and surface rules). It is not a runtime
dependency; the workspace is not a Git repository, so the code is vendored here instead of added as
a Git submodule. When the upstream commit moves, replace this directory with the new snapshot and
update the commit above.

Kept from upstream: `src/`, `vendor/`, `scripts/`, `locale/`, `licenses/`, package metadata,
manifest, README and third-party notices. Omitted: screenshots (`assets/`), generated `client.js`
and dependency lock build output.
