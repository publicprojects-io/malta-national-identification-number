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
 * ```js
 * import { validate, MaltaNationalIdentificationNumber } from "@publicprojects/malta-national-identification-number-with-javascript";
 *
 * validate("0123456M"); // { valid: true }
 * MaltaNationalIdentificationNumber.parse("0123456M").value; // "0123456M"
 * ```
 *
 * This package is the JavaScript twin of the Rust crate `malta-national-identification-number`:
 * same rules, same error
 * kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * @packageDocumentation
 */

/**
 * The rule an identifier broke. The kinds are the same in every identifier package of this
 * family, and match the Rust crates' `Error` variants.
 */
export type ErrorKind = "Characters" | "Length" | "Checksum" | "Date" | "Structure";

/** The result of {@link validate}: valid, or invalid with the first rule broken. */
export type ValidationResult =
    | { readonly valid: true }
    | { readonly valid: false; readonly error: ErrorKind };

/**
 * A short lower-case description of each {@link ErrorKind}, the same text as the Rust crate's
 * `Display`. It never contains any part of the input.
 */
export declare const ERROR_MESSAGES: {
    readonly Characters: "characters that cannot appear in this identifier";
    readonly Length: "the wrong number of characters";
    readonly Checksum: "the check digit or check letter does not match";
    readonly Date: "an embedded date that is not a real calendar date";
    readonly Structure: "a structural rule of the scheme is broken";
};

/**
 * Thrown by {@link MaltaNationalIdentificationNumber.parse} for a value that {@link validate} rejects. Its `kind` names
 * the rule broken and its `message` is {@link ERROR_MESSAGES}`[kind]`; neither contains any
 * part of the input, so it is safe to log.
 */
export declare class IdentifierError extends Error {
    /** The rule the value broke. */
    readonly kind: ErrorKind;
    /** @param kind - The rule the value broke. */
    constructor(kind: ErrorKind);
}

/**
 * Validates a National Identification Number (Malta): `{ valid: true }`, or
 * `{ valid: false, error }` naming the first rule broken.
 *
 * @param value - The identifier as typed or stored, with or without separators.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * validate("0123456M"); // { valid: true }
 * validate("§123456M"); // { valid: false, error: "Characters" }
 * ```
 */
export declare function validate(value: string): ValidationResult;

/**
 * True when {@link validate} accepts the identifier.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 */
export declare function isValid(value: string): boolean;

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * compact("0123456M"); // "0123456M"
 * ```
 */
export declare function compact(value: string): string;

/**
 * A National Identification Number (Malta) that has passed {@link validate}, held in its
 * {@link compact} form. Make one with {@link MaltaNationalIdentificationNumber.parse} or {@link MaltaNationalIdentificationNumber.tryParse}.
 */
export declare class MaltaNationalIdentificationNumber {
    #private;
    private constructor();
    /**
     * Validates the identifier and keeps its {@link compact} form.
     *
     * @throws {@link IdentifierError} naming the first rule broken.
     * @throws TypeError when `value` is not a string.
     */
    static parse(value: string): MaltaNationalIdentificationNumber;
    /**
     * Like {@link MaltaNationalIdentificationNumber.parse}, but returns `undefined` instead of throwing for an
     * invalid value.
     *
     * @throws TypeError when `value` is not a string.
     */
    static tryParse(value: string): MaltaNationalIdentificationNumber | undefined;
    /** The identifier in its {@link compact} form. */
    get value(): string;
    /** True when both hold the same identifier (compared in {@link compact} form). */
    equals(other: unknown): boolean;
    /** The {@link compact} form, without separators. */
    toString(): string;
    /** The {@link compact} form, so `JSON.stringify` writes the identifier as a string. */
    toJSON(): string;
}
