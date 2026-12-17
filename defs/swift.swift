// ==== malta-national-identification-number
private func validateCompact(_ s: [UInt8]) -> ErrorKind? {
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if !isUpperAlnum(s) {
        return .characters
    }
    // Seven digits plus one suffix letter make eight characters.
    if s.count != 8 {
        return .length
    }
    // Positions 0-6 must be digits and position 7 one of the eight registration suffix
    // letters; any other letter there is a Structure error. No check digit is applied because
    // none is published.
    if isDigits(s[0..<7]) && Array("ABGHLMPZ".utf8).contains(s[7]) {
        return nil
    }
    return .structure
}
// TESTS
func testCoversWorkedCases() {
    expect("0123456", .length)
    expect("A123456M", .structure)
}
