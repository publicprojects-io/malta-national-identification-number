/**
 * Validate the National Identification Number of Malta (Numru tal-Identità).
 *
 * <p>Eight characters: seven digits and a trailing letter (M, G, A, P, L, H, B, or Z). The letter
 * encodes the geographic origin and registration context: A foreigner with eRes Card; B Maltese
 * births registered in the 1800s; G Gozitan births registered in the 1900s; H Gozitan births
 * registered in the 2000s; L Maltese births registered in the 2000s; M Maltese births registered in
 * the 1900s; P Maltese citizens registered without an original birth certificate from their country
 * of birth; Z Gozitan births registered in the 1800s.
 *
 * <p>Seven digits and a letter, one of A, B, G, H, L, M, P or Z, which records the place and era of
 * registration. No check digit is published.
 *
 * <p>The rules are tried in order and the first one broken is reported:
 *
 * <ul>
 *   <li>{@link ErrorKind#CHARACTERS}: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.</li>
 *   <li>{@link ErrorKind#LENGTH}: too few or too many characters once separators are removed.</li>
 *   <li>{@link ErrorKind#STRUCTURE}: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.</li>
 * </ul>
 *
 * <p>Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A
 * value that passes is well formed; it does not prove that the identifier was issued.
 *
 * <p>This package is the Java twin of the Rust crate {@code malta-national-identification-number}: same rules, same error
 * kinds, same worked examples. The contract is in {@code spec/index.md}.
 */
package io.publicprojects.malta_national_identification_number;
