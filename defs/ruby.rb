# ==== malta-national-identification-number
def validate_compact(s)
  # Only digits and upper-case letters may appear; anything else is a Characters error.
  return :characters unless is_upper_alnum(s)
  # Seven digits plus one suffix letter make eight characters.
  return :length if s.length != 8

  # Positions 0-6 must be digits and position 7 one of the eight registration suffix
  # letters; any other letter there is a Structure error. No check digit is applied because
  # none is published.
  is_digits(s[0...7]) && "ABGHLMPZ".include?(s[7]) ? nil : :structure
end
# TESTS
def test_covers_worked_cases
  assert_kind "0123456", :length
  assert_kind "A123456M", :structure
end
