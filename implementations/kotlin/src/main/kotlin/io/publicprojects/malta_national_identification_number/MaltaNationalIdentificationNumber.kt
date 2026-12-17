package io.publicprojects.malta_national_identification_number

/**
 * A National Identification Number (Malta) that has passed validate, held in its compact form; its
 * companion object holds the functions that validate one.
 *
 * Eight characters: seven digits and a trailing letter (M, G, A, P, L, H, B, or Z). The letter
 * encodes the geographic origin and registration context: A foreigner with eRes Card; B Maltese
 * births registered in the 1800s; G Gozitan births registered in the 1900s; H Gozitan births
 * registered in the 2000s; L Maltese births registered in the 2000s; M Maltese births registered in
 * the 1900s; P Maltese citizens registered without an original birth certificate from their country
 * of birth; Z Gozitan births registered in the 1800s.
 *
 * Seven digits and a letter, one of A, B, G, H, L, M, P or Z, which records the place and era of
 * registration. No check digit is published.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * The constructor is private: the only ways to make a value are [parse] and [parseOrNull], and
 * both validate first, so holding one proves the value is well formed. Equality uses the compact
 * form, so two spellings of the same identifier are equal. This is a plain class rather than a
 * value class so that Java callers see ordinary method names.
 *
 * This package is the Kotlin twin of the Rust crate `malta-national-identification-number`: same
 * rules, same error kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * ```kotlin
 * MaltaNationalIdentificationNumber.validate("0123456M") // null
 * MaltaNationalIdentificationNumber.parse("0123456M").value // "0123456M"
 * ```
 *
 * @property value The identifier in its [compact] form.
 */
class MaltaNationalIdentificationNumber private constructor(val value: String) : Comparable<MaltaNationalIdentificationNumber> {
    /** True when both hold the same compact form. */
    override fun equals(other: Any?): Boolean = other is MaltaNationalIdentificationNumber && value == other.value

    override fun hashCode(): Int = value.hashCode()

    /** Orders by the compact form. */
    override fun compareTo(other: MaltaNationalIdentificationNumber): Int = value.compareTo(other.value)

    /** The [compact] form, without separators. */
    override fun toString(): String = value

    companion object {
        /**
         * Validates a National Identification Number (Malta). The value is first
         * reduced to its [compact] form; the rules then run in order and the first one broken is
         * returned. The errors this identifier can report, in that order:
         *
         * - [ErrorKind.CHARACTERS]: a character outside the identifier's alphabet, such as a letter
         *   where only digits belong, a lower-case letter, or a symbol.
         * - [ErrorKind.LENGTH]: too few or too many characters once separators are removed.
         * - [ErrorKind.STRUCTURE]: a rule of the scheme is broken, such as an unassigned prefix, a
         *   reserved block, a region code that does not exist, or a serial that is never issued.
         *
         * @param value the identifier as typed or stored, with or without separators
         * @return null when every rule passes, otherwise the first rule broken. A passing value is
         *     well formed; it is not proof that the identifier was issued.
         */
        @JvmStatic
        fun validate(value: String): ErrorKind? =
            // Separators are removed first, then the identifier's own rules run on what remains.
            validateCompact(compactUnchecked(value))

        /**
         * True when [validate] accepts the identifier.
         *
         * @param value the identifier as typed or stored
         */
        @JvmStatic
        fun isValid(value: String): Boolean = validate(value) == null

        /**
         * The identifier with its separators (space, dot, dash, slash) removed; nothing else is
         * touched.
         *
         * [validate] calls this first, and [MaltaNationalIdentificationNumber] stores its result.
         * It never fails on a string: validation, not normalization, decides whether a value is
         * acceptable. Applying it twice gives the same result as applying it once.
         *
         * @param value the identifier as typed or stored
         * @return the compact form
         */
        @JvmStatic
        fun compact(value: String): String = compactUnchecked(value)

        /**
         * Validates the identifier and keeps its [compact] form.
         *
         * @param value the identifier as typed or stored
         * @return the validated identifier
         * @throws IdentifierException naming the first rule broken
         */
        @JvmStatic
        fun parse(value: String): MaltaNationalIdentificationNumber {
            validate(value)?.let { throw IdentifierException(it) }
            return MaltaNationalIdentificationNumber(compactUnchecked(value))
        }

        /**
         * Like [parse], but returns null instead of throwing for an invalid value.
         *
         * @param value the identifier as typed or stored
         * @return the validated identifier, or null
         */
        @JvmStatic
        fun parseOrNull(value: String): MaltaNationalIdentificationNumber? = if (isValid(value)) MaltaNationalIdentificationNumber(compactUnchecked(value)) else null

        // -------------------------------------------------------------------------------------
        // The validator. It receives the compact form and applies the scheme's rules in order,
        // returning the first rule broken, or null when every rule passes. It returns exactly
        // what the Rust crate's validator returns for the same input.

        private fun validateCompact(s: String): ErrorKind? {
            // Only digits and upper-case letters may appear; anything else is a Characters error.
            if (!isUpperAlnum(s)) {
                return ErrorKind.CHARACTERS
            }
            // Seven digits plus one suffix letter make eight characters.
            if (s.length != 8) {
                return ErrorKind.LENGTH
            }
            // Positions 0-6 must be digits and position 7 one of the eight registration suffix
            // letters; any other letter there is a Structure error. No check digit is applied because
            // none is published.
            return if (isDigits(s.substring(0, 7)) && "ABGHLMPZ".indexOf(s[7]) >= 0) null else ErrorKind.STRUCTURE
        }

        /** Separators removed; see [compact]. */
        private fun compactUnchecked(value: String): String = stripSeparators(value)
    }
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier package carries its own copy of the helpers it uses, so the
// packages share no code and have no dependencies beyond the Kotlin standard library.

/** The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched. */
private fun stripSeparators(value: String): String =
    value.filter { it != ' ' && it != '.' && it != '-' && it != '/' }

/** True when [s] is non-empty and every character is an ASCII digit. */
private fun isDigits(s: String): Boolean = s.isNotEmpty() && s.all { it in '0'..'9' }

/** True when [s] is non-empty and every character is an ASCII digit or upper-case letter. */
private fun isUpperAlnum(s: String): Boolean =
    s.isNotEmpty() && s.all { it in '0'..'9' || it in 'A'..'Z' }
