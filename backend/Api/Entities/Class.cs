namespace Api.Entities;

public class Class
{
    public const int NameMinLength = 2;
    public const int NameMaxLength = 10;

    public int Id { get; set; }
    public required string Name { get; set; }
}
