# Hiredex
AI-Powered Intelligent Recruitment &amp; Hiring Automation Platform

## Backend development

The backend is a .NET 10 ASP.NET Core Web API organized as a layered solution:

- **HIREDEX.API** handles HTTP requests, API configuration, and the development Swagger UI.
- **HIREDEX.Application** is reserved for use cases, DTOs, and validation.
- **HIREDEX.Domain** contains framework-independent domain types and rules.
- **HIREDEX.Infrastructure** provides PostgreSQL persistence through Entity Framework Core and Npgsql.

Dependencies point inward: API composes Application and Infrastructure; Infrastructure depends on Application and Domain; Application depends on Domain. Domain has no project dependencies. AI processing is out of scope for this backend and belongs in the separate Python FastAPI services. No recruitment features or business logic are included yet.

### Prerequisites

- .NET 10 SDK
- PostgreSQL for database-backed development

### Configure a local database connection

The committed Development settings contain only a local connection template. Override its placeholder password with .NET User Secrets:

```powershell
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=hiredex_dev;Username=postgres;Password=your-local-password" --project .\backend\HIREDEX.API
```

Do not put credentials in tracked settings files. Production connection strings should be supplied by the deployment environment's secret store.

### Restore, build, and run

From the repository root:

```powershell
dotnet restore .\backend\HIREDEX.sln
dotnet build .\backend\HIREDEX.sln --configuration Release --no-restore
dotnet run --project .\backend\HIREDEX.API
```

Swagger UI is available at `/swagger` in the Development environment. PostgreSQL is configured for EF Core; no schema, migrations, repositories, or business use cases have been added. The CI workflow restores, builds, and tests the solution for pull requests targeting `develop` or `main`; automated test projects can be added as features are introduced.
