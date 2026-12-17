---
title: "Test vectors: National Identification Number (Malta)"
identifier: malta-national-identification-number
version: 0.1.1
status: accepted
---

# Test vectors: National Identification Number (Malta)

Every row is a test that an implementation MUST pass ([REQ-30](requirements.md#req-30),
[REQ-31](requirements.md#req-31)). The same vectors are in
[test-vectors.json](../test-vectors.json). Each comes from the reference implementation's
documentation and tests and is checked against it. Inputs are shown in backticks;
"(empty string)" is the empty string, and `\|` stands for a vertical bar.

## Worked examples

`Expected` is `Ok` (valid) or the error kind `validate(input)` reports. `Compact form` is
`compact(input)`.

| ID | Input | Expected | Compact form |
|---|---|---|---|
| <a id="tv-1"></a>TV-1 | `0123456M` | `Ok` | `0123456M` |
| <a id="tv-2"></a>TV-2 | `0123456` | `Length` | `0123456` |
| <a id="tv-3"></a>TV-3 | `A123456M` | `Structure` | `A123456M` |
| <a id="tv-4"></a>TV-4 | `§123456M` | `Characters` | `§123456M` |

## Compact examples

| ID | Input | `compact(input)` |
|---|---|---|
| <a id="cv-1"></a>CV-1 | `0123456M` | `0123456M` |
