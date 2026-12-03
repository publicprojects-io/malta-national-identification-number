// The README's code examples, run as tests so that the README cannot drift from the code.
// Generated from the same snippets as the README.
using System.Linq;
using Xunit;

namespace PublicProjects.Tests;

public class MaltaNationalIdentificationNumberReadmeTests
{
    /// <summary>README: 1. Validate what the user typed</summary>
    [Fact]
    public void Tutorial1()
    {
        var typed = "0123456M";
        if (MaltaNationalIdentificationNumber.Validate(typed) is null)
        {
            // Accept the value.
        }
        Assert.True(MaltaNationalIdentificationNumber.IsValid(typed));
    }

    /// <summary>README: 2. Tell the user what is wrong</summary>
    [Fact]
    public void Tutorial2()
    {
        static string Message(MaltaNationalIdentificationNumberError error) => error switch
        {
                MaltaNationalIdentificationNumberError.Characters => "This number contains characters that are not allowed.",
                MaltaNationalIdentificationNumberError.Length => "This number has the wrong number of characters.",
                MaltaNationalIdentificationNumberError.Checksum => "This number looks mistyped: its check digit does not match.",
                MaltaNationalIdentificationNumberError.Date => "The date of birth in this number is not a real date.",
                MaltaNationalIdentificationNumberError.Structure => "This number does not follow the issuing rules.",
            _ => "This number is not valid.",
        };

        var error = MaltaNationalIdentificationNumber.Validate("\u00a7123456M");
        Assert.Equal("This number contains characters that are not allowed.", error is { } e ? Message(e) : "");
    }

    /// <summary>README: 3. Keep the validated value</summary>
    [Fact]
    public void Tutorial3()
    {
        static string Record(MaltaNationalIdentificationNumber id) => $"stored {id.Value.Length} characters";

        var id = MaltaNationalIdentificationNumber.Parse("0123456M");
        Assert.Equal("0123456M", id.Value);
        Assert.Equal("stored 8 characters", Record(id));
    }

    /// <summary>README: 4. Normalize before storing</summary>
    [Fact]
    public void Tutorial4()
    {
        Assert.Equal("0123456M", MaltaNationalIdentificationNumber.Compact("0123456M"));
    }

    /// <summary>README: 5. Check many values at once</summary>
    [Fact]
    public void Tutorial5()
    {
        string[] inputs = ["0123456M", "\u00a7123456M", ""];
        var accepted = inputs.Where(MaltaNationalIdentificationNumber.IsValid).ToArray();
        Assert.Equal(new[] { "0123456M" }, accepted);

        var problems = inputs.Select(MaltaNationalIdentificationNumber.Validate).Where(error => error is not null).ToArray();
        Assert.Equal(2, problems.Length);
    }

    /// <summary>README: 6. Catch an invalid value</summary>
    [Fact]
    public void Tutorial6()
    {
        var thrown = Assert.Throws<MaltaNationalIdentificationNumberException>(() => MaltaNationalIdentificationNumber.Parse("\u00a7123456M"));
        Assert.Equal(MaltaNationalIdentificationNumberError.Characters, thrown.Error);
        Assert.False(MaltaNationalIdentificationNumber.TryParse("\u00a7123456M", out _));
    }
}
