/**
 * # National Identification Number — Malta
 *
 * Validate the National Identification Number of Malta (Numru tal-Identità).
 *
 * Eight characters: seven digits and a trailing letter (M, G, A, P, L, H, B, or Z). The letter
 * encodes the geographic origin and registration context: A foreigner with eRes Card; B Maltese
 * births registered in the 1800s; G Gozitan births registered in the 1900s; H Gozitan births
 * registered in the 2000s; L Maltese births registered in the 2000s; M Maltese births registered in
 * the 1900s; P Maltese citizens registered without an original birth certificate from their country
 * of birth; Z Gozitan births registered in the 1800s.
 *
 * **Where to find it:** Maltese national identity card (Karta tal-Identità) issued by Identity
 * Malta.
 *
 * | | |
 * |---|---|
 * | Country | Malta (Malta), ISO 3166 code `MT` |
 * | Identifier | National Identification Number |
 * | Native name | Numru tal-Identità |
 * | Check digit | none published; format rules only |
 *
 * ## Format
 *
 * 8 characters: 7 digits and a letter (A, B, G, H, L, M, P, or Z) that encodes geographic origin
 * and registration era.
 *
 * ## Validation rules
 *
 * Seven digits and a letter, one of A, B, G, H, L, M, P or Z, which records the place and era of
 * registration. No check digit is published.
 *
 * The rules are tried in order and the first one broken is reported:
 *
 * - `"Characters"`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: too few or too many characters once separators are removed.
 * - `"Structure"`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * ## Example
 *
 * ```ts
 * import { validate, MaltaNationalIdentificationNumber } from "@publicprojects/malta-national-identification-number-with-typescript";
 *
 * validate("0123456M"); // { valid: true }
 * MaltaNationalIdentificationNumber.parse("0123456M").value; // "0123456M"
 * ```
 *
 * This package is the TypeScript twin of the Rust crate `malta-national-identification-number`:
 * same rules, same error
 * kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * @packageDocumentation
 */

/**
 * The rule an identifier broke. The kinds are the same in every identifier package of this
 * family, and match the Rust crates' `Error` variants.
 *
 * - `"Characters"`: reported for a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: reported for too few or too many characters once separators are removed.
 * - `"Checksum"`: never reported by this identifier.
 * - `"Date"`: never reported by this identifier.
 * - `"Structure"`: reported for a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 */
export type ErrorKind = "Characters" | "Length" | "Checksum" | "Date" | "Structure";

/**
 * A short lower-case description of each {@link ErrorKind}, the same text as the Rust crate's
 * `Display`. Suitable for a log line or as the basis of a user-facing message; it never contains
 * any part of the input.
 *
 * @example
 * ```ts
 * ERROR_MESSAGES.Checksum; // "the check digit or check letter does not match"
 * ```
 */
export const ERROR_MESSAGES: Readonly<Record<ErrorKind, string>> = Object.freeze({
    Characters: "characters that cannot appear in this identifier",
    Length: "the wrong number of characters",
    Checksum: "the check digit or check letter does not match",
    Date: "an embedded date that is not a real calendar date",
    Structure: "a structural rule of the scheme is broken",
});

/**
 * The result of {@link validate}: valid, or invalid with the first rule broken.
 */
export type ValidationResult =
    | { readonly valid: true }
    | { readonly valid: false; readonly error: ErrorKind };

/**
 * Thrown by {@link MaltaNationalIdentificationNumber.parse} for a value that {@link validate} rejects. Its `kind` names
 * the rule broken and its `message` is {@link ERROR_MESSAGES}`[kind]`; neither contains any
 * part of the input, so it is safe to log.
 *
 * @example
 * ```ts
 * try {
 *     MaltaNationalIdentificationNumber.parse("§123456M");
 * } catch (error) {
 *     if (error instanceof IdentifierError) error.kind; // "Characters"
 * }
 * ```
 */
export class IdentifierError extends Error {
    /** The rule the value broke. */
    readonly kind: ErrorKind;

    /** @param kind - The rule the value broke. */
    constructor(kind: ErrorKind) {
        super(ERROR_MESSAGES[kind]);
        this.name = "IdentifierError";
        this.kind = kind;
    }
}

/** The one valid result, shared because it carries no data. */
const VALID: ValidationResult = Object.freeze({ valid: true });

/**
 * A value that is not a string is a programming error, not invalid data, so it throws.
 *
 * @throws TypeError when `value` is not a string.
 */
function requireString(value: unknown, name: string): string {
    if (typeof value !== "string") {
        throw new TypeError(`${name}: expected a string, got ${typeof value}`);
    }
    return value;
}

/**
 * Validates a National Identification Number (Malta).
 *
 * Seven digits and a letter, one of A, B, G, H, L, M, P or Z, which records the place and era of
 * registration. No check digit is published.
 *
 * The value is first reduced to its {@link compact} form; the rules then run in order and the
 * first one broken is returned. The errors this identifier can report, in that order:
 *
 * - `"Characters"`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: too few or too many characters once separators are removed.
 * - `"Structure"`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 *
 * @param value - The identifier as typed or stored, with or without separators.
 * @returns `{ valid: true }`, or `{ valid: false, error }` naming the first rule broken. A
 *   valid value is well formed; it is not proof that the identifier was issued.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * validate("0123456M"); // { valid: true }
 * validate("§123456M"); // { valid: false, error: "Characters" }
 * ```
 */
