---
title: "Identifier: National Identification Number (Malta)"
identifier: malta-national-identification-number
version: 0.1.1
status: accepted
---

# Identifier: National Identification Number (Malta)

| | |
|---|---|
| Country | Malta |
| Country (native) | Malta |
| ISO 3166 code | `MT` |
| Identifier | National Identification Number |
| Native name | Numru tal-Identità |
| Check digit | none published; format rules only |
| Error kinds reported | `Characters`, `Length`, `Structure` |

## Description

Eight characters: seven digits and a trailing letter (M, G, A, P, L, H, B, or Z). The letter encodes the geographic origin and registration context: A foreigner with eRes Card; B Maltese births registered in the 1800s; G Gozitan births registered in the 1900s; H Gozitan births registered in the 2000s; L Maltese births registered in the 2000s; M Maltese births registered in the 1900s; P Maltese citizens registered without an original birth certificate from their country of birth; Z Gozitan births registered in the 1800s.

## Where it is found

Maltese national identity card (Karta tal-Identità) issued by Identity Malta.

## Validation is not verification

A value that passes `validate` is well formed. Only the issuing authority can say whether it was
issued, whether it is current, and to whom it belongs.

## References

- [National identification number — Malta](https://en.wikipedia.org/wiki/National_identification_number#Malta)
- Lily Design System `malta-national-identification-number-input` and `malta-national-identification-number-view` components, whose documented format
  and validator the family follows.
- The reference implementation, the Rust crate [`malta-national-identification-number`](https://github.com/publicprojects-io/malta-national-identification-number/tree/main/implementations/rust).
