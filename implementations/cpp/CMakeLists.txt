cmake_minimum_required(VERSION 3.16)

project(malta_national_identification_number
  VERSION 0.1.1
  DESCRIPTION "Validate the National Identification Number of Malta"
  HOMEPAGE_URL "https://github.com/publicprojects-io/malta-national-identification-number/tree/main/implementations/cpp"
  LANGUAGES CXX)

include(GNUInstallDirs)

# The header-only library: link publicprojects::malta_national_identification_number to get the include path and C++17.
add_library(malta_national_identification_number INTERFACE)
add_library(publicprojects::malta_national_identification_number ALIAS malta_national_identification_number)
target_include_directories(malta_national_identification_number INTERFACE
  $<BUILD_INTERFACE:${CMAKE_CURRENT_SOURCE_DIR}/include>
  $<INSTALL_INTERFACE:${CMAKE_INSTALL_INCLUDEDIR}>)
target_compile_features(malta_national_identification_number INTERFACE cxx_std_17)

# cmake --install puts the header and a package configuration in place, so that
# find_package(malta_national_identification_number CONFIG REQUIRED) provides publicprojects::malta_national_identification_number.
install(TARGETS malta_national_identification_number EXPORT malta_national_identification_number-targets)
install(DIRECTORY include/ DESTINATION ${CMAKE_INSTALL_INCLUDEDIR})
install(EXPORT malta_national_identification_number-targets
  FILE malta_national_identification_numberConfig.cmake
  NAMESPACE publicprojects::
  DESTINATION ${CMAKE_INSTALL_LIBDIR}/cmake/malta_national_identification_number)

# The tests build only when this is the top-level project, not when it is fetched by another.
if(CMAKE_SOURCE_DIR STREQUAL CMAKE_CURRENT_SOURCE_DIR)
  option(BUILD_TESTING "Build the tests" ON)
  if(BUILD_TESTING)
    enable_testing()
    add_executable(test_malta_national_identification_number tests/test_malta_national_identification_number.cpp tests/second_unit.cpp)
    target_link_libraries(test_malta_national_identification_number PRIVATE publicprojects::malta_national_identification_number)
    set_target_properties(test_malta_national_identification_number PROPERTIES CXX_EXTENSIONS OFF)
    if(MSVC)
      target_compile_options(test_malta_national_identification_number PRIVATE /W4 /WX /utf-8)
    else()
      target_compile_options(test_malta_national_identification_number PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion -Wshadow)
    endif()
    add_test(NAME test_malta_national_identification_number COMMAND test_malta_national_identification_number)
  endif()
endif()
