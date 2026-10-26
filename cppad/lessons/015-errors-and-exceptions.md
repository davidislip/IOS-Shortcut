---
id: 37
title: Reading optional results safely
concept: optional string, bounds checking, value_or, value, one-based positions
minutes: 12
source: A Tour of C++
source_pages: 27-28
---
# Reading optional results safely

An optional lets a lookup fail without stopping the program. This ride adds the reverse lookup: turn a stop number into a station name, or give a readable fallback.

## Check, then retrieve

For an optional `result`, `if (result)` followed by `*result` lets the caller handle both cases explicitly. When both cases need the same operation, `result.value_or("none")` returns the contained string or the supplied default.

Choose a fallback that makes sense. Showing `none` for a missing station is clear; quietly using zero for a missing fare might conceal a problem.

The similarly named `result.value()` checks presence too, but reports absence by throwing. In this app that aborts the program because exceptions are disabled. It is not a substitute for deciding how absence should be handled.

> ⚠️ Neither `*result` nor pointer-style `result->member` checks presence. Use those only after a successful test. Prefer value_or when an ordinary fallback is the intended result.

## Convert a stop number into an index

People number the stations from 1. Vectors number their elements from 0. First validate that the requested number lies from 1 through `std::ssize(line)`, inclusive. Only then read `line[number - 1]`.

Checking before the subtraction and access keeps zero, negatives and numbers beyond the line from reaching unchecked indexing. A valid station name automatically becomes a `std::optional<std::string>` on return.

## Exercise: Reverse the lookup

The previous station search and all output are supplied. Complete only `stop_name`: return nullopt outside the valid range, otherwise return the indexed name. The two final output lines use value_or to handle both a present and an absent result.

On Run, enter the three names below; Check supplies them automatically.

```stdin
Dundas Spadina Union
```

```expected
Dundas: stop 4
Spadina: not on this line
Union: stop 1
stop 2: King
stop 9: none
```

```cpp starter
#include <iostream>
#include <optional>
#include <string>
#include <vector>

std::optional<int> stop_number(const std::vector<std::string>& line,
                               const std::string& name) {
    int number {1};
    for (const auto& station : line) {
        if (station == name) {
            return number;
        }
        ++number;
    }
    return std::nullopt;
}

std::optional<std::string> stop_name(const std::vector<std::string>& line,
                                     int number) {
    // TODO: validate the stop number, then return the matching name.
    return std::nullopt;
}

int main() {
    const std::vector<std::string> line {"Union", "King", "Queen", "Dundas",
                                         "College", "Wellesley", "Bloor"};
    for (int i = 0; i < 3; ++i) {
        std::string name;
        std::cin >> name;
        std::optional<int> stop {stop_number(line, name)};
        if (stop) {
            std::cout << name << ": stop " << *stop << '\n';
        } else {
            std::cout << name << ": not on this line\n";
        }
    }
    std::cout << "stop 2: " << stop_name(line, 2).value_or("none") << '\n';
    std::cout << "stop 9: " << stop_name(line, 9).value_or("none") << '\n';
}
```

```cpp solution
#include <iostream>
#include <optional>
#include <string>
#include <vector>

std::optional<int> stop_number(const std::vector<std::string>& line,
                               const std::string& name) {
    int number {1};
    for (const auto& station : line) {
        if (station == name) {
            return number;
        }
        ++number;
    }
    return std::nullopt;
}

std::optional<std::string> stop_name(const std::vector<std::string>& line,
                                     int number) {
    if (number < 1 || number > std::ssize(line)) {
        return std::nullopt;
    }
    return line[number - 1];
}

int main() {
    const std::vector<std::string> line {"Union", "King", "Queen", "Dundas",
                                         "College", "Wellesley", "Bloor"};
    for (int i = 0; i < 3; ++i) {
        std::string name;
        std::cin >> name;
        std::optional<int> stop {stop_number(line, name)};
        if (stop) {
            std::cout << name << ": stop " << *stop << '\n';
        } else {
            std::cout << name << ": not on this line\n";
        }
    }
    std::cout << "stop 2: " << stop_name(line, 2).value_or("none") << '\n';
    std::cout << "stop 9: " << stop_name(line, 9).value_or("none") << '\n';
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
