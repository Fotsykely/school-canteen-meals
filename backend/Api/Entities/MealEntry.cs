namespace Api.Entities;

public class MealEntry
{
    // Unit prices in Ariary.
    public const int BreakfastPrice = 800;
    public const int LunchPrice = 2500;
    public const int SnackPrice = 500;
    public const int EveningSnackPrice = 600;
    
    public int Id { get; set; }

    public int ClassId { get; set; }
    public Class Class { get; set; } = null!;

    public required int Month { get; set;}
    public required int Year { get; set; }

    public int BreakfastCount { get; set; }
    public int LunchCount { get; set; }
    public int SnackCount { get; set; }
    public int EveningSnackCount { get; set; }
}