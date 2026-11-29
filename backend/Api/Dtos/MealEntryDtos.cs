using System.ComponentModel.DataAnnotations;

namespace Api.Dtos;

public class MealEntryRequestDto
{
    public int ClassId { get; set; }

    [Range(1, 12, ErrorMessage = "Le Mois doit être compris entre 1 et 12")]
    public int Month{ get; set; }

    [Range(2000, 2050, ErrorMessage = "L'année doit être compris entre 2000 et 2050")]
    public int Year{ get; set; }

    [Range(0, int.MaxValue, ErrorMessage = "Le nombre de petits-déjeuner doit être positif ou nul")]
    public int BreakfastCount { get; set; }

    [Range(0, int.MaxValue, ErrorMessage = "Le nombre de déjeuners doit être positif ou nul.")]
    public int LunchCount { get; set; }

    [Range(0, int.MaxValue, ErrorMessage = "Le nombre de goûters doit être positif ou nul.")]
    public int SnackCount { get; set; }
}

public record MealEntryDto(int Id, int ClassId, string ClassName, int Month, int Year, int BreakfastCount, 
int LunchCount, int SnackCount);
