# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

## [1.1.2] - 2026-12-31

### Fixed

- Resolve the `glob` and `js-yaml` Dependabot alerts in development dependencies by overriding `glob` to `^15.0.14` and `js-yaml` to 4.3.3.

## [1.1.1] - 2026-12-31

### Fixed

- Resolve the `minimatch` Dependabot alert (GHSA-p9q2-3w37-w9wr) in development dependencies by updating the lockfile to 11.0.31.

## [1.1.0] - 2026-12-19

### Added

- `dashes` option to also report en dash, horizontal bar, two-em and three-em dashes, hyphen, non-breaking hyphen, figure dash, minus sign and the small forms, by name or via the `style`, `lookalike` and `all` groups.
- `checkComments` and `checkJSXText` options to check comments and JSX text. All new options are opt-in; the default behavior (em dash in strings and template literals) is unchanged.
- New `noDash` message for non-em dashes and for dashes found in comments or JSX text. Non-em dashes written as escape sequences (for example `"\u2212"`) are allowed.

## [1.0.17] - 2026-12-13

### Fixed

- Resolve the `glob` Dependabot alert (GHSA-c6wh-w8c3-cv3g) by overriding `test-exclude` (via `babel-plugin-istanbul`) to `^8.0.0` with patched `glob` and `minimatch`.

### Changed

- Development tooling now requires Node.js 20 or later (`.nvmrc` and the CI matrix drop 18.x). The published plugin still supports Node.js >= 18.18.0.

## [1.0.16] - 2026-12-04

### Fixed

- Resolve remaining dev dependency `npm audit` vulnerabilities (`glob` override for Jest packages and lockfile updates).

## [1.0.15] - 2026-10-28

### Fixed

- Update dev dependencies `ajv` and `yaml` to resolve `npm audit` vulnerabilities.

## [1.0.14] - 2026-10-13

### Changed

- Prepare the 1.0.14 patch release.

## [1.0.13] - 2026-10-13

### Fixed

- Remove a vulnerable transitive development dependency and restrict CI token permissions.

## [1.0.12] - 2026-10-11

### Changed

- Bump `@babel/core` from 7.28.5 to 7.29.7, `flatted` from 3.3.3 to 3.4.4, `minimatch` from 3.1.2 to 3.1.5, and `picomatch` from 2.3.1 to 2.3.2 in the npm_and_yarn dependency group.

## [1.0.11] - 2026-10-11

### Changed

- Bump `baseline-browser-mapping` from 2.9.13 to 2.11.28 in the npm_and_yarn dependency group.

## [1.0.10] - 2026-10-11

### Changed

- Bump `js-yaml` from 3.14.2 to 3.15.2 in the npm_and_yarn dependency group.

## [1.0.9] - 2026-10-11

### Changed

- Bump `browserslist` from 4.28.1 to 4.29.3 in the npm_and_yarn dependency group.

## [1.0.8] - 2026-10-11

### Changed

- Bump `brace-expansion` from 1.1.12 to 1.1.21 in the npm_and_yarn dependency group.

## [1.0.7] - 2026-10-11

### Changed

- Bump `@humanfs/node` from 0.16.7 to 0.16.8 in the npm_and_yarn dependency group.

## [1.0.6] - 2026-10-11

### Changed

- Use Package Phobia for install size badge instead of Bundlephobia.

## [1.0.5] - 2026-10-11

### Changed

- Reorganize README badge rows.

## [1.0.4] - 2026-10-08

### Fixed
- Use a trusted-publishing-compatible npm version in the publish workflow

## [1.0.3] - 2026-10-08

### Fixed
- Allow repository owners to approve their own pull requests before publishing

## [1.0.2] - 2026-10-08

### Changed
- Validate release metadata on pull requests
- Publish to npm automatically after an approved merged pull request via trusted publishing

## [1.0.1] - 2026-10-08

### Changed
- Validate that SECURITY.md supports the package version in pull request CI

## [1.0.0] - 2026-01-09

### Added
- Initial release
- `no-em-dash` rule to disallow em dash characters (U+2014) in strings
- Support for ESLint 8.x and 9.x (flat config)
