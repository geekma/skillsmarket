# Versioning Strategy

This project follows [Semantic Versioning (SemVer)](https://semver.org/spec/v2.0.0.html).

## Version Format

`MAJOR.MINOR.PATCH`

- **MAJOR**: Incompatible API changes or major architectural shifts.
- **MINOR**: New functionality in a backwards-compatible manner (e.g., adding i18n, new admin features).
- **PATCH**: Backwards-compatible bug fixes (e.g., fixing hydration errors, small CSS tweaks).

## Release Process

1. **Feature Implementation**: Work on features in separate branches (if using branching) or as incremental PRs.
2. **Review & Test**: Ensure manual verification and build checks pass.
3. **Bump Version**: Update `version` in `package.json`.
4. **Update Changelog**: Document changes in `CHANGELOG.md` under the new version header.
5. **Tagging**: Create a git tag for the version (e.g., `git tag v0.2.0`).

## Changelog Guidelines

- Use the [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) format.
- Group changes into: `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`.
- Provide concise but descriptive entries.