export function validate(value: string): ValidationResult {
    // Separators are removed first, then the identifier's own rules run on what remains.
    const error = validateCompact(compactUnchecked(requireString(value, "validate")));
    return error === null ? VALID : Object.freeze({ valid: false, error });
}

/**
 * True when {@link validate} accepts the identifier. Use it where only a yes or no is needed,
 * such as filtering a list; use {@link validate} when the reason matters.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * isValid("0123456M"); // true
 * isValid(""); // false
 * ```
 */
export function isValid(value: string): boolean {
    return validateCompact(compactUnchecked(requireString(value, "isValid"))) === null;
}

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * {@link validate} calls this first, and {@link MaltaNationalIdentificationNumber} stores its result. It never fails on
 * a string: validation, not normalization, decides whether a value is acceptable. Applying it
 * twice gives the same result as applying it once.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * compact("0123456M"); // "0123456M"
 * ```
 */
export function compact(value: string): string {
    return compactUnchecked(requireString(value, "compact"));
}

/**
 * A National Identification Number (Malta) that has passed {@link validate}, held in its
 * {@link compact} form.
 *
 * The constructor is private: the only ways to make one are {@link MaltaNationalIdentificationNumber.parse} and
 * {@link MaltaNationalIdentificationNumber.tryParse}, and both validate first, so holding a `MaltaNationalIdentificationNumber` proves the value
 * is well formed. Two spellings of one identifier give equal values.
 *
 * @example
 * ```ts
 * const id = MaltaNationalIdentificationNumber.parse("0123456M");
 * id.value; // "0123456M"
 * String(id); // "0123456M"
 * JSON.stringify({ id }); // "{\"id\":\"0123456M\"}"
 * ```
 */
export class MaltaNationalIdentificationNumber {
    readonly #value: string;

    private constructor(value: string) {
        this.#value = value;
    }

    /**
     * Validates the identifier and keeps its {@link compact} form.
     *
     * @param value - The identifier as typed or stored.
     * @returns The validated identifier.
     * @throws {@link IdentifierError} naming the first rule broken; see {@link validate}.
     * @throws TypeError when `value` is not a string.
     *
     * @example
     * ```ts
     * MaltaNationalIdentificationNumber.parse("0123456M").value; // "0123456M"
     * ```
     */
    static parse(value: string): MaltaNationalIdentificationNumber {
        const normalized = compactUnchecked(requireString(value, "MaltaNationalIdentificationNumber.parse"));
        const error = validateCompact(normalized);
        if (error !== null) throw new IdentifierError(error);
        return new MaltaNationalIdentificationNumber(normalized);
    }

    /**
     * Like {@link MaltaNationalIdentificationNumber.parse}, but returns `undefined` instead of throwing for an invalid
     * value.
     *
     * @param value - The identifier as typed or stored.
     * @throws TypeError when `value` is not a string.
     *
     * @example
     * ```ts
     * MaltaNationalIdentificationNumber.tryParse("§123456M"); // undefined
     * ```
     */
    static tryParse(value: string): MaltaNationalIdentificationNumber | undefined {
        const normalized = compactUnchecked(requireString(value, "MaltaNationalIdentificationNumber.tryParse"));
        return validateCompact(normalized) === null ? new MaltaNationalIdentificationNumber(normalized) : undefined;
    }

    /** The identifier in its {@link compact} form. */
    get value(): string {
        return this.#value;
    }

    /** True when both hold the same identifier (compared in {@link compact} form). */
    equals(other: unknown): boolean {
        return other instanceof MaltaNationalIdentificationNumber && this.#value === other.#value;
    }

    /** The {@link compact} form, without separators. */
    toString(): string {
        return this.#value;
    }

    /** The {@link compact} form, so `JSON.stringify` writes the identifier as a string. */
    toJSON(): string {
        return this.#value;
    }
}

// ---------------------------------------------------------------------------------------------
// The validator. It receives the compact form and applies the scheme's rules in order,
// returning the first rule broken, or null when every rule passes. It returns exactly what the
// Rust crate's validator returns for the same input.

function validateCompact(s: string): ErrorKind | null {
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if (!isUpperAlnum(s)) return "Characters";
    // Seven digits plus one suffix letter make eight characters.
    if (s.length !== 8) return "Length";
    // Positions 0-6 must be digits and position 7 one of the eight registration suffix
    // letters; any other letter there is a Structure error. No check digit is applied because
    // none is published.
    const suffix = s[7] ?? "";
    return isDigits(s.slice(0, 7)) && suffix.length === 1 && "ABGHLMPZ".includes(suffix) ? null : "Structure";
}

/** Separators removed; see the exported `compact`. */
function compactUnchecked(value: string): string {
    return stripSeparators(value);
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier package carries its own copy of the helpers it uses, so the
// packages share no code and have no runtime dependencies.

/** The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched. */
function stripSeparators(value: string): string {
    return value.replace(/[ .\-/]/g, "");
}

/** True when `s` is non-empty and every character is an ASCII digit. */
function isDigits(s: string): boolean {
    return /^[0-9]+$/.test(s);
}

/** True when `s` is non-empty and every character is an ASCII digit or upper-case letter. */
function isUpperAlnum(s: string): boolean {
    return /^[0-9A-Z]+$/.test(s);
}
