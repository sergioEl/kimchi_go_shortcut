# go/ — Internal URL Shortcut Service

A tiny internal URL shortcut service. Create shortcuts like `go/design-system` that redirect anywhere.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Usage

- **View shortcuts**: `GET /`
- **Create shortcut**: `POST /` with `name=foo&url=https://...`
- **Visit shortcut**: `GET /foo` → 301 redirect

Seeded with `go/design-system`, `go/oncall`, and `go/payroll`.