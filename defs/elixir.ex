# ==== malta-national-identification-number
defp validate_compact(s) do
  cond do
    # Only digits and upper-case letters may appear; anything else is a Characters error.
    not is_upper_alnum(s) ->
      {:error, :characters}

    # Seven digits plus one suffix letter make eight characters.
    byte_size(s) != 8 ->
      {:error, :length}

    # Positions 0-6 must be digits and position 7 one of the eight registration suffix
    # letters; any other letter there is a Structure error. No check digit is applied because
    # none is published.
    is_digits(binary_part(s, 0, 7)) and :binary.at(s, 7) in ~c"ABGHLMPZ" ->
      :ok

    true ->
      {:error, :structure}
  end
end
# TESTS
test "covers worked cases" do
  expect("0123456", :length)
  expect("A123456M", :structure)
end
