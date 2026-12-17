# malta-national-identification-number-with-python

Validate the **National Identification Number** of **Malta** — Numru tal-Identità (Malta) — in Python.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Python twin of the Rust crate [`malta-national-identification-number`](https://github.com/publicprojects-io/malta-national-identification-number/tree/main/implementations/rust): same rules, same results.

## Introduction

Eight characters: seven digits and a trailing letter (M, G, A, P, L, H, B, or Z). The letter encodes the geographic origin and registration context: A foreigner with eRes Card; B Maltese births registered in the 1800s; G Gozitan births registered in the 1900s; H Gozitan births registered in the 2000s; L Maltese births registered in the 2000s; M Maltese births registered in the 1900s; P Maltese citizens registered without an original birth certificate from their country of birth; Z Gozitan births registered in the 1800s.

**Where to find it:** Maltese national identity card (Karta tal-Identità) issued by Identity Malta.

| | |
|---|---|
| Country | Malta, ISO 3166 code `MT` |
| Identifier | National Identification Number |
| Native name | Numru tal-Identità |
| Check digit | none published; format rules only |

People mistype identifiers. A check digit, where the scheme has one, catches most single-digit
mistakes and swapped neighbours; format and date rules catch much of the rest. Validating at
the point of entry turns a silent data-quality problem into an immediate, specific message.

Validation is not verification. A valid value is well formed; only the issuing authority can say
whether it was issued, and to whom.

## Installation

```sh
pip install publicprojects-malta-national-identification-number
```

The package needs Python 3.10 or later and has no dependencies. Import it as `publicprojects_malta_national_identification_number`; it ships type information (`py.typed`), so mypy and other type checkers see its full API.

## Quick start

```python
from publicprojects_malta_national_identification_number import ErrorKind, is_valid, validate

# A well-formed value passes.
validate("0123456M")  # None
is_valid("0123456M")  # True

# A malformed value fails with the rule it broke.
validate("§123456M") is ErrorKind.CHARACTERS  # True
```

## Tutorial

### 1. Validate what the user typed

```python
from publicprojects_malta_national_identification_number import is_valid, validate

typed = "0123456M"
if validate(typed) is None:
    # Accept the value.
    pass
assert is_valid(typed)
```

### 2. Tell the user what is wrong

```python
from publicprojects_malta_national_identification_number import ErrorKind, validate

messages = {
    ErrorKind.CHARACTERS: "This number contains characters that are not allowed.",
    ErrorKind.LENGTH: "This number has the wrong number of characters.",
    ErrorKind.CHECKSUM: "This number looks mistyped: its check digit does not match.",
    ErrorKind.DATE: "The date of birth in this number is not a real date.",
    ErrorKind.STRUCTURE: "This number does not follow the issuing rules.",
}

error = validate("§123456M")
assert error is not None
assert messages[error] == "This number contains characters that are not allowed."
```

### 3. Keep the validated value

```python
from publicprojects_malta_national_identification_number import MaltaNationalIdentificationNumber

number = MaltaNationalIdentificationNumber.parse("0123456M")
assert number.value == "0123456M"
assert str(number) == "0123456M"
assert f"stored {len(number.value)} characters" == "stored 8 characters"
```

### 4. Normalize before storing

```python
from publicprojects_malta_national_identification_number import compact

assert compact("0123456M") == "0123456M"
```

### 5. Check many values at once

```python
from publicprojects_malta_national_identification_number import is_valid, validate

inputs = ["0123456M", "§123456M", ""]
accepted = [value for value in inputs if is_valid(value)]
assert accepted == ["0123456M"]

problems = sum(1 for value in inputs if validate(value) is not None)
assert problems == 2
```

### 6. Catch an invalid value

```python
from publicprojects_malta_national_identification_number import (
    ErrorKind,
    IdentifierError,
    MaltaNationalIdentificationNumber,
)

try:
    MaltaNationalIdentificationNumber.parse("§123456M")
except IdentifierError as error:
    assert error.kind is ErrorKind.CHARACTERS
    assert str(error) == ErrorKind.CHARACTERS.description
else:
    raise AssertionError("expected IdentifierError")

assert MaltaNationalIdentificationNumber.try_parse("§123456M") is None
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `0123456M` | `None` |
| `0123456` | `ErrorKind.LENGTH` |
| `A123456M` | `ErrorKind.STRUCTURE` |
| `§123456M` | `ErrorKind.CHARACTERS` |

## Format

8 characters: 7 digits and a letter (A, B, G, H, L, M, P, or Z) that encodes geographic origin and registration era.

## Validation rules

Seven digits and a letter, one of A, B, G, H, L, M, P or Z, which records the place and era of registration. No check digit is published.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `ErrorKind.CHARACTERS` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§123456M` |
| `ErrorKind.LENGTH` | too few or too many characters once separators are removed | `0123456` |
| `ErrorKind.STRUCTURE` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `A123456M` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `validate(value: str) -> ErrorKind | None` | Check a value; on failure, name the rule it broke. |
| `is_valid(value: str) -> bool` | Check a value when only yes or no matters. |
| `compact(value: str) -> str` | The normalized form that is validated and stored. |
| `MaltaNationalIdentificationNumber` | A validated, immutable value: `MaltaNationalIdentificationNumber(value)` or `MaltaNationalIdentificationNumber.parse(value)` (raise `IdentifierError`), `MaltaNationalIdentificationNumber.try_parse(value)` (returns `None`), `.value`, `str()`; equality, hashing and ordering use the compact form. |
| `ErrorKind` | Enum `CHARACTERS`, `LENGTH`, `CHECKSUM`, `DATE`, `STRUCTURE`; `.description` gives a fixed description. |
| `IdentifierError` | Raised by `parse`; `.kind` names the rule. Subclass of `ValueError`. |

A value that is not a `str` is a programming error, not invalid data: every function raises `TypeError` for it. Full documentation is in the docstrings (`help(publicprojects_malta_national_identification_number)`).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the docstrings and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Fully typed (`mypy --strict`), `ruff` clean; ASCII-only character tests (never `str.isdigit`, which accepts other scripts), as the Rust crate's byte tests.
- **Same as Rust.** Results match the Rust crate `malta-national-identification-number` for every input.

## Privacy and security

A national identifier is personal data, and in many countries a sensitive one. Validate it where
it is entered; store it only where it is needed; keep it out of logs, URLs, analytics and error
messages. This package never logs, stores or transmits anything, and its errors carry no part
of the input.

## Limitations

- A valid value is well formed, not necessarily issued, current or belonging to the person who
  presents it. Only the issuing authority can confirm that.
- Only published rules are applied. This scheme publishes no check-digit algorithm, so format rules are all that can be checked.
- Rules follow the scheme as documented in the references below; issuing practice can change.

## Development

```sh
pytest                  # unit tests, worked examples and the README examples
mypy                    # strict type check of src and tests
ruff check && ruff format --check
```

## References

- [National identification number — Malta](https://en.wikipedia.org/wiki/National_identification_number#Malta)
- [Specification](spec/index.md)
- Lily Design System `malta-national-identification-number-input` and `malta-national-identification-number-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
