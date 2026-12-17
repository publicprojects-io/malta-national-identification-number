# ==== malta-national-identification-number
def _validate_compact(s: str) -> ErrorKind | None:
    # Only digits and upper-case letters may appear; anything else is a Characters error.
    if not _is_upper_alnum(s):
        return ErrorKind.CHARACTERS
    # Seven digits plus one suffix letter make eight characters.
    if len(s) != 8:
        return ErrorKind.LENGTH
    # Positions 0-6 must be digits and position 7 one of the eight registration suffix
    # letters; any other letter there is a Structure error. No check digit is applied because
    # none is published.
    return None if _is_digits(s[:7]) and s[7] in "ABGHLMPZ" else ErrorKind.STRUCTURE
# TESTS
def test_covers_worked_cases() -> None:
    expect("0123456", ErrorKind.LENGTH)
    expect("A123456M", ErrorKind.STRUCTURE)
