# malta-national-identification-number-with-ruby

Validate the **National Identification Number** of **Malta** — Numru tal-Identità (Malta) — in Ruby.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Ruby twin of the Rust crate [`malta-national-identification-number`](https://github.com/publicprojects-io/malta-national-identification-number/tree/main/implementations/rust): same rules, same results.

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
gem install publicprojects-malta-national-identification-number
```

Or in a Gemfile:

```ruby
gem "publicprojects-malta-national-identification-number"
```

The gem needs Ruby 3.0 or later and has no dependencies. Load it with `require "publicprojects/malta_national_identification_number"`; everything lives in the module `PublicProjects::MaltaNationalIdentificationNumber`, so gems of this family can be loaded together.

## Quick start

```ruby
require "publicprojects/malta_national_identification_number"

# A well-formed value passes.
PublicProjects::MaltaNationalIdentificationNumber.validate("0123456M") # => nil
PublicProjects::MaltaNationalIdentificationNumber.valid?("0123456M") # => true

# A malformed value fails with the rule it broke.
PublicProjects::MaltaNationalIdentificationNumber.validate("§123456M") # => :characters
```

## Tutorial

### 1. Validate what the user typed

```ruby
require "publicprojects/malta_national_identification_number"

typed = "0123456M"
PublicProjects::MaltaNationalIdentificationNumber.validate(typed) # => nil
PublicProjects::MaltaNationalIdentificationNumber.valid?(typed) # => true
```

### 2. Tell the user what is wrong

```ruby
require "publicprojects/malta_national_identification_number"

messages = {
  characters: "This number contains characters that are not allowed.",
  length: "This number has the wrong number of characters.",
  checksum: "This number looks mistyped: its check digit does not match.",
  date: "The date of birth in this number is not a real date.",
  structure: "This number does not follow the issuing rules."
}

error = PublicProjects::MaltaNationalIdentificationNumber.validate("§123456M")
error # => :characters
messages.fetch(error) # => "This number contains characters that are not allowed."
```

### 3. Keep the validated value

```ruby
require "publicprojects/malta_national_identification_number"

number = PublicProjects::MaltaNationalIdentificationNumber::Identifier.parse("0123456M")
number.value # => "0123456M"
number.to_s # => "0123456M"
"stored #{number.value.length} characters" # => "stored 8 characters"
```

### 4. Normalize before storing

```ruby
require "publicprojects/malta_national_identification_number"

PublicProjects::MaltaNationalIdentificationNumber.compact("0123456M") # => "0123456M"
```

### 5. Check many values at once

```ruby
require "publicprojects/malta_national_identification_number"

inputs = ["0123456M", "§123456M", ""]
inputs.select { |value| PublicProjects::MaltaNationalIdentificationNumber.valid?(value) } # => ["0123456M"]
inputs.count { |value| PublicProjects::MaltaNationalIdentificationNumber.validate(value) } # => 2
```

### 6. Catch an invalid value

```ruby
require "publicprojects/malta_national_identification_number"

error =
  begin
    PublicProjects::MaltaNationalIdentificationNumber::Identifier.parse("§123456M")
  rescue PublicProjects::MaltaNationalIdentificationNumber::Error => e
    e
  end
error.kind # => :characters
error.message # => "characters that cannot appear in this identifier"
PublicProjects::MaltaNationalIdentificationNumber.describe(:characters) # => "characters that cannot appear in this identifier"

PublicProjects::MaltaNationalIdentificationNumber::Identifier.try_parse("§123456M") # => nil
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `0123456M` | `nil` |
| `0123456` | `:length` |
| `A123456M` | `:structure` |
| `§123456M` | `:characters` |

## Format

8 characters: 7 digits and a letter (A, B, G, H, L, M, P, or Z) that encodes geographic origin and registration era.

## Validation rules

Seven digits and a letter, one of A, B, G, H, L, M, P or Z, which records the place and era of registration. No check digit is published.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `:characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§123456M` |
| `:length` | too few or too many characters once separators are removed | `0123456` |
| `:structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `A123456M` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `PublicProjects::MaltaNationalIdentificationNumber.validate(value) -> Symbol or nil` | Check a value; on failure, name the rule it broke. |
| `PublicProjects::MaltaNationalIdentificationNumber.valid?(value) -> true or false` | Check a value when only yes or no matters. |
| `PublicProjects::MaltaNationalIdentificationNumber.compact(value) -> String` | The normalized form that is validated and stored. |
| `PublicProjects::MaltaNationalIdentificationNumber.describe(kind) -> String` | A fixed description of an error kind. |
| `PublicProjects::MaltaNationalIdentificationNumber::Identifier` | A validated, frozen value: `.parse(value)` or `.new(value)` (raise `Error`), `.try_parse(value)` (returns `nil`), `#value`, `#to_s`; `==`, `eql?`, `hash` and `<=>` use the compact form. |
| `PublicProjects::MaltaNationalIdentificationNumber::Error` | Raised by `parse`; `#kind` names the rule (`:characters`, `:length`, `:checksum`, `:date`, `:structure`). Subclass of `ArgumentError`. |
| `PublicProjects::MaltaNationalIdentificationNumber::KINDS` | The five error kinds, in order. |

A value that is not a `String` is a programming error, not invalid data: every function raises `TypeError` for it. Input is read as UTF-8: a string in another encoding is converted, and invalid bytes never raise (they are reported as `:characters` like any other character outside the scheme). Full documentation is in the YARD comments (`yard doc`).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the YARD documentation comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Warning-free under `ruby -w`; frozen string literals; ASCII-only character tests (explicit ranges such as `[0-9]`, never `[[:digit:]]`, which accepts other scripts), as the Rust crate's byte tests.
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
rake test               # unit tests, worked examples and the README examples
ruby -wc lib/**/*.rb     # syntax and warnings
gem build *.gemspec
```

## References

- [National identification number — Malta](https://en.wikipedia.org/wiki/National_identification_number#Malta)
- [Specification](spec/index.md)
- Lily Design System `malta-national-identification-number-input` and `malta-national-identification-number-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
