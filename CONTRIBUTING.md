# Contributing

Thanks for helping with Montakun Video! Bug reports, ideas and pull requests are welcome, in English or Vietnamese.

## Before you start

- For anything bigger than a small fix, open an issue first, so that nobody works on the same thing twice.
- **Security problems:** do not open a public issue. Use the [feedback form](https://montakun.com/en/feedback) (needs an account); only the site owner reads it.

## Set up

You need Node 22.12 or newer (CI uses the version in `.nvmrc`) and pnpm 10.

Start the [backend](https://github.com/Montakun/backend) first (`pnpm install && pnpm dev` there), then here:

```bash
pnpm install && pnpm dev
```

Open http://localhost:3001.

The [README](README.md) has the details.

## Make a change

1. Branch from `main`.
2. Keep one topic per pull request, and add a test that fails without your change.
3. Run `pnpm check` (format, lint, typecheck, test, build). CI runs the same.
4. Open a pull request into `main` and fill in the template. `main` is protected: CI has to be green, and the project owner reviews and merges.

## Rules

- This repository holds no secrets, only public `NEXT_PUBLIC_*` settings and `BACKEND_URL`.
- The timeline JSON is the source of truth: preview, export, undo and saving all read it.
- Colours, type and components come from `packages/ui`; see [DESIGN.md](DESIGN.md).
- `packages/timeline` and `packages/core` are copies from the backend, and `packages/ui` is a copy from frontend-prompts. Change the original first.

## License

The code is under the license in [LICENSE](LICENSE). By sending a pull request you agree that your contribution is under the same license.
