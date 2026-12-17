// ==== malta-national-identification-number
func validateCompact(s string) ErrorKind {
	// Only digits and upper-case letters may appear; anything else is a Characters error.
	if !isUpperAlnum(s) {
		return Characters
	}
	// Seven digits plus one suffix letter make eight characters.
	if len(s) != 8 {
		return Length
	}
	// Positions 0-6 must be digits and position 7 one of the eight registration suffix
	// letters; any other letter there is a Structure error. No check digit is applied because
	// none is published.
	suffix := false
	switch s[7] {
	case 'A', 'B', 'G', 'H', 'L', 'M', 'P', 'Z':
		suffix = true
	}
	if isDigits(s[:7]) && suffix {
		return none
	}
	return Structure
}
// TESTS
func TestCoversWorkedCases(t *testing.T) {
	expect(t, "0123456", Length)
	expect(t, "A123456M", Structure)
}
