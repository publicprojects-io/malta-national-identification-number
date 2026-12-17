// ==== malta-national-identification-number
function validateCompact(s: string): ErrorKind | null {
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if (!isUpperAlnum(s)) return "Characters";
    // Seven digits plus one suffix letter make eight characters.
    if (s.length !== 8) return "Length";
    // Positions 0-6 must be digits and position 7 one of the eight registration suffix
    // letters; any other letter there is a Structure error. No check digit is applied because
    // none is published.
    const suffix = s[7] ?? "";
    return isDigits(s.slice(0, 7)) && suffix.length === 1 && "ABGHLMPZ".includes(suffix) ? null : "Structure";
}
// TESTS
test("covers worked cases", () => {
    expect(validate("0123456")).toEqual({ valid: false, error: "Length" });
    expect(validate("A123456M")).toEqual({ valid: false, error: "Structure" });
});
