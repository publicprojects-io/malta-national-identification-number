# Spec: National Identification Number (Malta) — C

- **Package**: `malta-national-identification-number-with-c`
- **Source**: [`src/malta_national_identification_number.c`](../src/malta_national_identification_number.c)
- **Status**: implemented
- **Twin**: the Rust crate `malta-national-identification-number`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `malta-national-identification-number` components and validator; [National identification number — Malta](https://en.wikipedia.org/wiki/National_identification_number#Malta)

This file is the contract for the package and the source of truth. Where the code, the
Doxygen comments, the README or the tests disagree with it, this file wins: fix the other file, or
change this spec on purpose and bring the others, and the Rust twin, into line in the same change.

## Identifier

| | |
|---|---|
| Country | Malta |
| ISO 3166 code | `MT` |
| Identifier | National Identification Number |
| Native name | Numru tal-Identità |
| Check digit | none published |

Eight characters: seven digits and a trailing letter (M, G, A, P, L, H, B, or Z). The letter encodes the geographic origin and registration context: A foreigner with eRes Card; B Maltese births registered in the 1800s; G Gozitan births registered in the 1900s; H Gozitan births registered in the 2000s; L Maltese births registered in the 2000s; M Maltese births registered in the 1900s; P Maltese citizens registered without an original birth certificate from their country of birth; Z Gozitan births registered in the 1800s.

Where a person finds it: Maltese national identity card (Karta tal-Identità) issued by Identity Malta.

## Format

8 characters: 7 digits and a letter (A, B, G, H, L, M, P, or Z) that encodes geographic origin and registration era.

## Normalization

### `size_t malta_national_identification_number_compact(const char *value, char *out, size_t out_size)`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; `NULL` compacts to the empty string; returns the full length and writes at most `out_size` bytes, NUL included.
- Idempotent: `compact(compact(x)) == compact(x)`.

| Input | `compact` |
|---|---|
| `0123456M` | `0123456M` |

## Contract

### `malta_national_identification_number_result malta_national_identification_number_validate(const char *value)`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: Seven digits and a letter, one of A, B, G, H, L, M, P or Z, which records the place and era of registration. No check digit is published.
- The rules are tried in this order and the first broken is returned:

1. `MALTA_NATIONAL_IDENTIFICATION_NUMBER_CHARACTERS`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `MALTA_NATIONAL_IDENTIFICATION_NUMBER_LENGTH`: too few or too many characters once separators are removed.
3. `MALTA_NATIONAL_IDENTIFICATION_NUMBER_STRUCTURE`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `MALTA_NATIONAL_IDENTIFICATION_NUMBER_OK` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `MALTA_NATIONAL_IDENTIFICATION_NUMBER_OK`, `Err(Error::K)` ↔ `MALTA_NATIONAL_IDENTIFICATION_NUMBER_K`).

- `malta_national_identification_number_validate` returns `MALTA_NATIONAL_IDENTIFICATION_NUMBER_OK` (zero) or exactly one of the five error kinds; `NULL` gives `MALTA_NATIONAL_IDENTIFICATION_NUMBER_CHARACTERS`.
- `malta_national_identification_number_is_valid(x)` is true exactly when `malta_national_identification_number_validate(x)` is `MALTA_NATIONAL_IDENTIFICATION_NUMBER_OK`.
- `malta_national_identification_number_compact(x, out, size)` returns the length of the compact form and, when `out` is not `NULL` and `size` is not zero, writes as much of it as fits followed by a NUL (as `snprintf` does); `out` may be `NULL` (then nothing is written).
- `malta_national_identification_number_parse(x, &v)` returns what `malta_national_identification_number_validate(x)` returns; on `MALTA_NATIONAL_IDENTIFICATION_NUMBER_OK`, `v.compact` holds the compact form, otherwise the empty string.
- `malta_national_identification_number_describe(k)` returns the fixed description of `k`, the same text as the Rust crate's `Display`.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `MALTA_NATIONAL_IDENTIFICATION_NUMBER_CHARACTERS` | `characters that cannot appear in this identifier` | yes |
| `MALTA_NATIONAL_IDENTIFICATION_NUMBER_LENGTH` | `the wrong number of characters` | yes |
| `MALTA_NATIONAL_IDENTIFICATION_NUMBER_CHECKSUM` | `the check digit or check letter does not match` | no |
| `MALTA_NATIONAL_IDENTIFICATION_NUMBER_DATE` | `an embedded date that is not a real calendar date` | no |
| `MALTA_NATIONAL_IDENTIFICATION_NUMBER_STRUCTURE` | `a structural rule of the scheme is broken` | yes |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `0123456M` | `MALTA_NATIONAL_IDENTIFICATION_NUMBER_OK` |
| `0123456` | `MALTA_NATIONAL_IDENTIFICATION_NUMBER_LENGTH` |
| `A123456M` | `MALTA_NATIONAL_IDENTIFICATION_NUMBER_STRUCTURE` |
| `§123456M` | `MALTA_NATIONAL_IDENTIFICATION_NUMBER_CHARACTERS` |

## Invariants

- Pure: no I/O, no global state, no locale; the same input always gives the same result.
- Total: no string makes validation fail with anything other than an error kind, including empty
  strings, multi-byte characters at any position and strings of any length.
- No runtime dependencies, no code shared with other packages.
- Errors never echo the input.

## Out of scope

- Whether the identifier was issued, is current, or belongs to a particular person.
- Formatting an identifier for display with separators.
- Other identifiers issued by the same authority with a different shape.

## Change workflow

A change to a rule, a signature or an error condition updates, together and in the same change:

1. this file, and the Rust twin's spec;
2. the code in `src/malta_national_identification_number.c`, and the Rust twin's;
3. the Doxygen comments and the README;
4. the tests, including the worked examples table above.

## References

- [National identification number — Malta](https://en.wikipedia.org/wiki/National_identification_number#Malta)
- Lily Design System `malta-national-identification-number-input` and `malta-national-identification-number-view` component documentation.
