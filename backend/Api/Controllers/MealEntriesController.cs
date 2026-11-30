using System.ComponentModel.DataAnnotations;
using Api.Data;
using Api.Dtos;
using Api.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("api/meal-entries")]
public class MealEntriesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<MealEntryDto>>> GetAll([FromQuery]int? classId, 
        [FromQuery]int? year,
        [FromQuery] [Range(1, 12, ErrorMessage ="Le mois doit être compris entr 1 à 12")] int? month,
        [FromQuery]bool desc = true,
        CancellationToken cancellationToken = default)
    {
        var query = db.MealEntries.AsQueryable();
        if(classId is not null) query = query.Where(m => m.ClassId == classId);
        if(year is not null) query = query.Where(m => m.Year == year);
        if(month is not null) query = query.Where(m => m.Month == month); 
        var ordered = desc 
            ? query.OrderByDescending(m => m.Year).ThenByDescending(m => m.Month)
            : query.OrderBy(m => m.Year).ThenBy(m => m.Month);
        

        return await ordered
            .ThenBy(m => m.ClassId)
            .Select(m => new MealEntryDto(m.Id, m.ClassId, m.Class.Name, m.Month, m.Year, m.BreakfastCount, m.LunchCount, m.SnackCount, m.EveningSnackCount))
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

    // Yearly result: for each of the six classes, the three totals and the amount in Ariary,
    // plus a totals row. A class without entries appears with zeros.
    [HttpGet("summary")]
    public async Task<ActionResult<MealSummaryDto>> GetSummary(
        [BindRequired, Range(2000, 2050, ErrorMessage = "L'année doit être comprise entre 2000 et 2050.")] int year,
        CancellationToken cancellationToken)
    {
        var classes = await db.Classes.OrderBy(c => c.Id).ToListAsync(cancellationToken);

        var sums = await db.MealEntries
            .Where(m => m.Year == year)
            .GroupBy(m => m.ClassId)
            .Select(g => new
            {
                ClassId = g.Key,
                Breakfast = g.Sum(m => (long)m.BreakfastCount),
                Lunch = g.Sum(m => (long)m.LunchCount),
                Snack = g.Sum(m => (long)m.SnackCount),
                EveningSnack = g.Sum(m => (long)m.EveningSnackCount)
            })
            .ToDictionaryAsync(s => s.ClassId, cancellationToken);

        var rows = classes.Select(c =>
        {
            sums.TryGetValue(c.Id, out var s);
            return ToSummaryRow(c.Id, c.Name, s?.Breakfast ?? 0, s?.Lunch ?? 0, s?.Snack ?? 0, s?.EveningSnack ?? 0);
        }).ToList();

        var totals = ToSummaryRow(0, "Total",
            rows.Sum(r => r.BreakfastCount), rows.Sum(r => r.LunchCount), rows.Sum(r => r.SnackCount), 
            rows.Sum(r => r.EveningSnackCount));

        return new MealSummaryDto(year, rows, totals);
    }

    [HttpGet("ranking")]
    public async Task<ActionResult<List<ClassRankingRowDto>>> Getranking(
        [BindRequired, Range(2000, 2050, ErrorMessage = "L'année doit être comprise entre 2000 et 2050.")] int year,
        [Range(1, int.MaxValue, ErrorMessage = "Le top doit être supérieur ou égal à 1.")] int? top,
        CancellationToken cancellationToken = default)
    {
        var classes = await db.Classes.OrderBy(c => c.Id).ToListAsync(cancellationToken);

        // Un total par classe : GroupBy + Sum, puis un dictionnaire ClassId -> total.
        var sums = await db.MealEntries
            .Where(m => m.Year == year)
            .GroupBy(m => m.ClassId)
            .Select(g => new { ClassId = g.Key, Lunch = g.Sum(m => (long)m.LunchCount) })
            .ToDictionaryAsync(s => s.ClassId, s => s.Lunch, cancellationToken);

        IEnumerable<ClassRankingRowDto> rows = classes
            .Select(c => new ClassRankingRowDto(c.Id, c.Name, sums.GetValueOrDefault(c.Id)))
            .OrderByDescending(r => r.LunchTotal)
            .ThenBy(r => r.ClassName);

        if (top is not null) rows = rows.Take(top.Value);

        return rows.ToList();
    }

    [HttpGet("monthly")]
    public async Task<ActionResult<List<MonthlyRowDto>>> GetMonthly(
        [BindRequired, FromQuery]int classId,
        [Range(2000, 2050, ErrorMessage ="L'année doit être comprise entre 2000 et 2050.")]
        [BindRequired, FromQuery]int year,
        CancellationToken cancellationToken
    )
    {
        if (!await db.Classes.AnyAsync(c => c.Id == classId, cancellationToken))
        {
            return NotFound();
        }

        var sums = await db.MealEntries
        .Where(m => m.ClassId == classId && m.Year==year)
        .GroupBy(m => m.Month)
        .Select(g => new
        {
            Month = g.Key,
            breakfast = g.Sum(m => (long)m.BreakfastCount),
            lunch = g.Sum(m => (long)m.LunchCount),
            snack = g.Sum(m => (long)m.SnackCount),
            evSnack = g.Sum(m => (long)m.EveningSnackCount)
        }).ToDictionaryAsync(s => s.Month, cancellationToken);

        return Enumerable.Range(1, 12)
            .Select(month =>
            {
                sums.TryGetValue(month, out var s);       // s = le paquet du mois, ou null

                var breakfast = s?.breakfast ?? 0;        // 0 si le mois n'a aucune saisie
                var lunch = s?.lunch ?? 0;
                var snack = s?.snack ?? 0;
                var evSnack = s?.evSnack ?? 0;

                var meals = (breakfast+lunch+snack+evSnack);                          // le nombre total de repas
                var amount = (breakfast*MealEntry.BreakfastPrice + lunch * MealEntry.LunchPrice
                    + snack * MealEntry.SnackPrice + evSnack * MealEntry.EveningSnackPrice 
                );  // chaque nombre × son prix

                return new MonthlyRowDto(month, meals, amount);
            })
            .ToList();
    }

    // An entry already exists for the same class, month and year: 409 unless replace=true,
    // in which case its three counts are overwritten.
    [HttpPost]
    public async Task<ActionResult<MealEntryDto>> Create(
        MealEntryRequestDto request, [FromQuery] bool replace, CancellationToken cancellationToken)
    {
        if (!await db.Classes.AnyAsync(c => c.Id == request.ClassId, cancellationToken))
        {
            ModelState.AddModelError(nameof(request.ClassId), "La classe est inconnue.");
            return ValidationProblem(ModelState);
        }

        var existing = await db.MealEntries.FirstOrDefaultAsync(
            m => m.ClassId == request.ClassId && m.Month == request.Month && m.Year == request.Year,
            cancellationToken);

        if (existing is not null)
        {
            if (!replace)
                return DuplicateEntry();

            existing.BreakfastCount = request.BreakfastCount;
            existing.LunchCount = request.LunchCount;
            existing.SnackCount = request.SnackCount;
            existing.EveningSnackCount = request.EveningSnackCount;
            await db.SaveChangesAsync(cancellationToken);

            return await LoadDtoAsync(existing.Id, cancellationToken);
        }

        var mealEntry = new MealEntry
        {
            ClassId = request.ClassId,
            Month = request.Month,
            Year = request.Year,
            BreakfastCount = request.BreakfastCount,
            LunchCount = request.LunchCount,
            SnackCount = request.SnackCount,
            EveningSnackCount = request.EveningSnackCount,
        };
        db.MealEntries.Add(mealEntry);

        try
        {
            await db.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException)
        {
            // Another request created the same entry between our check and the insert (unique index).
            return DuplicateEntry();
        }

        return CreatedAtAction(nameof(GetById), new { id = mealEntry.Id }, await LoadDtoAsync(mealEntry.Id, cancellationToken));
    }

    // Copies an entry to another month and year: same class, same counts. The copied entry does not change.
    // 404 when it does not exist, 409 when the class already has an entry for the new period.
    [HttpPost("{id:int}/duplicate")]
    public async Task<ActionResult<MealEntryDto>> Duplicate(
        int id, DuplicateEntryRequestDto request, CancellationToken cancellationToken)
    {
        var source = await db.MealEntries.FirstOrDefaultAsync(m => m.Id == id, cancellationToken);
        if (source is null)
            return NotFound();

        var alreadyExists = await db.MealEntries.AnyAsync(
            m => m.ClassId == source.ClassId && m.Month == request.Month && m.Year == request.Year,
            cancellationToken);
        if (alreadyExists)
            return DuplicateEntry();

        // No Id here: the database gives the copy its own.
        var copy = new MealEntry
        {
            ClassId = source.ClassId,
            Month = request.Month,
            Year = request.Year,
            BreakfastCount = source.BreakfastCount,
            LunchCount = source.LunchCount,
            SnackCount = source.SnackCount,
            EveningSnackCount = source.EveningSnackCount,
        };
        db.MealEntries.Add(copy);

        try
        {
            await db.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException)
        {
            // Another request created the same entry between our check and the insert (unique index).
            return DuplicateEntry();
        }

        return CreatedAtAction(nameof(GetById), new { id = copy.Id }, await LoadDtoAsync(copy.Id, cancellationToken));
    }

    // Moves an entry to another month and year: only its period changes.
    // 404 when it does not exist, 409 when another entry of the same class already has that period.
    [HttpPatch("{id:int}/period")]
    public async Task<ActionResult<MealEntryDto>> UpdatePeriod(
        int id, UpdatePeriodRequestDto request, CancellationToken cancellationToken)
    {
        var mealEntry = await db.MealEntries
            .Include(m => m.Class)
            .FirstOrDefaultAsync(m => m.Id == id, cancellationToken);
        if (mealEntry is null)
            return NotFound();

        // The entry itself is excluded (m.Id != id): asking for its current period is not a conflict.
        var periodTaken = await db.MealEntries.AnyAsync(
            m => m.Id != id && m.ClassId == mealEntry.ClassId && m.Month == request.Month && m.Year == request.Year,
            cancellationToken);
        if (periodTaken)
            return DuplicateEntry();

        // The entry was read by EF Core, so it is tracked: changing it is enough, no Add.
        mealEntry.Month = request.Month;
        mealEntry.Year = request.Year;

        try
        {
            await db.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException)
        {
            // Another request took the period between our check and the update (unique index).
            return DuplicateEntry();
        }

        return ToDto(mealEntry);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<MealEntryDto>> Update(int id, MealEntryUpdateDto request, CancellationToken cancellationToken)
    {
        var mealEntry = await db.MealEntries
            .Include(m => m.Class)
            .FirstOrDefaultAsync(m => m.Id == id, cancellationToken);
        if (mealEntry is null)
            return NotFound();

        mealEntry.BreakfastCount = request.BreakfastCount;
        mealEntry.LunchCount = request.LunchCount;
        mealEntry.SnackCount = request.SnackCount;
        mealEntry.EveningSnackCount = request.EveningSnackCount;
        await db.SaveChangesAsync(cancellationToken);

        return ToDto(mealEntry);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        var deletedRows = await db.MealEntries.Where(m => m.Id == id).ExecuteDeleteAsync(cancellationToken);
        return deletedRows == 0 ? NotFound() : NoContent();
    }

    private ConflictObjectResult DuplicateEntry() => Conflict(new ProblemDetails
    {
        Status = StatusCodes.Status409Conflict,
        Title = "Une saisie existe déjà pour cette classe, ce mois et cette année.",
    });

    // Reloads an entry with its class: a freshly saved entity has no Class loaded.
    private async Task<MealEntryDto> LoadDtoAsync(int id, CancellationToken cancellationToken)
    {
        var mealEntry = await db.MealEntries
            .Include(m => m.Class)
            .FirstAsync(m => m.Id == id, cancellationToken);
        return ToDto(mealEntry);
    }

    private static MealEntryDto ToDto(MealEntry m) => new(
        m.Id, m.ClassId, m.Class.Name, m.Month, m.Year, m.BreakfastCount, m.LunchCount, m.SnackCount, m.EveningSnackCount);

    private static MealSummaryRowDto ToSummaryRow(int classId, string name, long breakfast, long lunch, long snack, long eveningSnack) => new(
        classId, name, breakfast, lunch, snack, eveningSnack,
        breakfast * MealEntry.BreakfastPrice + lunch * MealEntry.LunchPrice + snack * MealEntry.SnackPrice + MealEntry.EveningSnackPrice * eveningSnack);

    private static ClassRankingRowDto ClassRankingDto(int classId, string className, long total) => new(classId, className, total);
}
