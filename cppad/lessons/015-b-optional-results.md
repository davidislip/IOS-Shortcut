---
id: 36
title: Returning a value or nothing
concept: std::optional, std::nullopt, checking optional, dereferencing optional
minutes: 12
source: A Tour of C++
source_pages: 27-28
---
# Returning a value or nothing

A station lookup needs to return a stop number, but the name might not be on this line. Returning -1 would disguise failure as an ordinary number. **`std::optional<int>`** states both possibilities in the type: one int, or no value.

Include `<optional>`. A function with an optional return type can return a normal int, which becomes a present value, or `std::nullopt`, which means absent:

```cpp
std::optional<int> first_stop(bool found) {
    if (found) {
        return 1;
    }
    return std::nullopt;
}
```

The same pattern works for other types: an optional string either holds a string or is empty.

## The caller decides what absence means

`if (stop)` tests whether a value is present. Inside that branch, `*stop` retrieves it. In the else branch, the caller can print a message or take another action. The lookup detects the problem without deciding how the program should respond.

A present value of 0 still makes `if (stop)` true: this checks presence, not the integer's truth value. `if (!stop)` tests absence.

The compiler will reject `stop + 1`; you must retrieve the number deliberately. However, optional comparisons are permitted, and an empty optional compares less than a present number. Do not use `stop < 5` as a presence test.

> ⚠️ Dereferencing an empty optional with `*stop` is undefined behaviour. Check presence before reading the value. The next ride shows a convenient default-value operation.

## Exercise: Find a station

Complete only `stop_number`. Count from 1 while walking the line with a range-for. When a station equals the requested name, return that count. If the loop ends without a match, return nullopt.

The caller already checks the result before reading it. The examples include a middle station, an absent station and the first station.

```expected
Dundas: stop 4
Spadina: not on this line
Union: stop 1
```

```cpp starter
#include <iostream>
#include <optional>
#include <string>
#include <vector>
std::optional<int> stop_number(const std::vector<std::string>& line,
                               const std::string& name) {
    // TODO: search with a counter starting at 1.
    return std::nullopt;
}
int main() {
    const std::vector<std::string> line {"Union", "King", "Queen", "Dundas"};
    for (const std::string& name : {"Dundas", "Spadina", "Union"}) {
        auto stop = stop_number(line, name);
        if (stop) {
            std::cout << name << ": stop " << *stop << '\n';
        } else {
            std::cout << name << ": not on this line\n";
        }
    }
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
int main() {
    const std::vector<std::string> line {"Union", "King", "Queen", "Dundas"};
    for (const std::string& name : {"Dundas", "Spadina", "Union"}) {
        auto stop = stop_number(line, name);
        if (stop) {
            std::cout << name << ": stop " << *stop << '\n';
        } else {
            std::cout << name << ": not on this line\n";
        }
    }
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
