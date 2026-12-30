# Pack: Go and Rust: services and command-line tools

## Go
**Truth:** go.dev/doc, pkg.go.dev
**Start:** `go mod init example.com/shop`. The standard library is enough for many services: its router knows methods and path values. Add chi, Gin or Echo only for a reason.

```
cmd/shop/main.go      settings, start, stop
internal/order/       rules, storage, http handler, tests
```
- Handle every error. Add what was tried: `fmt.Errorf("load order %d: %w", id, err)`. Compare with `errors.Is`.
- `context.Context` is the first parameter of everything that waits. Pass it to the database and to requests.
- Set timeouts on `http.Server` and `http.Client`. The defaults wait for ever.
- Close response bodies and rows. Check `rows.Err()`.
- Every goroutine needs a known end. Use `errgroup` with a limit.
- Maps are not safe for several goroutines. Run tests with `-race`.
- A nil pointer inside an interface is not nil. Appending to a shared slice can change the other one.
- Small interfaces, defined where they are used.
- Database: `database/sql` or pgx, sqlc for typed queries. Set pool limits.
**Checks:** `go vet ./...`, `go test -race ./...`, staticcheck or golangci-lint, `govulncheck ./...`
**Live:** one file in a minimal image, normal user, stop on `SIGTERM` with `Shutdown`.

## Rust
**Truth:** doc.rust-lang.org, docs.rs **for the exact crate version**
**Start:** `cargo new shop`. Web: Axum on Tokio. Command line: clap. Database: SQLx or Diesel.

- `unwrap` and `expect` only in tests or where failing is impossible, with the reason. `thiserror` in libraries, `anyhow` in programs.
- If the borrow checker complains, think about who owns the data. Do not add `clone` or `Arc<Mutex<..>>` without a reason.
- Do not hold a normal lock across `.await`. Heavy work goes to `spawn_blocking`.
- A dropped future simply stops. Work that must finish belongs in its own task.
- Whole numbers overflow silently in release builds. Use `checked_` or `saturating_` functions for input.
- `unsafe` only with a comment that proves why it is right, and tests with Miri.
- Axum: extractors that read the body come last. Paths and names changed between 0.x versions, so read the changelog of the installed one.
- Crates below 1.0 may break with every middle number. Commit `Cargo.lock` for programs.
**Checks:** `cargo fmt --check`, `cargo clippy -- -D warnings`, `cargo test`, `cargo audit`
**Live:** `cargo build --release`, small image. Check the target system: `musl` for a file without outside libraries.

## Command-line tools in any language
- `--help` with one real example, `--version`, exit code 0 only on success.
- Results to standard output, messages to standard error, `--json` for programs.
- Ask before destroying something, and offer `--yes` and `--dry-run`.
- Work with paths that contain spaces, without colours when the output is a file, and stop cleanly on Ctrl+C.
- Test on Windows, macOS and Linux if you promise all three.
