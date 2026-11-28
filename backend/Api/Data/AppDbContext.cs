using Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Class> Classes => Set<Class>();
    public DbSet<MealEntry> MealEntries => Set<MealEntry>();
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Class>( c =>
        {
            c.Property(x => x.Name).HasMaxLength(Class.NameMaxLength);
            c.HasData(
                new Class { Id = 1, Name = "6e A"},
                new Class { Id = 2, Name = "6e B" },
                new Class { Id = 3, Name = "5e A" },
                new Class { Id = 4, Name = "5e B" },
                new Class { Id = 5, Name = "4e" },
                new Class { Id = 6, Name = "3e" }
            );
        });

        modelBuilder.Entity<MealEntry>( c =>
        {
            c.HasIndex(x => new { x.ClassId, x.Month, x.Year }).IsUnique();
        });
    }
}
