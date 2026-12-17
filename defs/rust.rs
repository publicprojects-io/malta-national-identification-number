// ==== malta-national-identification-number
// EXAMPLE: "0123456M"
/// Seven digits and a letter, one of A, B, G, H, L, M, P or Z, which records the place and era
/// of registration. No check digit is published.
fn validate_compact(s: &str) -> Result<(), E> {
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if !is_upper_alnum(s) {
        return Err(E::Characters);
    }
    // Seven digits plus one suffix letter make eight characters.
    if s.len() != 8 {
        return Err(E::Length);
    }
    // Positions 0-6 must be digits and position 7 one of the eight registration suffix
    // letters; any other letter there is a Structure error. No check digit is applied because
    // none is published.
    if is_digits(&s[..7]) && b"ABGHLMPZ".contains(&s.as_bytes()[7]) { Ok(()) } else { Err(E::Structure) }
}
// TESTS
#[test]
fn covers_worked_cases() {
    assert_eq!(validate("0123456"), Err(E::Length));
    assert_eq!(validate("A123456M"), Err(E::Structure));
}
