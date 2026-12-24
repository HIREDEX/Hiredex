# HIREDEX database

This directory is reserved for database-specific assets and documentation. PostgreSQL is the planned relational database; the backend uses Entity Framework Core with Npgsql.

No schema, seed data, or migrations have been added yet. Keep connection strings, passwords, and other credentials in .NET User Secrets during development and in an approved secret store for deployed environments. Do not commit credentials or local database dumps.
