// ==== malta-national-identification-number
private static ErrorKind validateCompact(String s) {
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if (!isUpperAlnum(s)) {
        return ErrorKind.CHARACTERS;
    }
    // Seven digits plus one suffix letter make eight characters.
    if (s.length() != 8) {
        return ErrorKind.LENGTH;
    }
    // Positions 0-6 must be digits and position 7 one of the eight registration suffix
    // letters; any other letter there is a Structure error. No check digit is applied because
    // none is published.
    return isDigits(s.substring(0, 7)) && "ABGHLMPZ".indexOf(s.charAt(7)) >= 0 ? null : ErrorKind.STRUCTURE;
}
// TESTS
@Test
void coversWorkedCases() {
    expect("0123456", ErrorKind.LENGTH);
    expect("A123456M", ErrorKind.STRUCTURE);
}
