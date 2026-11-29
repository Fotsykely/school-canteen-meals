using Api.Data;
using Api.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("api/classes")]
public class ClassesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<ClassDto>>> GetAll(CancellationToken cancellationToken)
    {
        return await db.Classes
            .OrderBy(c => c.Id)
            .Select(c => new ClassDto(c.Id, c.Name))
            .ToListAsync(cancellationToken);
    }
}
