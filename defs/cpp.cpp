// ==== malta-national-identification-number
inline std::optional<error_kind> validate_compact(std::string_view s) {
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if (!is_upper_alnum(s)) {
        return error_kind::characters;
    }
    // Seven digits plus one suffix letter make eight characters.
    if (s.size() != 8) {
        return error_kind::length;
    }
    // Positions 0-6 must be digits and position 7 one of the eight registration suffix
    // letters; any other letter there is a Structure error. No check digit is applied because
    // none is published.
    const bool suffix = one_of_str(s.substr(7, 1), {"A", "B", "G", "H", "L", "M", "P", "Z"});
    if (is_digits(s.substr(0, 7)) && suffix) {
        return std::nullopt;
    }
    return error_kind::structure;
}
// TESTS
void test_covers_worked_cases() {
    expect("0123456", error_kind::length);
    expect("A123456M", error_kind::structure);
}
