import { describe, expect, test } from "vitest";

import { compact, ERROR_MESSAGES, IdentifierError, isValid, validate, MaltaNationalIdentificationNumber, type ValidationResult } from "../src/index.js";

/** Every worked example in spec/index.md, with its documented result. */
const WORKED: ReadonlyArray<readonly [string, ValidationResult]> = [
    ["0123456M", { valid: true }],
    ["0123456", { valid: false, error: "Length" }],
    ["A123456M", { valid: false, error: "Structure" }],
    ["§123456M", { valid: false, error: "Characters" }],
];

describe("@publicprojects/malta-national-identification-number-with-typescript", () => {
    test("the documented example is valid, and every constructor agrees with validate", () => {
        expect(validate("0123456M")).toEqual({ valid: true });
        expect(isValid("0123456M")).toBe(true);
        const id = MaltaNationalIdentificationNumber.parse("0123456M");
        expect(id.value).toBe(compact("0123456M"));
        expect(id.value).toBe("0123456M");
        expect(String(id)).toBe(id.value);
        expect(JSON.parse(JSON.stringify(id))).toBe(id.value);
        expect(MaltaNationalIdentificationNumber.tryParse("0123456M")?.equals(id)).toBe(true);
        expect(id.equals(id)).toBe(true);
        expect(id.equals(MaltaNationalIdentificationNumber.parse(compact("0123456M")))).toBe(true);
        expect(id.equals(null)).toBe(false);
        expect(id.equals(undefined)).toBe(false);
        expect(id.equals(id.value)).toBe(false);
        expect(id.equals({})).toBe(false);
    });

    test.each(WORKED)("worked example %j", (value, expected) => {
        expect(validate(value)).toEqual(expected);
        expect(isValid(value)).toBe(expected.valid);
        if (expected.valid) {
            expect(MaltaNationalIdentificationNumber.parse(value).value).toBe(compact(value));
        } else {
            expect(() => MaltaNationalIdentificationNumber.parse(value)).toThrow(IdentifierError);
            try {
                MaltaNationalIdentificationNumber.parse(value);
            } catch (error) {
                expect((error as IdentifierError).kind).toBe(expected.error);
            }
            expect(MaltaNationalIdentificationNumber.tryParse(value)).toBeUndefined();
        }
    });

    test("compact is idempotent, and validating a value or its compact form agrees", () => {
        for (const [value] of WORKED) {
            const once = compact(value);
            expect(compact(once)).toBe(once);
            expect(validate(once)).toEqual(validate(value));
        }
    });

    test("validation is total: no string throws", () => {
        const example = [..."0123456M"];
        for (let i = 0; i < example.length; i++) {
            for (const replacement of ["é", "€", "𝟘", "\u0000", "a", "Z", "-", " "]) {
                const chars = [...example];
                chars[i] = replacement;
                expect(() => validate(chars.join(""))).not.toThrow();
                expect(() => compact(chars.join(""))).not.toThrow();
            }
        }
        for (let i = 0; i + 1 < example.length; i++) {
            for (const replacement of ["é", "ß", "Ñ"]) {
                const chars = [...example];
                chars.splice(i, 2, replacement);
                expect(() => validate(chars.join(""))).not.toThrow();
            }
        }
        for (let n = 0; n < 40; n++) {
            for (const c of ["0", "9", "A", "é", "€", "§"]) {
                expect(() => validate(c.repeat(n))).not.toThrow();
            }
        }
        expect(() => validate("\ud800" + "0123456M")).not.toThrow();
    });

    test("errors name the rule and never echo the input", () => {
        const result = validate("§123456M");
        expect(result).toEqual({ valid: false, error: "Characters" });
        expect(() => MaltaNationalIdentificationNumber.parse("§123456M")).toThrow(IdentifierError);
        try {
            MaltaNationalIdentificationNumber.parse("§123456M");
        } catch (error) {
            expect(error).toBeInstanceOf(IdentifierError);
            expect((error as IdentifierError).kind).toBe("Characters");
            expect((error as IdentifierError).message).toBe(ERROR_MESSAGES.Characters);
            expect((error as IdentifierError).message).not.toContain("§");
        }
        expect(MaltaNationalIdentificationNumber.tryParse("§123456M")).toBeUndefined();
        expect(ERROR_MESSAGES.Checksum).toBe("the check digit or check letter does not match");
        expect(Object.isFrozen(ERROR_MESSAGES)).toBe(true);
    });

    test("a value that is not a string is a programming error", () => {
        expect(() => validate(42 as unknown as string)).toThrow(/^validate:/);
        expect(() => isValid(42 as unknown as string)).toThrow(/^isValid:/);
        expect(() => compact(null as unknown as string)).toThrow(/^compact:/);
        expect(() => MaltaNationalIdentificationNumber.parse(undefined as unknown as string)).toThrow(/^MaltaNationalIdentificationNumber\.parse:/);
        expect(() => MaltaNationalIdentificationNumber.tryParse(undefined as unknown as string)).toThrow(/^MaltaNationalIdentificationNumber\.tryParse:/);
    });
});

describe("@publicprojects/malta-national-identification-number-with-typescript: scheme-specific cases", () => {
    test("covers worked cases", () => {
        expect(validate("0123456")).toEqual({ valid: false, error: "Length" });
        expect(validate("A123456M")).toEqual({ valid: false, error: "Structure" });
    });
});
