---
id: 11
title: Updating a trip log
concept: compound assignment, increment and decrement, string append, numeric type choice
minutes: 10
source: A Tour of C++
source_pages: 6-7
---
# Updating a trip log

A running log repeatedly updates the same values. C++ has short forms for these changes.

```cpp
#include <iostream>

int main() {
    int riders {40};
    riders += 12;  // 52
    riders -= 5;   // 47
    riders /= 2;   // 23: still integer division
    riders *= 3;   // 69
    ++riders;      // 70
    --riders;      // 69
    std::cout << riders << " riders\n";
}
```

## Updating from the old value

**Compound assignment** combines a calculation with assignment:

| Shorthand | Equivalent for these numeric variables |
| --- | --- |
| `x += y` | `x = x + y` |
| `x -= y` | `x = x - y` |
| `x *= y` | `x = x * y` |
| `x /= y` | `x = x / y` |
| `x %= y` | `x = x % y` |
| `++x` | `x = x + 1` |
| `--x` | `x = x - 1` |

`++` is **increment**, adding one; `--` is **decrement**, subtracting one. You'll also see `x++` and `x--`. On a line by themselves they have the same effect; the distinction matters when their result is used inside a larger expression.

The existing type rules still apply. `riders /= 2` discards the fraction because `riders` is an `int`. Likewise, `minutes += 4.5` loses the half if `minutes` is an `int`. Initializing with braces doesn't protect later updates.

Remainder assignment keeps what's left after division:

```cpp
int seconds {200};
int minutes {seconds / 60};  // 3
seconds %= 60;              // 20
```

For a `std::string`, `+=` appends text. That lets one trip record update its route, elapsed minutes and stop count together.

## Exercise: Trip log

The first segment is complete. Add just the second segment:

- Append `" > Spadina"` to `route`.
- Add 3.0 to `minutes` with `+=`.
- Increase `stops` with `++`.

The starter already computes and prints the average. Keep `minutes` as a `double` so it retains fractions.

```expected
Route: Union > St George > Spadina
Stops: 2
Minutes: 7.5
Average: 3.75
```

```cpp starter
#include <iostream>
#include <string>

int main() {
    std::string route {"Union"};
    int stops {0};
    double minutes {0.0};

    route += " > St George";
    minutes += 4.5;
    ++stops;

    // TODO: record the segment to Spadina, taking 3.0 minutes.

    auto average = minutes / stops;
    std::cout << "Route: " << route << '\n';
    std::cout << "Stops: " << stops << '\n';
    std::cout << "Minutes: " << minutes << '\n';
    std::cout << "Average: " << average << '\n';
}
```

```cpp solution
#include <iostream>
#include <string>

int main() {
    std::string route {"Union"};
    int stops {0};
    double minutes {0.0};

    // Segment 1: 4.5 minutes to St George
    route += " > St George";
    minutes += 4.5;
    ++stops;

    // Segment 2: 3.0 minutes to Spadina
    route += " > Spadina";
    minutes += 3.0;
    ++stops;

    auto average = minutes / stops;   // double / int is a double

    // int platform {2.5};   // error: 2.5 can't be narrowed to an int

    std::cout << "Route: " << route << '\n';
    std::cout << "Stops: " << stops << '\n';
    std::cout << "Minutes: " << minutes << '\n';
    std::cout << "Average: " << average << '\n';
}
```
