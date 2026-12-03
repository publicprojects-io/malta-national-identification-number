/*
 * malta_national_identification_number.c: the National Identification Number (Malta) validator.
 *
 * The C twin of the Rust crate malta-national-identification-number; the public API is documented
 * in include/malta_national_identification_number.h and
 * the contract in spec/index.md. Every helper here is static: the only visible symbols are the
 * malta_national_identification_number_ functions declared in the header.
 */
#include "malta_national_identification_number.h"

#include <stdint.h>
#include <stdlib.h>
#include <string.h>

/* The size of the stack buffer validation compacts into. A longer compact form (far longer
 * than any identifier) is built on the heap, so that the answer is the Rust crate's for every
 * input, however long. */
#define COMPACT_STACK_BUFFER 256

/* ---------------------------------------------------------------------------------------------
 * Private helpers. Each identifier library carries its own copy of the helpers it uses, so the
 * libraries share no code and have no dependencies. */

/* Writes byte c at position at of a compact form being built in out (out_size bytes), when it
 * fits with room left for the terminating NUL; otherwise does nothing. Every compact function
 * writes through emit, so a short buffer is never overrun, and returns the full length. */
static void emit(char *out, size_t out_size, size_t at, char c) {
    if (out != NULL && at + 1 < out_size) {
        out[at] = c;
    }
}

/* The identifier (length bytes) with its separators (space, dot, dash, slash) removed; nothing
 * else is touched. Writes what fits into out (see emit) and returns the full length. */
static size_t strip_separators(const char *value, size_t length, char *out, size_t out_size) {
    size_t len = 0;
    for (size_t i = 0; i < length; i++) {
        char c = value[i];
        if (c != ' ' && c != '.' && c != '-' && c != '/') {
            emit(out, out_size, len++, c);
        }
    }
    return len;
}

/* True when byte c is an ASCII digit. */
static bool is_digit(char c) {
    return c >= '0' && c <= '9';
}

/* True when byte c is an ASCII upper-case letter. */
static bool is_upper_letter(char c) {
    return c >= 'A' && c <= 'Z';
}

/* True when s (n bytes) is non-empty and every byte is an ASCII digit. */
static bool is_digits(const char *s, size_t n) {
    if (n == 0) {
        return false;
    }
    for (size_t i = 0; i < n; i++) {
        if (!is_digit(s[i])) {
            return false;
        }
    }
    return true;
}

/* True when s (n bytes) is non-empty and every byte is an ASCII digit or upper-case letter. */
static bool is_upper_alnum(const char *s, size_t n) {
    if (n == 0) {
        return false;
    }
    for (size_t i = 0; i < n; i++) {
        if (!is_digit(s[i]) && !is_upper_letter(s[i])) {
            return false;
        }
    }
    return true;
}

/* True when byte c is one of the bytes of the NUL-terminated set (Rust's b"...".contains(&c)).
 * The NUL byte itself is never in the set. */
static bool byte_in(char c, const char *set) {
    for (size_t i = 0; set[i] != '\0'; i++) {
        if (set[i] == c) {
            return true;
        }
    }
    return false;
}

/* ---------------------------------------------------------------------------------------------
 * The compact form, built into a caller's buffer. */

static size_t compact_unchecked(const char *value, size_t length, char *out, size_t out_size);

/* The compact form of value (length bytes) as a NUL-terminated string of *len bytes: in buf
 * (buf_size bytes) when it fits, otherwise in a new heap block that the caller frees. NULL only
 * when that heap allocation fails. */
static char *compact_view(const char *value, size_t length, char *buf, size_t buf_size, size_t *len) {
    size_t n = compact_unchecked(value, length, buf, buf_size);
    *len = n;
    if (n < buf_size) {
        buf[n] = '\0';
        return buf;
    }
    char *heap = malloc(n + 1);
    if (heap == NULL) {
        return NULL;
    }
    (void)compact_unchecked(value, length, heap, n + 1);
    heap[n] = '\0';
    return heap;
}

/* ---------------------------------------------------------------------------------------------
 * The validator. It receives the compact form (s, n bytes; s[n] is NUL) and applies the
 * scheme's rules in order, returning the first rule broken, or
 * MALTA_NATIONAL_IDENTIFICATION_NUMBER_OK when every rule passes. It
 * returns exactly what the Rust crate's validator returns for the same input. */

