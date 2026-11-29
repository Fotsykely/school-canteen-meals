using Api.Data;
using Api.Dtos;
using Api.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Controllers;

[ApiController]
[Route("api/meal-entries")]
public class MealEntriesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<MealEntryDto>>> GetAll(CancellationToken cancellationToken)
    {
        return await db.MealEntries
            .OrderByDescending(m => m.Year)
            .ThenByDescending(m => m.Month)
            .ThenByDescending(m => m.Id)
            .Select(m => new MealEntryDto(m.Id, m.ClassId, m.Class.Name, m.Month, m.Year, m.BreakfastCount, m.LunchCount, m.SnackCount))
            .ToListAsync(cancellationToken);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<MealEntryDto>> GetById(int id, CancellationToken cancellationToken)
    {
        var mealEntry = await db.MealEntries
            .Include(m => m.Class)
            .FirstOrDefaultAsync(m => m.Id == id, cancellationToken);
        return mealEntry is null ? NotFound() : ToDto(mealEntry);
    }

    [HttpPost]
    public async Task<ActionResult<MealEntryDto>> Create(MealEntryRequestDto request, CancellationToken cancellationToken)
    {
        var mealEntry = new MealEntry{
            ClassId=request.ClassId, Month=request.Month, Year=request.Year,
            BreakfastCount=request.BreakfastCount, LunchCount = request.LunchCount, SnackCount = request.SnackCount
        };
        db.MealEntries.Add(mealEntry);
        await db.SaveChangesAsync(cancellationToken);

        var saved = await db.MealEntries
        .Include(m => m.Class)
        .FirstAsync(m => m.Id == mealEntry.Id, cancellationToken);

        return CreatedAtAction(nameof(GetById), new { Id = saved.Id }, ToDto(saved));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<MealEntryDto>> Update(int id, MealEntryRequestDto request, CancellationToken cancellationToken)
    {
        var mealEntry = await db.MealEntries
            .Include(m => m.Class)
            .FirstOrDefaultAsync(m => m.Id == id, cancellationToken);
        if (mealEntry is null)
            return NotFound();

        mealEntry.BreakfastCount = request.BreakfastCount;
        mealEntry.LunchCount = request.LunchCount;
        mealEntry.SnackCount = request.SnackCount;

        await db.SaveChangesAsync(cancellationToken);

        return ToDto(mealEntry);
    }

    private static MealEntryDto ToDto(MealEntry m) => new (m.Id, m.ClassId, m.Class.Name, m.Month, m.Year,
    m.BreakfastCount, m.LunchCount, m.SnackCount);
}