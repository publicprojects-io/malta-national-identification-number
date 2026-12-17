// ==== malta-national-identification-number
private static function validateCompact(string $s): ?ErrorKind
{
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if (!self::isUpperAlnum($s)) {
        return ErrorKind::Characters;
    }
    // Seven digits plus one suffix letter make eight characters.
    if (strlen($s) !== 8) {
        return ErrorKind::Length;
    }
    // Positions 0-6 must be digits and position 7 one of the eight registration suffix
    // letters; any other letter there is a Structure error. No check digit is applied because
    // none is published.
    return self::isDigits(substr($s, 0, 7)) && str_contains('ABGHLMPZ', $s[7]) ? null : ErrorKind::Structure;
}
// TESTS
public function testCoversWorkedCases(): void
{
    $this->expect('0123456', ErrorKind::Length);
    $this->expect('A123456M', ErrorKind::Structure);
}
