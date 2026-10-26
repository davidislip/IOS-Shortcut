---
id: 13
title: Constants and compile-time values
concept: const, constexpr, constant expressions, constexpr functions, named constants
minutes: 12
source: A Tour of C++
source_pages: 8-9
---
# Constants and compile-time values

Some values should stay fixed. C++ lets you tell the compiler to enforce that rule.

## const: fixed after initialization

```cpp
const int stations {75};
// stations = 76;  // error: stations is const
```

A `const` object must receive its value when declared. That value can be calculated while the program runs, but it cannot be changed afterwards.

This promise helps readers and catches accidental assignments. In a later session, `const` will also let functions promise not to modify objects passed to them.

## constexpr: known while compiling

`constexpr` requires a value that can be worked out at **compile time**, while the program is being built:

```cpp
constexpr int minutes_per_hour {60};
constexpr int minutes_per_day {24 * minutes_per_hour};
```

A **constant expression** follows rules that let the compiler evaluate it: literals, `constexpr` values and suitable calls to `constexpr` functions all qualify.

An ordinary variable doesn't:

```cpp
int riders {80};
// constexpr int seats {riders * 2};  // error
```

Although you can see 80, `riders` is a variable that could change. The compiler's diagnostic says it cannot read a non-constant variable in a constant expression.

A `const int` initialized from a constant expression can also qualify. This special rule covers integer types, not `const double`. Prefer `constexpr` when compile-time use is your intention.

Some contexts require constant expressions, including fixed array sizes and switch labels. Computing values ahead of time also avoids runtime work.

## Functions can work at either time

```cpp
#include <iostream>

constexpr double square(double x) {
    return x * x;
}

int main() {
    constexpr double tile {square(1.5)};
    double side {2.5};
    const double room {square(side)};
    std::cout << tile << " and " << room << '\n';
}
```

It prints `2.25 and 6.25`. The first call must be evaluated at compile time. The second can run like an ordinary function call.

The book's early C++ rules restrict `constexpr` bodies to a return statement. Modern C++ also permits local variables, conditions and loops.

Choose `constexpr` when the value is known while compiling, `const` when it becomes known during execution and then stays fixed, and an ordinary variable when it changes.

## Give numbers names

`325 + 50 * extra_zones` hides what its numbers mean. `base_fare + zone_extra * extra_zones` explains the calculation. Unexplained numbers are often called **magic numbers**.

Use descriptive constant names such as `base_fare`. All-capitals names traditionally identify **macros**, a separate text-substitution feature.

## Exercise: Fare table

The starter already calculates and prints fares. Introduce two global `constexpr int` constants, `base_fare` = 325 and `zone_extra` = 50, then use them inside `fare`. Keep the function `constexpr`.

```expected
1 zone: 325 cents
2 zones: 375 cents
today (3 zones): 425 cents
```

```cpp starter
#include <iostream>

// TODO: constexpr constants base_fare and zone_extra.
constexpr int fare(int zones) {
    return 0;  // TODO: base fare plus the charge for zones - 1 extra zones.
}

int main() {
    constexpr int one {fare(1)};
    constexpr int two {fare(2)};
    std::cout << "1 zone: " << one << " cents\n";
    std::cout << "2 zones: " << two << " cents\n";

    int zones_today {3};
    const int today {fare(zones_today)};
    std::cout << "today (" << zones_today << " zones): " << today << " cents\n";
}
```

The `constexpr` values use constant inputs; `today` uses a runtime variable and is `const` instead.

```cpp solution
#include <iostream>

constexpr int base_fare {325};   // cents for 1 zone
constexpr int zone_extra {50};   // cents for each extra zone

constexpr int fare(int zones) {
    return base_fare + zone_extra * (zones - 1);
}

int main() {
    constexpr int one {fare(1)};
    constexpr int two {fare(2)};
    std::cout << "1 zone: " << one << " cents\n";
    std::cout << "2 zones: " << two << " cents\n";

    {   // today's trip
        int zones_today {3};   // read from the card: keep it a plain int
        const int today {fare(zones_today)};
        std::cout << "today (" << zones_today << " zones): " << today << " cents\n";

        // Try: constexpr needs a constant expression
        // constexpr int bad {fare(zones_today)};
    }

    // Try: today's block has ended
    // std::cout << today << " cents\n";
}
```
