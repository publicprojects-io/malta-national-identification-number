// ==== malta-national-identification-number
static E validate_compact(const char *s, size_t n) {
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if (!is_upper_alnum(s, n)) {
        return E_CHARACTERS;
    }
    // Seven digits plus one suffix letter make eight characters.
    if (n != 8) {
        return E_LENGTH;
    }
    // Positions 0-6 must be digits and position 7 one of the eight registration suffix
    // letters; any other letter there is a Structure error. No check digit is applied because
    // none is published.
    if (is_digits(s, 7) && byte_in(s[7], "ABGHLMPZ")) {
        return E_OK;
    }
    return E_STRUCTURE;
}
// TESTS
static void test_covers_worked_cases(void) {
    expect("0123456", E_LENGTH);
    expect("A123456M", E_STRUCTURE);
}
