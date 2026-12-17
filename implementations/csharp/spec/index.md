# Spec: National Identification Number (Malta) — C#

- **Package**: `PublicProjects.MaltaNationalIdentificationNumber`
- **Source**: [`src/PublicProjects.MaltaNationalIdentificationNumber/MaltaNationalIdentificationNumber.cs`](../src/PublicProjects.MaltaNationalIdentificationNumber/MaltaNationalIdentificationNumber.cs)
- **Status**: implemented
- **Twin**: the Rust crate `malta-national-identification-number`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `malta-national-identification-number` components and validator; [National identification number — Malta](https://en.wikipedia.org/wiki/National_identification_number#Malta)

This file is the contract for the package and the source of truth. Where the code, the
XML documentation, the README or the tests disagree with it, this file wins: fix the other file, or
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

### `MaltaNationalIdentificationNumber.Compact(string value) : string`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; throws `ArgumentNullException` only for null.
- Idempotent: `Compact(Compact(x)) == Compact(x)`.

| Input | `compact` |
|---|---|
| `0123456M` | `0123456M` |

## Contract

### `MaltaNationalIdentificationNumber.Validate(string value) : MaltaNationalIdentificationNumberError?`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: Seven digits and a letter, one of A, B, G, H, L, M, P or Z, which records the place and era of registration. No check digit is published.
- The rules are tried in this order and the first broken is returned:

1. `MaltaNationalIdentificationNumberError.Characters`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `MaltaNationalIdentificationNumberError.Length`: too few or too many characters once separators are removed.
3. `MaltaNationalIdentificationNumberError.Structure`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `null` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `null`, `Err(Error::K)` ↔ `MaltaNationalIdentificationNumberError.K`).

- `MaltaNationalIdentificationNumber.IsValid(x)` is true exactly when `Validate(x)` is null; it is false for null.
- `MaltaNationalIdentificationNumber.Parse(x)` throws `MaltaNationalIdentificationNumberException` with `Error == e` exactly when `Validate(x) == e`; otherwise it holds `Compact(x)`.
- `MaltaNationalIdentificationNumber.TryParse(x, out id)` returns false exactly when `Parse` would throw.
- `Value` and `ToString()` give the compact form; equality and hashing compare it.
- The constructor is private; `default` holds an empty string and was never validated.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `MaltaNationalIdentificationNumberError.Characters` | `characters that cannot appear in this identifier` | yes |
| `MaltaNationalIdentificationNumberError.Length` | `the wrong number of characters` | yes |
| `MaltaNationalIdentificationNumberError.Checksum` | `the check digit or check letter does not match` | no |
| `MaltaNationalIdentificationNumberError.Date` | `an embedded date that is not a real calendar date` | no |
| `MaltaNationalIdentificationNumberError.Structure` | `a structural rule of the scheme is broken` | yes |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `0123456M` | `null` |
| `0123456` | `MaltaNationalIdentificationNumberError.Length` |
| `A123456M` | `MaltaNationalIdentificationNumberError.Structure` |
| `§123456M` | `MaltaNationalIdentificationNumberError.Characters` |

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
2. the code in `src/PublicProjects.MaltaNationalIdentificationNumber/MaltaNationalIdentificationNumber.cs`, and the Rust twin's;
3. the XML documentation and the README;
4. the tests, including the worked examples table above.

## References

- [National identification number — Malta](https://en.wikipedia.org/wiki/National_identification_number#Malta)
- Lily Design System `malta-national-identification-number-input` and `malta-national-identification-number-view` component documentation.
