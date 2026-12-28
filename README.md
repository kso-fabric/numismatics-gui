# numismatics-gui

[![Validation](https://github.com/kso-fabric/numismatics-gui/actions/workflows/validate.yaml/badge.svg)](https://github.com/kso-fabric/numismatics-gui/actions/workflows/validate.yaml)
[![Release](https://github.com/kso-fabric/numismatics-gui/actions/workflows/release.yaml/badge.svg?branch=main)](https://github.com/kso-fabric/numismatics-gui/actions/workflows/release.yaml)
[![Version](https://img.shields.io/github/v/tag/kso-fabric/numismatics-gui?filter=v*&sort=semver)](https://github.com/kso-fabric/numismatics-gui/tags)

Czech web interface for Fabric Numismatics. Built with Vue 3, TypeScript and Vite, following the Storage GUI project layout.

## Features

- Coin record editor, historical periods, rulers, mint and metrology details.
- Server-side filtering, sorting and pagination.
- Period and ruler management, including default values for new coin records.
- Coin photos, mint marks and ruler portraits (JPEG, PNG and WebP).
- Statistics and filtered CSV export.
- Native version 3 ZIP backup export, dry-run validation and restore.
- Light and dark themes. All application colors are defined in `src/assets/theme.css`; the selected theme is stored locally. No collection data is stored in browser local storage.

## Development

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:5173. For development, the Vite proxy forwards requests to the services listed in `.env.development`.

| Variable | Default |
| --- | --- |
| `NUMISMATICS_API_TARGET` | `http://localhost:8080` |
| `STORAGE_API_TARGET` | `http://localhost:8081` |

Override the targets in a gitignored `.env.development.local`. Use the service origin without the API context path. The browser uses same-origin paths `/numismatics-api/v1` and `/storage-api/v1`. The Storage proxy passes image content directly from Storage to the browser; the Numismatics backend does not relay image downloads.

Compatibility: Numismatics OpenAPI 0.7.2, Storage 0.3.1. The TypeScript models are generated from the pinned bundled contract in `openapi/`.

```sh
npm run generate-models
npm run build
```

The build includes Vue/TypeScript checking. After updating the bundled contract, regenerate the models and review the API layer for endpoint and behavior changes.

## Structure

```text
src/
  api/          API calls and generated OpenAPI types
  assets/       Layout and theme tokens
  components/   Reusable UI, editors, statistics and backup
  composables/  Formatting helpers
  views/        Main collection view
  App.vue
  main.ts
openapi/        Pinned Numismatics contract
scripts/        TypeScript model generator
.github/        Build and release workflows
```

## Docker

The Dockerfile expects a production build in `dist/`, just like Storage GUI.

```sh
npm ci
npm run build
docker build -t numismatics-gui .
```

Example service in a Compose project with the Numismatics and Storage backends on the same Docker network. Adapt the service names and ports to your deployment:

```yaml
services:
  numismatics-gui:
    image: ghcr.io/kso-fabric/numismatics-gui:v0.1.0
    ports:
      - "8082:80"
    environment:
      NUMISMATICS_API_TARGET: http://numismatics-server:8080
      STORAGE_API_TARGET: http://storage-server:8080
```

For a local image, use `image: numismatics-gui` instead. Both target environment variables must be configured for the nginx container. Downloads stream through nginx; upload and proxy buffering is disabled for media and backups.

## Release

Pull requests to `main` validate the application. Pushes to `main` build and publish multi-platform Docker images tagged with `v<version>` and `latest` and create the version tag after publishing. Change the version in both package.json and package-lock.json before releasing (for example `npm version patch --no-git-tag-version`). An already released version is validated but is not published again.

## Security

This MVP expects the existing Fabric gateway and backend authorization configuration. It does not implement a separate authentication mechanism or store passwords, access tokens or data in the browser. Restrict its deployment to the intended network until backend authorization is enforced. ZIP restore requires a successful dry-run and explicit confirmation in the UI; the server remains responsible for safety, integrity and the empty-collection requirement.
