// ==== malta-national-identification-number
/// The longest compact form a valid value can have.
const max_compact_length: usize = 8;

fn validateCompact(s: []const u8) ?ErrorKind {
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if (!isUpperAlnum(s)) return .characters;
    // Seven digits plus one suffix letter make eight characters.
    if (s.len != 8) return .length;
    // Positions 0-6 must be digits and position 7 one of the eight registration suffix
    // letters; any other letter there is a Structure error. No check digit is applied because
    // none is published.
    if (isDigits(s[0..7]) and byteIn(s[7], "ABGHLMPZ")) return null;
    return .structure;
}
// TESTS
test "covers_worked_cases" {
    try expect("0123456", .length);
    try expect("A123456M", .structure);
}
