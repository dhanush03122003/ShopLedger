# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a small Node.js and Express application. `server.js` starts the HTTP server and mounts API routes from `routes/`. Business logic is grouped in `lib/` (orders, inventory, pricing, tax, ledger, reports, and related helpers). The browser interface lives in `public/` (`index.html`, `js/`, and `css/`), and `docs/architecture.svg` illustrates the architecture. `data/db.json` is the local JSON store. Keep route handling, business rules, and presentation assets in their existing areas.

## Build, Test, and Development Commands

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs the server at `http://localhost:3000`; set `PORT` to change the port.
- `node --test` runs the built-in Node test suite in `test/`; there is no build step.
- `npm test` remains a placeholder script and currently exits with “no test specified”.

For development, start the server with `npm start` and exercise the UI or API locally. Do not treat the current `npm test` script as a passing test command.

## Coding Style & Naming Conventions

Follow the existing CommonJS style (`require`, `module.exports`) and use two spaces for indentation. Existing JavaScript uses `var` and callback functions; match nearby code unless a focused change warrants a consistent modernization. Use lowercase, descriptive filenames (for example, `lib/inventory.js`), camelCase for variables and functions, and route modules named for their resource. Keep business logic in `lib/` rather than embedding it in route handlers. No formatter or linter is configured.

## Testing Guidelines

Tests use Node's built-in `node:test` and `node:assert` modules; place files in `test/` with the `.test.js` suffix and run them with `node --test`. No coverage threshold is configured. For business logic changes, cover related flows such as inventory updates and ledger entries; manually verify UI behavior when it changes.

## Commit & Pull Request Guidelines

Use `dhanush03122003` as the author name in Git history and project attribution; use this username only, without another author display name. Write concise imperative commit subjects, such as `Fix order cancellation inventory release`. Pull requests should explain the behavior change, list how it was checked, link any related issue, and include screenshots for visible UI changes.

## Security & Configuration Tips

`config.js` contains application defaults, including shop and tax settings. Keep machine-specific settings in environment variables where supported (the server port uses `PORT`). Treat `data/db.json` as runtime application data; avoid committing private or production records. Do not expose administrative credentials or customer information in examples or logs.
