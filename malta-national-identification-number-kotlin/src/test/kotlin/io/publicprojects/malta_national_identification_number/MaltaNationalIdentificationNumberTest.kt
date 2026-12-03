package io.publicprojects.malta_national_identification_number

import io.publicprojects.malta_national_identification_number.MaltaNationalIdentificationNumber.Companion.compact
import io.publicprojects.malta_national_identification_number.MaltaNationalIdentificationNumber.Companion.isValid
import io.publicprojects.malta_national_identification_number.MaltaNationalIdentificationNumber.Companion.parse
import io.publicprojects.malta_national_identification_number.MaltaNationalIdentificationNumber.Companion.parseOrNull
import io.publicprojects.malta_national_identification_number.MaltaNationalIdentificationNumber.Companion.validate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

class MaltaNationalIdentificationNumberTest {
    /** Every worked example in spec/index.md, with its documented result (null when valid). */
    private val worked: List<Pair<String, ErrorKind?>> = listOf(
            "0123456M" to null,
            "0123456" to ErrorKind.LENGTH,
            "A123456M" to ErrorKind.STRUCTURE,
            "\u00a7123456M" to ErrorKind.CHARACTERS,
    )

    /** Asserts the result of validate for one value; a null expected kind means valid. */
    private fun expect(value: String, expected: ErrorKind?) {
        assertEquals(expected, validate(value), value)
    }

    @Test
    fun exampleIsValidAndEveryConstructorAgrees() {
        expect("0123456M", null)
        assertTrue(isValid("0123456M"))
        val id = parse("0123456M")
        assertEquals(compact("0123456M"), id.value)
        assertEquals("0123456M", id.value)
        assertEquals(id.value, id.toString())
        assertEquals(id, parseOrNull("0123456M"))
        assertEquals(id.hashCode(), assertNotNull(parseOrNull("0123456M")).hashCode())
        assertEquals(0, id.compareTo(parse("0123456M")))
    }

    @Test
    fun workedExamples() {
        for ((value, expected) in worked) {
            expect(value, expected)
            assertEquals(expected == null, isValid(value), value)
            if (expected == null) {
                assertEquals(compact(value), parse(value).value, value)
            } else {
                val thrown = assertFailsWith<IdentifierException>(value) { parse(value) }
                assertEquals(expected, thrown.kind, value)
                assertNull(parseOrNull(value), value)
            }
        }
    }

    @Test
    fun compactIsIdempotent() {
        for ((value, expected) in worked) {
            val once = compact(value)
            assertEquals(once, compact(once), value)
            expect(once, expected)
        }
    }

    @Test
    fun validationIsTotal() {
        val chars = "0123456M".codePoints().toArray().map { String(Character.toChars(it)) }
        for (i in chars.indices) {
            for (replacement in listOf("\u00e9", "\u20ac", "\ud835\udfd8", "\u0000", "a", "Z", "-", " ")) {
                val value = chars.toMutableList().also { it[i] = replacement }.joinToString("")
                validate(value)
                compact(value)
            }
        }
        for (i in 0 until chars.size - 1) {
            for (replacement in listOf("\u00e9", "\u00df", "\u00d1", "\ud835\udfd8")) {
                val value = chars.subList(0, i).joinToString("") + replacement +
                    chars.subList(i + 2, chars.size).joinToString("")
                validate(value)
            }
        }
        for (n in 0 until 40) {
            for (c in listOf("0", "9", "A", "\u00e9", "\u20ac", "\u00a7")) {
                validate(c.repeat(n))
            }
        }
    }

    @Test
    fun errorsNameTheRuleAndNeverEchoTheInput() {
        expect("\u00a7123456M", ErrorKind.CHARACTERS)
        val thrown = assertFailsWith<IdentifierException> { parse("\u00a7123456M") }
        assertEquals(ErrorKind.CHARACTERS, thrown.kind)
        assertEquals(ErrorKind.CHARACTERS.description, thrown.message)
        assertFalse(assertNotNull(thrown.message).contains("\u00a7"))
        assertEquals("the check digit or check letter does not match", ErrorKind.CHECKSUM.description)
        assertEquals(
            listOf(ErrorKind.CHARACTERS, ErrorKind.LENGTH, ErrorKind.CHECKSUM, ErrorKind.DATE, ErrorKind.STRUCTURE),
            ErrorKind.entries.toList(),
        )
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    @Test
    fun coversWorkedCases() {
        expect("0123456", ErrorKind.LENGTH)
        expect("A123456M", ErrorKind.STRUCTURE)
    }
}
