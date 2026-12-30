# Pack: .NET: ASP.NET Core, Blazor, desktop, workers

**Truth:** learn.microsoft.com/dotnet, or the `microsoft` server of `use-docs`, which also has code samples
**Start:** `dotnet new list` shows all templates.
```
dotnet new webapi -n Shop.Api --use-controllers
dotnet new xunit -n Shop.Tests
dotnet new sln -n Shop
```
Even main versions have long support in most years, but check the official support page. `TargetFramework` and the SDK on the host must fit. Pin the SDK with `global.json` in teams.

| Need | Take |
|---|---|
| API | ASP.NET Core, minimal API for small, controllers for many addresses |
| Web pages by a C# team | Razor Pages or Blazor |
| Windows program | WPF or WinUI; Avalonia for several systems |
| Phone and desktop in C# | .NET MAUI, after trying one real screen on every target |
| Background work | Worker service |

## Rules that prevent the usual bugs
- Nullable reference types on, warnings treated as errors in CI.
- `async` all the way. `.Result` and `.Wait()` can block everything. `async void` only for event handlers. Pass the `CancellationToken` on.
- Lifetimes: `DbContext` is scoped. A singleton must not hold a scoped service. Background services create their own scope.
- `HttpClient` through the factory, with a time limit and a resilience policy.
- Entity Framework: `AsNoTracking` for reading, projections with `Select`, `Include` on purpose, look at the created SQL. No lazy loading in APIs.
- Migrations: read them, run them as their own step. Not at the start of an app that has several copies.
- `decimal` for money with explicit precision. `DateTimeOffset` for moments.
- A concurrency token for data that two people may edit.
- Return `ProblemDetails` for errors. Do not return entities. Records as input prevent setting forbidden fields.
- Settings with typed options, validated at the start. Secrets: user-secrets on the computer, a vault or environment live.

## Blazor
Choose the render mode for each page on purpose. Server mode needs a constant connection and memory per user. In WebAssembly everything is visible to the user. Scoped services live differently in each mode.

## Desktop
MVVM with the community toolkit. Long work off the UI thread, results back on it. Release event handlers, or windows never leave memory. Sign the installer, or Windows warns the user.

## Security
A fallback policy that requires sign-in, then open the public addresses. Check ownership per object, not only the role. Anti-forgery for cookie forms. Data-protection keys stored outside the container, or everybody is signed out after a restart.

## Checks
`dotnet format --verify-no-changes`, `dotnet build -warnaserror`, `dotnet test`, `dotnet list package --vulnerable`. Whole tests with `WebApplicationFactory` and Testcontainers. The EF in-memory database does not check constraints, so it proves little.

## Live
Official ASP.NET image, normal user, health checks for ready and alive, forwarded headers set exactly behind a proxy.