static malta_national_identification_number_result validate_compact(const char *s, size_t n) {
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if (!is_upper_alnum(s, n)) {
        return MALTA_NATIONAL_IDENTIFICATION_NUMBER_CHARACTERS;
    }
    // Seven digits plus one suffix letter make eight characters.
    if (n != 8) {
        return MALTA_NATIONAL_IDENTIFICATION_NUMBER_LENGTH;
    }
    // Positions 0-6 must be digits and position 7 one of the eight registration suffix
    // letters; any other letter there is a Structure error. No check digit is applied because
    // none is published.
    if (is_digits(s, 7) && byte_in(s[7], "ABGHLMPZ")) {
        return MALTA_NATIONAL_IDENTIFICATION_NUMBER_OK;
    }
    return MALTA_NATIONAL_IDENTIFICATION_NUMBER_STRUCTURE;
}

/* Removes separators; see the public compact function. */
static size_t compact_unchecked(const char *value, size_t length, char *out, size_t out_size) {
    return strip_separators(value, length, out, out_size);
}

/* ---------------------------------------------------------------------------------------------
 * The public API. */

malta_national_identification_number_result malta_national_identification_number_validate(const char *value) {
    if (value == NULL) {
        return MALTA_NATIONAL_IDENTIFICATION_NUMBER_CHARACTERS;
    }
    return malta_national_identification_number_validate_n(value, strlen(value));
}

malta_national_identification_number_result malta_national_identification_number_validate_n(const char *value, size_t length) {
    if (value == NULL) {
        return MALTA_NATIONAL_IDENTIFICATION_NUMBER_CHARACTERS;
    }
    /* Separators are removed first, then the identifier's own rules run on what remains. */
    char buf[COMPACT_STACK_BUFFER];
    size_t n;
    char *s = compact_view(value, length, buf, sizeof buf, &n);
    if (s == NULL) {
        /* Only a compact form of COMPACT_STACK_BUFFER bytes or more reaches the heap, and no
         * identifier is that long. */
        return MALTA_NATIONAL_IDENTIFICATION_NUMBER_LENGTH;
    }
    malta_national_identification_number_result result = validate_compact(s, n);
    if (s != buf) {
        free(s);
    }
    return result;
}

bool malta_national_identification_number_is_valid(const char *value) {
    return malta_national_identification_number_validate(value) == MALTA_NATIONAL_IDENTIFICATION_NUMBER_OK;
}

bool malta_national_identification_number_is_valid_n(const char *value, size_t length) {
    return malta_national_identification_number_validate_n(value, length) == MALTA_NATIONAL_IDENTIFICATION_NUMBER_OK;
}

size_t malta_national_identification_number_compact(const char *value, char *out, size_t out_size) {
    return malta_national_identification_number_compact_n(value, value == NULL ? 0 : strlen(value), out, out_size);
}

size_t malta_national_identification_number_compact_n(const char *value, size_t length, char *out, size_t out_size) {
    if (out == NULL) {
        out_size = 0;
    }
    size_t n = value == NULL ? 0 : compact_unchecked(value, length, out, out_size);
    if (out_size > 0) {
        out[n < out_size ? n : out_size - 1] = '\0';
    }
    return n;
}

malta_national_identification_number_result malta_national_identification_number_parse(const char *value, malta_national_identification_number_value *out) {
    if (out == NULL) {
        return MALTA_NATIONAL_IDENTIFICATION_NUMBER_CHARACTERS;
    }
    out->compact[0] = '\0';
    malta_national_identification_number_result result = malta_national_identification_number_validate(value);
    if (result != MALTA_NATIONAL_IDENTIFICATION_NUMBER_OK) {
        return result;
    }
    if (malta_national_identification_number_compact(value, out->compact, sizeof out->compact) >= sizeof out->compact) {
        /* Unreachable: no valid compact form is that long. */
        out->compact[0] = '\0';
        return MALTA_NATIONAL_IDENTIFICATION_NUMBER_LENGTH;
    }
    return MALTA_NATIONAL_IDENTIFICATION_NUMBER_OK;
}

const char *malta_national_identification_number_describe(malta_national_identification_number_result result) {
    switch (result) {
    case MALTA_NATIONAL_IDENTIFICATION_NUMBER_OK:
        return "valid";
    case MALTA_NATIONAL_IDENTIFICATION_NUMBER_CHARACTERS:
        return "characters that cannot appear in this identifier";
    case MALTA_NATIONAL_IDENTIFICATION_NUMBER_LENGTH:
        return "the wrong number of characters";
    case MALTA_NATIONAL_IDENTIFICATION_NUMBER_CHECKSUM:
        return "the check digit or check letter does not match";
    case MALTA_NATIONAL_IDENTIFICATION_NUMBER_DATE:
        return "an embedded date that is not a real calendar date";
    case MALTA_NATIONAL_IDENTIFICATION_NUMBER_STRUCTURE:
        return "a structural rule of the scheme is broken";
    }
    return "unknown result";
}
