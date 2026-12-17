# PublicProjects.MaltaNationalIdentificationNumber

Validate the **National Identification Number** of **Malta** — Numru tal-Identità (Malta) — in C#.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The C# twin of the Rust crate [`malta-national-identification-number`](https://github.com/publicprojects-io/malta-national-identification-number/tree/main/implementations/rust): same rules, same results.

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
dotnet add package PublicProjects.MaltaNationalIdentificationNumber
```

The package targets .NET 8 or later. Everything is in the `PublicProjects` namespace, under names unique to this identifier, so it can be used alongside the other identifier packages of this family.

## Quick start

```csharp
using PublicProjects;

// A well-formed value passes.
MaltaNationalIdentificationNumber.Validate("0123456M"); // null
MaltaNationalIdentificationNumber.IsValid("0123456M"); // true

// A malformed value fails with the rule it broke.
MaltaNationalIdentificationNumber.Validate("\u00a7123456M"); // MaltaNationalIdentificationNumberError.Characters
```

## Tutorial

### 1. Validate what the user typed

```csharp
using PublicProjects;
using Xunit;

var typed = "0123456M";
if (MaltaNationalIdentificationNumber.Validate(typed) is null)
{
    // Accept the value.
}
Assert.True(MaltaNationalIdentificationNumber.IsValid(typed));
```

### 2. Tell the user what is wrong

```csharp
using PublicProjects;
using Xunit;

static string Message(MaltaNationalIdentificationNumberError error) => error switch
{
        MaltaNationalIdentificationNumberError.Characters => "This number contains characters that are not allowed.",
        MaltaNationalIdentificationNumberError.Length => "This number has the wrong number of characters.",
        MaltaNationalIdentificationNumberError.Checksum => "This number looks mistyped: its check digit does not match.",
        MaltaNationalIdentificationNumberError.Date => "The date of birth in this number is not a real date.",
        MaltaNationalIdentificationNumberError.Structure => "This number does not follow the issuing rules.",
    _ => "This number is not valid.",
};

var error = MaltaNationalIdentificationNumber.Validate("\u00a7123456M");
Assert.Equal("This number contains characters that are not allowed.", error is { } e ? Message(e) : "");
```

### 3. Keep the validated value

```csharp
using PublicProjects;
using Xunit;

static string Record(MaltaNationalIdentificationNumber id) => $"stored {id.Value.Length} characters";

var id = MaltaNationalIdentificationNumber.Parse("0123456M");
Assert.Equal("0123456M", id.Value);
Assert.Equal("stored 8 characters", Record(id));
```

### 4. Normalize before storing

```csharp
using PublicProjects;
using Xunit;

Assert.Equal("0123456M", MaltaNationalIdentificationNumber.Compact("0123456M"));
```

### 5. Check many values at once

```csharp
using PublicProjects;
using Xunit;

string[] inputs = ["0123456M", "\u00a7123456M", ""];
var accepted = inputs.Where(MaltaNationalIdentificationNumber.IsValid).ToArray();
Assert.Equal(new[] { "0123456M" }, accepted);

var problems = inputs.Select(MaltaNationalIdentificationNumber.Validate).Where(error => error is not null).ToArray();
Assert.Equal(2, problems.Length);
```

### 6. Catch an invalid value

```csharp
using PublicProjects;
using Xunit;

var thrown = Assert.Throws<MaltaNationalIdentificationNumberException>(() => MaltaNationalIdentificationNumber.Parse("\u00a7123456M"));
Assert.Equal(MaltaNationalIdentificationNumberError.Characters, thrown.Error);
Assert.False(MaltaNationalIdentificationNumber.TryParse("\u00a7123456M", out _));
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `0123456M` | `null` |
| `0123456` | `MaltaNationalIdentificationNumberError.Length` |
| `A123456M` | `MaltaNationalIdentificationNumberError.Structure` |
| `§123456M` | `MaltaNationalIdentificationNumberError.Characters` |

## Format

8 characters: 7 digits and a letter (A, B, G, H, L, M, P, or Z) that encodes geographic origin and registration era.

## Validation rules

Seven digits and a letter, one of A, B, G, H, L, M, P or Z, which records the place and era of registration. No check digit is published.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `MaltaNationalIdentificationNumberError.Characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§123456M` |
| `MaltaNationalIdentificationNumberError.Length` | too few or too many characters once separators are removed | `0123456` |
| `MaltaNationalIdentificationNumberError.Structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `A123456M` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `MaltaNationalIdentificationNumber.Validate(string) : MaltaNationalIdentificationNumberError?` | Check a value; on failure, name the rule it broke. |
| `MaltaNationalIdentificationNumber.IsValid(string?) : bool` | Check a value when only yes or no matters. |
| `MaltaNationalIdentificationNumber.Compact(string) : string` | The normalized form that is validated and stored. |
| `MaltaNationalIdentificationNumber` | A validated value: `Parse` (throws), `TryParse`, `Value`, `ToString`, equality; implements `IParsable`. |
| `MaltaNationalIdentificationNumberError` | `Characters`, `Length`, `Checksum`, `Date`, `Structure`. |
| `MaltaNationalIdentificationNumber.Describe(MaltaNationalIdentificationNumberError) : string` | A fixed description of each error kind. |
| `MaltaNationalIdentificationNumberException` | Thrown by `Parse`; `Error` names the rule. Extends `FormatException`. |

A null string is a programming error, not invalid data: `Validate`, `Compact` and `Parse` throw `ArgumentNullException`, while `IsValid` and `TryParse` return false. Full documentation is in the XML documentation comments.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the XML documentation and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Nullable reference types, warnings as errors, and the recommended .NET analyzers; trimming- and AOT-compatible.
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
dotnet test     # unit tests, worked examples and the README examples
dotnet pack -c Release
```

## References

- [National identification number — Malta](https://en.wikipedia.org/wiki/National_identification_number#Malta)
- [Specification](spec/index.md)
- Lily Design System `malta-national-identification-number-input` and `malta-national-identification-number-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
