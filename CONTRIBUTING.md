# Contributing to Daymark

Thanks for your interest. Daymark is a small project maintained in spare time; this guide keeps contributions easy to review.

## 1. Open an issue first

Before writing code, [open an issue](https://github.com/tommasodargenio/daymark-supernote-plugin/issues) describing the bug, change or addition you have in mind, and wait for a go-ahead. This avoids work on something that won't be merged. Pull requests without an agreed issue may be closed without review.

For bugs, include the device, its firmware version, the Daymark version, your settings and the steps to reproduce.

## 2. Set up

```sh
npm ci
npm test
npm run lint
npm run typecheck
```

Building the plugin package and its requirements are described under [Development](README.md#development) in the README.

## 3. Guidelines

- One branch per change, from an up-to-date `main`. Keep the change small and focused on the agreed issue.
- Every change comes with tests. The whole suite, lint and type check must pass.
- Short, plain commit messages.
- No new permissions and no network access: Daymark keeps everything on the device.
- No personal data (emails, names, paths) in code, tests or docs.
- Update the README and `CHANGELOG.md` for anything users will notice.
- Say what you tested on a device, and which device and firmware.

## 4. Pull requests

Open the pull request against `main` and link the issue. The maintainer reviews it and may ask for changes, approve it or reject it. Approved pull requests are squash-merged.

## 5. Licence

By contributing, you agree that your contribution is licensed under the project's [MIT licence](LICENSE).

## 6. No guarantees

- There is no promised response or review time.
- A merged change is not guaranteed to be in any particular release, or in a release at all.
- There is no commitment to releases or hot-fixes on any schedule.
- Any contribution may be declined.

## 7. Credit

The commit history and GitHub's contributors list are the credit for contributions. Contributors' names and emails are not added to the app, the README or a credits file.
