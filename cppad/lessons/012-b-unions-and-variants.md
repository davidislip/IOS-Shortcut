---
id: 29
title: One value with alternative types
concept: union, active member, tagged union, std::variant, holds_alternative, get, get_if
minutes: 12
source: A Tour of C++
source_pages: 19-22
---
# One value with alternative types

A platform countdown might hold a number of stops as an int, or a number of minutes as a double. These are alternatives, not two simultaneous values.

## The book's union

```cpp
union Value {
    int stops;
    double minutes;
};
```

A **union** puts its members in overlapping storage, with enough room and alignment for any one of them. Only its **active member**, the one currently holding a value, may normally be read. Writing another member changes which value the union holds.

The union itself does not remember that choice. A **tagged union** adds a label, often an enum:

```cpp
enum class Kind { stops, minutes };
struct Countdown {
    Kind kind {Kind::stops};
    Value value {};
};
```

Empty braces initialize the first member, stops, to zero. A reader tests kind before selecting `value.stops` or `value.minutes`. The book's Entry follows this pattern with an integer or a string pointer.

> ⚠️ Writing minutes but leaving the tag saying stops makes the reader access an inactive member: undefined behaviour. A raw union does not keep its tag synchronized. Nontrivial members such as strings also require special lifetime management.

## Let the library track the choice

`std::variant<int, double>`, from `<variant>`, manages the value and its active type together. Each listed type is an **alternative**. Assigning 3 selects int; assigning 2.5 selects double. Variants can also manage strings safely.

`std::holds_alternative<int>(v)` tests the type. After that test succeeds, `std::get<int>(v)` retrieves the value. Asking get for the wrong type would throw; with this app's exceptions disabled, it aborts instead.

`std::get_if<int>(&v)` combines testing and access: it returns a pointer to the integer, or nullptr. In an if condition, a nonnull pointer counts as true. This is a convenient way to read a variant without risking a failed get.

## Exercise: Show either countdown

Complete only `show` after the line prefix. Use get_if to test for int and print `<value> stops away`; otherwise print the double followed by ` min`. This variant has only two alternatives, so the else branch is known to hold double. End each line with a newline.

```expected
Line 1: 3 stops away
Line 1: 2.5 min
```

```cpp starter
#include <iostream>
#include <string>
#include <variant>
struct Countdown {
    std::string line;
    std::variant<int, double> wait;
};
void show(const Countdown& c) {
    std::cout << c.line << ": ";
    // TODO: print the active alternative and its unit.
    std::cout << "pending\n"; else {
        std::cout << std::get<double>(c.wait) << " min\n";
    }
}
int main() {
    Countdown next {"Line 1", 3};
    show(next);
    next.wait = 2.5;
    show(next);
}
```

```cpp solution
#include <iostream>
#include <string>
#include <variant>
struct Countdown {
    std::string line;
    std::variant<int, double> wait;
};
void show(const Countdown& c) {
    std::cout << c.line << ": ";
    if (const int* stops = std::get_if<int>(&c.wait)) {
        std::cout << *stops << " stops away\n";
    } else {
        std::cout << std::get<double>(c.wait) << " min\n";
    }
}
int main() {
    Countdown next {"Line 1", 3};
    show(next);
    next.wait = 2.5;
    show(next);
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
