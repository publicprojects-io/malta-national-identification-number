# National Identification Number (Malta)

Validate the **National Identification Number** of **Malta** — Numru tal-Identità (Malta) across
15 programming languages, backed by a single language-neutral specification.

## At a glance

| | |
|---|---|
| Country | Malta, ISO 3166 code `MT` |
| Identifier | National Identification Number |
| Native name | Numru tal-Identità |
| Example | `0123456M` (compact form `0123456M`) |
| Check digit | none published; format rules only |
| Error kinds reported | `Characters`, `Length`, `Structure` |

Eight characters: seven digits and a trailing letter (M, G, A, P, L, H, B, or Z). The letter encodes the geographic origin and registration context: A foreigner with eRes Card; B Maltese births registered in the 1800s; G Gozitan births registered in the 1900s; H Gozitan births registered in the 2000s; L Maltese births registered in the 2000s; M Maltese births registered in the 1900s; P Maltese citizens registered without an original birth certificate from their country of birth; Z Gozitan births registered in the 1800s.

**Where to find it:** Maltese national identity card (Karta tal-Identità) issued by Identity Malta.

## Format and validation rules

**Format:** 8 characters: 7 digits and a letter (A, B, G, H, L, M, P, or Z) that encodes geographic origin and registration era.

**Rules:** Seven digits and a letter, one of A, B, G, H, L, M, P or Z, which records the place and era of registration. No check digit is published.

Validation is not verification: a valid value is well formed, not proof that the identifier was
issued or belongs to a particular person.

## Specification

- [Language-neutral specification](../specifications/malta-national-identification-number-with-specifications/spec/index.md)
- [Algorithm (pseudocode)](../specifications/malta-national-identification-number-with-specifications/spec/algorithm.md)
- [Test vectors (JSON)](../specifications/malta-national-identification-number-with-specifications/test-vectors.json)
- [National identification number — Malta](https://en.wikipedia.org/wiki/National_identification_number#Malta)

## Implementations

Every package is standalone, has zero runtime dependencies, and agrees with the Rust reference
crate on every input:

| Language | Package | Documentation | Package spec |
|---|---|---|---|
| C | [`malta-national-identification-number-c`](malta-national-identification-number-c/) | [README](malta-national-identification-number-c/README.md) | [spec](malta-national-identification-number-c/spec/index.md) |
| C++ | [`malta-national-identification-number-cpp`](malta-national-identification-number-cpp/) | [README](malta-national-identification-number-cpp/README.md) | [spec](malta-national-identification-number-cpp/spec/index.md) |
| C# | [`malta-national-identification-number-csharp`](malta-national-identification-number-csharp/) | [README](malta-national-identification-number-csharp/README.md) | [spec](malta-national-identification-number-csharp/spec/index.md) |
| Elixir | [`malta-national-identification-number-elixir`](malta-national-identification-number-elixir/) | [README](malta-national-identification-number-elixir/README.md) | [spec](malta-national-identification-number-elixir/spec/index.md) |
| Go | [`malta-national-identification-number-go`](malta-national-identification-number-go/) | [README](malta-national-identification-number-go/README.md) | [spec](malta-national-identification-number-go/spec/index.md) |
| Java | [`malta-national-identification-number-java`](malta-national-identification-number-java/) | [README](malta-national-identification-number-java/README.md) | [spec](malta-national-identification-number-java/spec/index.md) |
| JavaScript | [`malta-national-identification-number-javascript`](malta-national-identification-number-javascript/) | [README](malta-national-identification-number-javascript/README.md) | [spec](malta-national-identification-number-javascript/spec/index.md) |
| Kotlin | [`malta-national-identification-number-kotlin`](malta-national-identification-number-kotlin/) | [README](malta-national-identification-number-kotlin/README.md) | [spec](malta-national-identification-number-kotlin/spec/index.md) |
| PHP | [`malta-national-identification-number-php`](malta-national-identification-number-php/) | [README](malta-national-identification-number-php/README.md) | [spec](malta-national-identification-number-php/spec/index.md) |
| Python | [`malta-national-identification-number-python`](malta-national-identification-number-python/) | [README](malta-national-identification-number-python/README.md) | [spec](malta-national-identification-number-python/spec/index.md) |
| Ruby | [`malta-national-identification-number-ruby`](malta-national-identification-number-ruby/) | [README](malta-national-identification-number-ruby/README.md) | [spec](malta-national-identification-number-ruby/spec/index.md) |
| Rust | [`malta-national-identification-number-rust`](malta-national-identification-number-rust/) | [README](malta-national-identification-number-rust/README.md) | [spec](malta-national-identification-number-rust/spec/index.md) |
| Swift | [`malta-national-identification-number-swift`](malta-national-identification-number-swift/) | [README](malta-national-identification-number-swift/README.md) | [spec](malta-national-identification-number-swift/spec/index.md) |
| TypeScript | [`malta-national-identification-number-typescript`](malta-national-identification-number-typescript/) | [README](malta-national-identification-number-typescript/README.md) | [spec](malta-national-identification-number-typescript/spec/index.md) |
| Zig | [`malta-national-identification-number-zig`](malta-national-identification-number-zig/) | [README](malta-national-identification-number-zig/README.md) | [spec](malta-national-identification-number-zig/spec/index.md) |

## Privacy and security

A national identifier is personal data. Validate it at the point of entry, store it only where
needed, and keep it out of logs, URLs, analytics, and error messages. None of these packages log,
store, or transmit input, and their errors carry no part of the rejected value.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](../LICENSE.md).
