# Project Rules — SuPuja Creations Website

## Release & Version Sync Rule (Mandatory Before Push)

Whenever preparing a release, feature, UI upgrade, or bug-fix commit to push to `main`:

1. **Bump the semantic version** (`package.json` is the source of truth):
   - Patch (`x.y.Z`): bug fixes, copy tweaks, small style adjustments.
   - Minor (`x.Y.0`): new features, page upgrades, new sections/APIs.
   - Major (`X.0.0`): breaking redesigns or major platform shifts.
2. **Keep all 3 version displays strictly in sync** in the same release (never leave one behind):
   - `package.json` → `"version": "X.Y.Z"`
   - `src/components/Footer.js` → `vX.Y.Z • Live`
   - `src/components/Navbar.js` → mobile drawer footer badge `vX.Y.Z`
   - Note: Even if a task asks to preserve header/footer navigation and branding, updating only the version string inside `Footer.js` and `Navbar.js` is required when bumping the version (if unsure, explicitly flag it before pushing).
3. **Skip only for pure docs/chore commits** that do not change the deployed app.
4. **Verify before pushing**: Run `npm run build` after updating the version and confirm the working tree only includes intended files (do not bundle unrelated pre-existing uncommitted changes unless explicitly requested).
