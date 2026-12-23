# HIREDEX backend

The backend is a .NET 10 ASP.NET Core Web API organized into four projects:

- `HIREDEX.API`: HTTP host, controllers, middleware, Swagger, and composition root.
- `HIREDEX.Application`: application contracts and future use cases; references Domain.
- `HIREDEX.Domain`: framework-independent domain layer with no project references.
- `HIREDEX.Infrastructure`: PostgreSQL persistence using EF Core and Npgsql; references Application and Domain.

The API references Application and Infrastructure to compose the application at startup. No recruitment features or AI processing are implemented here. AI workloads belong to the separate Python FastAPI services.

## Requirements and local configuration

- .NET 10 SDK
- PostgreSQL for features that access persistent data

Keep credentials out of tracked settings. Configure the local connection string with User Secrets:

```powershell
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=hiredex_dev;Username=postgres;Password=your-local-password" --project .\HIREDEX.API
```

Alternatively, supply `ConnectionStrings__DefaultConnection` through the process environment or a managed secret store. The committed `appsettings.json` and `appsettings.Development.json` contain no credentials.

From the `backend/` directory:

```powershell
dotnet restore .\HIREDEX.sln
dotnet build .\HIREDEX.sln --configuration Release --no-restore
dotnet run --project .\HIREDEX.API
```

Swagger is enabled in Development at `/swagger`.

## Tests

From `backend/`, run:

```powershell
dotnet test .\tests\HIREDEX.UnitTests\HIREDEX.UnitTests.csproj
dotnet test .\tests\HIREDEX.IntegrationTests\HIREDEX.IntegrationTests.csproj
```

Unit tests cover infrastructure registration without connecting to a database. The API smoke test exercises the in-process HTTP host and Swagger document; it does not require a running PostgreSQL server. Add and configure any external prerequisites if future integration tests need them.

The GitHub Actions workflow restores and builds the solution, then runs both test projects on pull requests targeting `develop` or `main`.
