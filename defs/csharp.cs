// ==== malta-national-identification-number
private static E? ValidateCompact(string s)
{
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if (!IsUpperAlnum(s))
    {
        return E.Characters;
    }
    // Seven digits plus one suffix letter make eight characters.
    if (s.Length != 8)
    {
        return E.Length;
    }
    // Positions 0-6 must be digits and position 7 one of the eight registration suffix
    // letters; any other letter there is a Structure error. No check digit is applied because
    // none is published.
    return IsDigits(s[..7]) && "ABGHLMPZ".Contains(s[7]) ? null : E.Structure;
}
// TESTS
/// <summary>Covers worked cases.</summary>
[Fact]
public void CoversWorkedCases()
{
    Assert.Equal(E.Length, Id.Validate("0123456"));
    Assert.Equal(E.Structure, Id.Validate("A123456M"));
}
