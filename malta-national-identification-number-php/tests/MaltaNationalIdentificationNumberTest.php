<?php

declare(strict_types=1);

namespace PublicProjects\MaltaNationalIdentificationNumber\Tests;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PublicProjects\MaltaNationalIdentificationNumber\ErrorKind;
use PublicProjects\MaltaNationalIdentificationNumber\IdentifierException;
use PublicProjects\MaltaNationalIdentificationNumber\MaltaNationalIdentificationNumber;

final class MaltaNationalIdentificationNumberTest extends TestCase
{
    /**
     * Every worked example in spec/index.md, with its documented result (null when valid).
     *
     * @return list<array{string, ?ErrorKind}>
     */
    public static function worked(): array
    {
        return [
            ['0123456M', null],
            ['0123456', ErrorKind::Length],
            ['A123456M', ErrorKind::Structure],
            ['§123456M', ErrorKind::Characters],
        ];
    }

    /**
     * Asserts the result of validate for one value; a null expected kind means valid.
     */
    private function expect(string $value, ?ErrorKind $expected): void
    {
        self::assertSame($expected, MaltaNationalIdentificationNumber::validate($value), $value);
    }

    public function testExampleIsValidAndEveryConstructorAgrees(): void
    {
        $this->expect('0123456M', null);
        self::assertTrue(MaltaNationalIdentificationNumber::isValid('0123456M'));
        $id = MaltaNationalIdentificationNumber::parse('0123456M');
        self::assertSame(MaltaNationalIdentificationNumber::compact('0123456M'), $id->value());
        self::assertSame('0123456M', $id->value());
        self::assertSame($id->value(), (string) $id);
        $again = MaltaNationalIdentificationNumber::tryParse('0123456M');
        self::assertNotNull($again);
        self::assertTrue($id->equals($again));
        self::assertTrue($id->equals(MaltaNationalIdentificationNumber::parse(MaltaNationalIdentificationNumber::compact('0123456M'))));
        self::assertFalse($id->equals($id->value()));
        self::assertSame('"0123456M"', json_encode($id, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    }

    #[DataProvider('worked')]
    public function testWorkedExamples(string $value, ?ErrorKind $expected): void
    {
        $this->expect($value, $expected);
        self::assertSame($expected === null, MaltaNationalIdentificationNumber::isValid($value));
        if ($expected === null) {
            self::assertSame(MaltaNationalIdentificationNumber::compact($value), MaltaNationalIdentificationNumber::parse($value)->value());
        } else {
            try {
                MaltaNationalIdentificationNumber::parse($value);
                self::fail('parse accepted an invalid value');
            } catch (IdentifierException $e) {
                self::assertSame($expected, $e->kind());
            }
            self::assertNull(MaltaNationalIdentificationNumber::tryParse($value));
        }
    }

    #[DataProvider('worked')]
    public function testCompactIsIdempotent(string $value, ?ErrorKind $expected): void
    {
        $once = MaltaNationalIdentificationNumber::compact($value);
        self::assertSame($once, MaltaNationalIdentificationNumber::compact($once));
        $this->expect($once, $expected);
    }

    public function testValidationIsTotal(): void
    {
        $chars = preg_split('//u', '0123456M', -1, PREG_SPLIT_NO_EMPTY);
        self::assertIsArray($chars);
        $n = count($chars);
        $values = [];
        for ($i = 0; $i < $n; $i++) {
            foreach (['é', '€', '𝟘', "\0", 'a', 'Z', '-', ' '] as $replacement) {
                $copy = $chars;
                $copy[$i] = $replacement;
                $values[] = implode('', $copy);
            }
        }
        for ($i = 0; $i + 1 < $n; $i++) {
            foreach (['é', 'ß', 'Ñ', '𝟘'] as $replacement) {
                $values[] = implode('', array_slice($chars, 0, $i)) . $replacement . implode('', array_slice($chars, $i + 2));
            }
        }
        for ($k = 0; $k < 40; $k++) {
            foreach (['0', '9', 'A', 'é', '€', '§'] as $c) {
                $values[] = str_repeat($c, $k);
            }
        }
        // Invalid UTF-8 is a PHP string too.
        $values[] = "\xff\xfe";
        foreach ($values as $value) {
            $result = MaltaNationalIdentificationNumber::validate($value);
            self::assertSame($result === null, MaltaNationalIdentificationNumber::isValid($value));
            $once = MaltaNationalIdentificationNumber::compact($value);
            self::assertSame($once, MaltaNationalIdentificationNumber::compact($once));
            self::assertSame($result, MaltaNationalIdentificationNumber::validate($once));
        }
    }

    public function testErrorsNameTheRuleAndNeverEchoTheInput(): void
    {
        $this->expect('§123456M', ErrorKind::Characters);
        try {
            MaltaNationalIdentificationNumber::parse('§123456M');
            self::fail('parse accepted an invalid value');
        } catch (IdentifierException $e) {
            self::assertSame(ErrorKind::Characters, $e->kind());
            self::assertSame(ErrorKind::Characters->description(), $e->getMessage());
            self::assertStringNotContainsString('§', $e->getMessage());
        }
        self::assertSame('the check digit or check letter does not match', ErrorKind::Checksum->description());
        self::assertSame(
            [ErrorKind::Characters, ErrorKind::Length, ErrorKind::Checksum, ErrorKind::Date, ErrorKind::Structure],
            ErrorKind::cases(),
        );
        foreach (ErrorKind::cases() as $kind) {
            self::assertSame($kind->name, $kind->value);
        }
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    public function testCoversWorkedCases(): void
    {
        $this->expect('0123456', ErrorKind::Length);
        $this->expect('A123456M', ErrorKind::Structure);
    }
}
