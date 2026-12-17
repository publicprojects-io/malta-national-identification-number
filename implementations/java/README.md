# malta-national-identification-number-with-java

Validate the **National Identification Number** of **Malta** — Numru tal-Identità (Malta) — in Java.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Java twin of the Rust crate [`malta-national-identification-number`](https://github.com/publicprojects-io/malta-national-identification-number/tree/main/implementations/rust): same rules, same results.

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

Maven:

```xml
<dependency>
  <groupId>io.publicprojects</groupId>
  <artifactId>malta-national-identification-number-with-java</artifactId>
  <version>0.1.1</version>
</dependency>
```

Gradle:

```kotlin
implementation("io.publicprojects:malta-national-identification-number-with-java:0.1.1")
```

The package needs Java 17 or later. Its Java package is `io.publicprojects.malta_national_identification_number` (the JPMS module has the same name), so it can be used alongside the other identifier packages of this family.

## Quick start

```java
import io.publicprojects.malta_national_identification_number.MaltaNationalIdentificationNumber;

// A well-formed value passes.
MaltaNationalIdentificationNumber.validate("0123456M"); // Optional.empty
MaltaNationalIdentificationNumber.isValid("0123456M"); // true

// A malformed value fails with the rule it broke.
MaltaNationalIdentificationNumber.validate("\u00a7123456M"); // Optional[CHARACTERS]
```

## Tutorial

### 1. Validate what the user typed

```java
import io.publicprojects.malta_national_identification_number.MaltaNationalIdentificationNumber;
import io.publicprojects.malta_national_identification_number.ErrorKind;
import io.publicprojects.malta_national_identification_number.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

String typed = "0123456M";
if (MaltaNationalIdentificationNumber.validate(typed).isEmpty()) {
    // Accept the value.
}
assertTrue(MaltaNationalIdentificationNumber.isValid(typed));
```

### 2. Tell the user what is wrong

```java
import io.publicprojects.malta_national_identification_number.MaltaNationalIdentificationNumber;
import io.publicprojects.malta_national_identification_number.ErrorKind;
import io.publicprojects.malta_national_identification_number.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

java.util.function.Function<ErrorKind, String> message = error -> switch (error) {
        case CHARACTERS -> "This number contains characters that are not allowed.";
        case LENGTH -> "This number has the wrong number of characters.";
        case CHECKSUM -> "This number looks mistyped: its check digit does not match.";
        case DATE -> "The date of birth in this number is not a real date.";
        case STRUCTURE -> "This number does not follow the issuing rules.";
};

Optional<ErrorKind> error = MaltaNationalIdentificationNumber.validate("\u00a7123456M");
assertEquals("This number contains characters that are not allowed.", error.map(message).orElse(""));
```

### 3. Keep the validated value

```java
import io.publicprojects.malta_national_identification_number.MaltaNationalIdentificationNumber;
import io.publicprojects.malta_national_identification_number.ErrorKind;
import io.publicprojects.malta_national_identification_number.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

MaltaNationalIdentificationNumber id = MaltaNationalIdentificationNumber.parse("0123456M");
assertEquals("0123456M", id.value());
assertEquals("stored 8 characters", "stored " + id.value().length() + " characters");
```

### 4. Normalize before storing

```java
import io.publicprojects.malta_national_identification_number.MaltaNationalIdentificationNumber;
import io.publicprojects.malta_national_identification_number.ErrorKind;
import io.publicprojects.malta_national_identification_number.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

assertEquals("0123456M", MaltaNationalIdentificationNumber.compact("0123456M"));
```

### 5. Check many values at once

```java
import io.publicprojects.malta_national_identification_number.MaltaNationalIdentificationNumber;
import io.publicprojects.malta_national_identification_number.ErrorKind;
import io.publicprojects.malta_national_identification_number.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

List<String> inputs = List.of("0123456M", "\u00a7123456M", "");
List<String> accepted = inputs.stream().filter(MaltaNationalIdentificationNumber::isValid).toList();
assertEquals(List.of("0123456M"), accepted);

long problems = inputs.stream().map(MaltaNationalIdentificationNumber::validate).filter(Optional::isPresent).count();
assertEquals(2, problems);
```

### 6. Catch an invalid value

```java
import io.publicprojects.malta_national_identification_number.MaltaNationalIdentificationNumber;
import io.publicprojects.malta_national_identification_number.ErrorKind;
import io.publicprojects.malta_national_identification_number.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

IdentifierException thrown = assertThrows(IdentifierException.class, () -> MaltaNationalIdentificationNumber.parse("\u00a7123456M"));
assertEquals(ErrorKind.CHARACTERS, thrown.kind());
assertTrue(MaltaNationalIdentificationNumber.tryParse("\u00a7123456M").isEmpty());
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `0123456M` | `Optional.empty()` |
| `0123456` | `Optional.of(ErrorKind.LENGTH)` |
| `A123456M` | `Optional.of(ErrorKind.STRUCTURE)` |
| `§123456M` | `Optional.of(ErrorKind.CHARACTERS)` |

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
| `MaltaNationalIdentificationNumber.validate(String) : Optional<ErrorKind>` | Check a value; on failure, name the rule it broke. |
| `MaltaNationalIdentificationNumber.isValid(String) : boolean` | Check a value when only yes or no matters. |
| `MaltaNationalIdentificationNumber.compact(String) : String` | The normalized form that is validated and stored. |
| `MaltaNationalIdentificationNumber` | A validated value: `parse` (throws), `tryParse` (returns `Optional`), `value`, `toString`, `equals`, `hashCode`, `compareTo`. |
| `ErrorKind` | `CHARACTERS`, `LENGTH`, `CHECKSUM`, `DATE`, `STRUCTURE`; `description()` gives a fixed description. |
| `IdentifierException` | Thrown by `parse`; `kind()` names the rule. Extends `IllegalArgumentException`. |

A null string is a programming error, not invalid data: every method throws `NullPointerException` for it. Full documentation is in the Javadoc.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Javadoc and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Compiled with `-Xlint:all -Werror`; the class is final and immutable.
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
mvn verify        # compile with all lint warnings as errors, then run the tests
mvn javadoc:javadoc
```

## References

- [National identification number — Malta](https://en.wikipedia.org/wiki/National_identification_number#Malta)
- [Specification](spec/index.md)
- Lily Design System `malta-national-identification-number-input` and `malta-national-identification-number-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
