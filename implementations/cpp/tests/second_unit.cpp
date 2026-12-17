// A second translation unit that includes the header. The test program links it with
// test_malta_national_identification_number.cpp, which proves that every function in the header is inline: a function that
// is not would be defined twice and fail to link.

#include <publicprojects/malta_national_identification_number.hpp>

#include <string_view>

bool second_unit_is_valid(std::string_view value);

bool second_unit_is_valid(std::string_view value) {
    return publicprojects::malta_national_identification_number::is_valid(value);
}
