## Steps

The input `s` is the compact form of the value (see [Normalization](format.md#normalization)).

This identifier is checked for format only: no check digit is published, so no checksum is
applied.

1. **Characters.** `is_upper_alnum(s)` must hold (non-empty, only ASCII digits and upper-case
   letters), else report `Characters`.
2. **Length.** `len(s)` must be 8, else report `Length` (`s` is ASCII after step 1).
3. **Layout.** `s[0..7]` must be digits (`is_digits`) and `s[7]` one of `A`, `B`, `G`, `H`,
   `L`, `M`, `P`, `Z`, else report `Structure`.
4. Accept.

## Pseudocode

```text
function validate_compact(s):
    if not is_upper_alnum(s):
        report Characters                                      # Characters
    if len(s) != 8:
        report Length                                          # Length
    if not (is_digits(s[..7]) and s[7] in "ABGHLMPZ"):
        report Structure                                       # Structure
    accept
```

## Notes

- The suffix letter records the place and era of registration; it is not combined with the
  digits in any check.
- Lower-case letters and non-ASCII characters are `Characters`.
