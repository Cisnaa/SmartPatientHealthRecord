using Microsoft.AspNetCore.Mvc;

namespace SmartPatientHealthRecord.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TestController : ControllerBase
    {
        [HttpGet]
        public IActionResult Get()
        {
            return Ok(new
            {
                message = "Frontend connected to Smart Patient Health Record API"
            });
        }
    }
}