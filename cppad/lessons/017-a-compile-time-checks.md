---
id: 41
title: Check a constant while compiling
concept: static_assert, constant expressions, sizeof assumptions, constexpr, optional diagnostic message
minutes: 12
source: A Tour of C++
source_pages: 30-31
---
# Check a constant while compiling

Some mistakes can be caught before the program starts. The size of an int and the value of a constexpr calculation are already known to the compiler.

An **assertion** states something you expect to be true. **`static_assert`** checks it while compiling:

```cpp
static_assert(sizeof(int) >= 4, "integers are too small");
```

A true condition allows the build to continue. A false one stops it with the supplied message and often a note showing the actual values. The book's check records a platform assumption: C++ does not promise that int has four bytes everywhere.

Unlike a runtime assert, this check needs no header, adds no running code, and is not removed by NDEBUG. It can appear at file scope, in a function, or in a class. Since C++17, the message is optional: `static_assert(sizeof(int) >= 4);` is valid too.

## The expression must be constant

The compiler must be able to evaluate the condition without running the program. A function parameter supplied later does not qualify, even if the caller sometimes supplies a literal.

`constexpr` expresses the needed promise directly. In particular, the book's `const double local_max` is not enough for a static assertion: use `constexpr double local_max`. The special rules that allow some const integer variables in constant expressions do not extend to const double.

If a constant calculation would cause undefined behaviour, such as overflowing an int, the compiler rejects the static assertion instead of inventing an answer.

> ⚠️ Static assertions cannot validate typed input. Choose by the information available: static_assert for constant assumptions, assert for internal bugs during execution, and optional or expected for recoverable bad data.

## Exercise: Repair a declared constant

The program assumes a 24-hour day, but its minutes_per_day initializer contains 23. The supplied static assertion catches that mistake before anything runs. Change just the initializer to 24 times 60. Read the compiler's failing comparison first, then Check the corrected program.

```expected
minutes per day: 1440
```

```cpp starter
#include <iostream>
static_assert(sizeof(int) >= 4, "integers are too small");
constexpr int minutes_per_day {23 * 60}; // TODO: a day has 24 hours.
static_assert(minutes_per_day == 1440, "check the day length");
int main() {
    std::cout << "minutes per day: " << minutes_per_day << '\n';
}
```

```cpp solution
#include <iostream>
static_assert(sizeof(int) >= 4, "integers are too small");
constexpr int minutes_per_day {24 * 60};
static_assert(minutes_per_day == 1440, "check the day length");
int main() {
    std::cout << "minutes per day: " << minutes_per_day << '\n';
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
