using System.ComponentModel.DataAnnotations;

namespace Api.Dtos;

// Request body for POST: a new entry for one class, one month and one year.
public class MealEntryRequestDto
{
    public int ClassId { get; set; }

    [Range(1, 12, ErrorMessage = "Le mois doit être compris entre 1 et 12.")]
    public int Month { get; set; }

    [Range(2000, 2050, ErrorMessage = "L'année doit être comprise entre 2000 et 2050.")]
    public int Year { get; set; }

    [Range(0, int.MaxValue, ErrorMessage = "Le nombre de petits-déjeuners doit être positif ou nul.")]
    public int BreakfastCount { get; set; }

    [Range(0, int.MaxValue, ErrorMessage = "Le nombre de déjeuners doit être positif ou nul.")]
    public int LunchCount { get; set; }

    [Range(0, int.MaxValue, ErrorMessage = "Le nombre de goûters doit être positif ou nul.")]
    public int SnackCount { get; set; }
    
    [Range(0, int.MaxValue, ErrorMessage = "Le nombre de goûters du soir doit être positif ou nul.")]
    public int EveningSnackCount { get; set; }
}

// Request body to copy an entry: only the new period. The class and the counts come from the copied entry.
public class DuplicateEntryRequestDto
{
    [Range(1, 12, ErrorMessage = "Le mois doit être compris entre 1 et 12.")]
    public int Month { get; set; }

    [Range(2000, 2050, ErrorMessage = "L'année doit être comprise entre 2000 et 2050.")]
    public int Year { get; set; }
}

// Request body to move an entry to another period.
public class UpdatePeriodRequestDto
{
    [Range(1, 12, ErrorMessage = "Le mois doit être compris entre 1 et 12.")]
    public int Month { get; set; }

    [Range(2000, 2050, ErrorMessage = "L'année doit être comprise entre 2000 et 2050.")]
    public int Year { get; set; }
}

// Request body for PUT: only the three counts can change. Class, month and year identify the entry.
public class MealEntryUpdateDto
{
    [Range(0, int.MaxValue, ErrorMessage = "Le nombre de petits-déjeuners doit être positif ou nul.")]
    public int BreakfastCount { get; set; }

    [Range(0, int.MaxValue, ErrorMessage = "Le nombre de déjeuners doit être positif ou nul.")]
    public int LunchCount { get; set; }

    [Range(0, int.MaxValue, ErrorMessage = "Le nombre de goûters doit être positif ou nul.")]
    public int SnackCount { get; set; }

    [Range(0, int.MaxValue, ErrorMessage = "Le nombre de goûters du soir doit être positif ou nul.")]
    public int EveningSnackCount { get; set; }
}

// Response for a single entry, also used for the list.
public record MealEntryDto(
    int Id, int ClassId, string ClassName, int Month, int Year,
    int BreakfastCount, int LunchCount, int SnackCount, int EveningSnackCount);

public record ClassDto(int Id, string Name);

// One row of the yearly result. Counts and amounts are long: summing many int counts can overflow an int.
public record MealSummaryRowDto(
    int ClassId, string ClassName,
    long BreakfastCount, long LunchCount, long SnackCount, long EveningSnackCount, long TotalAmount);

public record ClassRankingRowDto(int ClassId, string ClassName, long LunchTotal);

// The yearly result: one row per class (all six, even without entries) and the totals row.
public record MealSummaryDto(int Year, List<MealSummaryRowDto> Rows, MealSummaryRowDto Totals);

public record MonthlyRowDto(int month, long meals,long amount);
