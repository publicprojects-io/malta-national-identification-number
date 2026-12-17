import Foundation
import XCTest
import PublicProjectsMaltaNationalIdentificationNumber

final class MaltaNationalIdentificationNumberTests: XCTestCase {
    /// Every worked example in spec/index.md, with its documented result (nil when valid).
    let worked: [(String, ErrorKind?)] = [
        ("0123456M", nil),
        ("0123456", .length),
        ("A123456M", .structure),
        ("§123456M", .characters),
    ]

    /// Asserts the result of `validate` for one value; nil means valid.
    func expect(_ value: String, _ want: ErrorKind?, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertEqual(MaltaNationalIdentificationNumber.validate(value), want, "validate(\(value.debugDescription))", file: file, line: line)
    }

    /// Asserts that two strings have the same UTF-8 bytes (String == would allow canonical
    /// equivalents).
    func sameBytes(_ a: String, _ b: String, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertEqual(Array(a.utf8), Array(b.utf8), "\(a.debugDescription) != \(b.debugDescription)", file: file, line: line)
    }

    func testExampleIsValidAndEveryConstructorAgrees() throws {
        expect("0123456M", nil)
        XCTAssertTrue(MaltaNationalIdentificationNumber.isValid("0123456M"))
        let id = try MaltaNationalIdentificationNumber.parse("0123456M")
        sameBytes(id.value, MaltaNationalIdentificationNumber.compact("0123456M"))
        sameBytes(id.value, "0123456M")
        sameBytes(id.description, id.value)
        XCTAssertEqual(MaltaNationalIdentificationNumber("0123456M"), id)
        XCTAssertEqual(MaltaNationalIdentificationNumber(id.description), id)
        XCTAssertEqual(try MaltaNationalIdentificationNumber.parse(MaltaNationalIdentificationNumber.compact("0123456M")), id, "two spellings of one identifier differ")
        XCTAssertEqual(Set([id, try MaltaNationalIdentificationNumber.parse(MaltaNationalIdentificationNumber.compact("0123456M"))]).count, 1)
        XCTAssertFalse(id < id)
        let data = try JSONEncoder().encode([id])
        let encoder = JSONEncoder()
        encoder.outputFormatting = .withoutEscapingSlashes
        XCTAssertEqual(String(decoding: try encoder.encode([id]), as: UTF8.self), "[\"0123456M\"]")
        XCTAssertEqual(try JSONDecoder().decode([MaltaNationalIdentificationNumber].self, from: data), [id])
        XCTAssertThrowsError(try JSONDecoder().decode([MaltaNationalIdentificationNumber].self, from: Data("[\"§123456M\"]".utf8)))
    }

    func testWorkedExamples() {
        for (value, want) in worked {
            expect(value, want)
            XCTAssertEqual(MaltaNationalIdentificationNumber.isValid(value), want == nil, "isValid(\(value.debugDescription)) disagrees with validate")
            XCTAssertEqual(MaltaNationalIdentificationNumber(value) == nil, want != nil)
            do {
                let id = try MaltaNationalIdentificationNumber.parse(value)
                XCTAssertNil(want, "parse(\(value.debugDescription)) accepted")
                sameBytes(id.value, MaltaNationalIdentificationNumber.compact(value))
            } catch {
                XCTAssertEqual(error as? ErrorKind, want, "parse(\(value.debugDescription)) threw \(error)")
            }
        }
    }

    func testCompactIsIdempotent() {
        for (value, want) in worked {
            let once = MaltaNationalIdentificationNumber.compact(value)
            sameBytes(MaltaNationalIdentificationNumber.compact(once), once)
            expect(once, want)
        }
    }

    func testValidationIsTotal() {
        let scalars = Array("0123456M".unicodeScalars)
        let replacements: [Unicode.Scalar] = ["é", "€", "𝟘", "\u{0}", "a", "Z", "-", " ", "\u{301}"]
        for i in scalars.indices {
            for r in replacements {
                var copied = scalars
                copied[i] = r
                let value = String(String.UnicodeScalarView(copied))
                _ = MaltaNationalIdentificationNumber.validate(value)
                _ = MaltaNationalIdentificationNumber.compact(value)
                _ = MaltaNationalIdentificationNumber(value)
            }
        }
        for i in 0..<max(scalars.count - 1, 0) {
            for r in ["é", "ß", "Ñ", "𝟘", "e\u{301}", "🇬🇧"] {
                let value = String(String.UnicodeScalarView(scalars[..<i])) + r + String(String.UnicodeScalarView(scalars[(i + 2)...]))
                _ = MaltaNationalIdentificationNumber.validate(value)
            }
        }
        for n in 0..<40 {
            for c in ["0", "9", "A", "é", "€", "§"] {
                _ = MaltaNationalIdentificationNumber.validate(String(repeating: c, count: n))
            }
        }
        // Swift strings are always valid Unicode; decoding invalid UTF-8 gives U+FFFD.
        _ = MaltaNationalIdentificationNumber.validate(String(decoding: [0xFF, 0xFE], as: UTF8.self))
    }

    func testErrorsNameTheRuleAndNeverEchoTheInput() {
        let error = MaltaNationalIdentificationNumber.validate("§123456M")
        XCTAssertEqual(error, .characters)
        XCTAssertEqual(error?.description, "characters that cannot appear in this identifier")
        XCTAssertFalse(String(describing: error).contains("§"))
        XCTAssertEqual(ErrorKind.checksum.description, "the check digit or check letter does not match")
        XCTAssertEqual(ErrorKind.allCases.map(\.rawValue), ["Characters", "Length", "Checksum", "Date", "Structure"])
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    func testCoversWorkedCases() {
        expect("0123456", .length)
        expect("A123456M", .structure)
    }
}
