# AGENTS.md

## Commands

- Build (Simulator): `xcodebuild build -project Solace.xcodeproj -scheme Solace -destination "id=<simulator-udid>"` (or `-destination "generic/platform=iOS Simulator"`)
- Unit tests only (fast): `xcodebuild test -project Solace.xcodeproj -scheme Solace -destination "id=<simulator-udid>" -only-testing:SolaceTests`
- UI tests (slow, boots a full app): same with `-only-testing:SolaceUITests`
- Single test: append `/ClassName/testMethod` to the `-only-testing:` target, e.g. `-only-testing:SolaceTests/ScoringEngineTests/safeProductGetsAMatchScoreAndNoFlags`
- No linter/formatter is configured; match surrounding style by hand.
- `web/` is an unrelated Astro marketing site (`solace.nandan.fyi`) with its own `AGENTS.md`; commands above are for the iOS app only.

## Read first

`ARCHITECTURE.md` has the data-flow and AI-tier writeup. Its "Known risks" section is the current open-items list (there is no ROADMAP.md).

## Rules

- **No backend, ever.** `CachedProduct` (Open Food Facts) and `CachedGenericFood` (USDA) are deliberately never synced. `UserProfile`, `AIProviderSettings`, `DiaryEntry` sync via CloudKit in the user's own iCloud. Don't add a server or developer-owned datastore: it contradicts the design and the published privacy policy.
- **Credentials never touch SQLite.** The AI provider key and USDA FDC key live only in `KeychainStore`. `AIProviderSettings` holds config (base URL, model), never the key.
- **HealthKit is write-only.** `HealthKitManager.requestAuthorization` uses `read: []`. Adding a read type also needs the matching `NSHealth*UsageDescription` in `Solace.xcodeproj/project.pbxproj` (Debug and Release) or App Store upload validation fails. `NSHealthShareUsageDescription` is required whenever the HealthKit capability is linked.
- **Two independent AI tiers**, not one feature behind a flag: on-device (Foundation Models, default on, explains an already-computed score, never invents numbers) and cloud (BYOK, opt-in, photo estimation only, always an editable draft, never auto-saved).
- **Scoring is a pure function.** `Scoring/ScoringEngine.swift` has no I/O and evaluates allergen/diet safety first, unconditionally, before any composite score.
- `Solace/Dev/DevDataSeeder.swift` and `Solace/Features/Settings/DevSettingsSection.swift` are `#if DEBUG` (compiled out of Release). Use "Seed Sample Data" there or the `--reset-onboarding` launch argument for realistic Simulator data.
- `TARGETED_DEVICE_FAMILY` is intentionally iPhone-only (`1`). Don't re-enable iPad without tuning the UI; App Store iPad screenshots become required again.
- Release signing is **manual** (`Apple Distribution` + the `Solace App Store` profile); Debug is Automatic. Don't flip Release to Automatic.
- UI tests use real accessibility identifiers/labels (`SolaceUITests/SolaceUITests.swift`), e.g. `app.buttons["Skip setup"]`, `app.buttons["onboarding.continue"]`. Keep strings in sync when touching onboarding, Scan, or Settings.
