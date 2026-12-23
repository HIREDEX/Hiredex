using Microsoft.EntityFrameworkCore;

namespace HIREDEX.Infrastructure.Persistence.Context;

/// <summary>
/// Entity Framework Core context for HIREDEX persistence.
/// </summary>
public sealed class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : DbContext(options)
{
    /// <inheritdoc />
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ApplicationDbContext).Assembly);
    }
}
