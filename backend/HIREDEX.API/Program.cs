using HIREDEX.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new()
    {
        Title = "HIREDEX API",
        Version = "v1"
    });

    var documentationFile = $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var documentationPath = Path.Combine(AppContext.BaseDirectory, documentationFile);
    options.IncludeXmlComments(documentationPath);
});
builder.Services.AddProblemDetails();
builder.Services.AddInfrastructure(builder.Configuration);

var app = builder.Build();

app.UseExceptionHandler();

app.UseHttpsRedirection();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseAuthorization();

app.MapControllers();

app.Run();

public partial class Program
{
}
