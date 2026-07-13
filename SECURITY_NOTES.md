# Dependency security notes

## Audit snapshot

The dependency lockfile was audited during the completion pass with both
`npm audit --json` and `npm audit --omit=dev --json`. Both commands reported
the same package-level totals:

| Severity | Count |
| --- | ---: |
| Critical | 2 |
| High | 50 |
| Moderate | 24 |
| Low | 87 |
| Total | 163 |

The installed tree contains 657 production, 1 development, 12 optional, and 14
peer dependencies (683 total as reported by npm). Of the vulnerable package
entries, 13 are direct dependency entries, 144 report an npm-available fix,
and 19 report no automatic fix. The two critical package paths are
`shell-quote` and `react-devtools-core`; they arrive through the Expo / React
Native development tooling chain rather than ChessLux application code.

These counts describe npm's dependency graph, not 163 independently verified
exploits in the shipped app. They also are not a reason to ignore the findings.
The high-severity graph includes Expo CLI/Metro utilities, WebSocket and archive
utilities, React Native packages, and direct framework packages whose npm
entries currently report no isolated fix.

## Why the lockfile was not force-upgraded

`npm audit fix --force` can move Expo, React Native, navigation, and related
packages outside their compatible SDK set. This completion keeps the existing
Expo 54 / React Native 0.81 dependency family stable and verifies its actual
exports. A framework upgrade should be handled as its own change with Expo's
compatibility tools, regenerated native projects as applicable, and device
regression testing.

Before a public release:

1. Re-run `npm audit` because the advisory database and fixes change over time.
2. Upgrade Expo SDK and React Native as a coordinated set.
3. Re-run type checks, tests, puzzle validation, all platform exports, and
   signed-device smoke tests.
4. Review Stockfish GPL distribution/source obligations and preserve deployed
   third-party license files.
