---
id: 42
title: Test a midnight calculation
concept: constexpr function tests, static_assert, edge cases, remainder, preserving earlier tests
minutes: 12
source: A Tour of C++
source_pages: 30-31
---
# Test a midnight calculation

A **test** checks code against an expected answer. For a constexpr function called with constant arguments, static_assert turns the build itself into a test run.

The trip function below receives departure and arrival as minutes after midnight. Both inputs are from 0 through 1439; trips take less than a day. Equal times mean zero minutes.

## An ordinary case is not enough

Subtracting departure from arrival works for 08:57 to 09:15: `555 - 537` is 18. It fails across midnight: `10 - 1430` is -1420, even though 23:50 to 00:10 takes 20 minutes.

The supplied tests cover a normal trip and three **edge cases**, inputs near important limits: crossing midnight, arriving exactly at midnight, and equal times. The compiler's failed-comparison note tells you which answer the current formula produced.

To wrap a difference around one day, add minutes_per_day before taking its remainder modulo minutes_per_day. Under the stated input bounds, the addition makes the difference nonnegative; the remainder then brings it into 0 through 1439.

> ⚠️ C++'s remainder keeps the dividend's sign. `-1420 % 1440` is still -1420, so taking a remainder alone does not fix the overnight trip. Parenthesize the full sum before `%`, which binds more tightly than addition.

## Keep the old tests

Adding a day without taking the remainder would fix overnight trips but break ordinary ones. The old tests guard behaviour a new fix might accidentally change. These tests run on every build and disappear from the finished program.

Only constant calls can be checked this way. Inside print_trip, dep and arr are runtime parameters, so a static assertion using them would be rejected. The explicit constant examples below are the right place for these tests.

## Exercise: Fix one formula

All constants, tests and printing are supplied. Replace only the return expression in trip_minutes so every test passes and the three trips print correctly. The starter intentionally fails to compile because the tests have exposed its midnight bug.

```expected
08:57 -> 09:15: 18 min
17:45 -> 18:27: 42 min
23:50 -> 00:10: 20 min
```

```cpp starter
#include <iostream>

static_assert(sizeof(int) >= 4, "integers are too small");

constexpr int minutes_per_day {24 * 60};

constexpr int trip_minutes(int dep, int arr) {
    return arr - dep; // TODO: wrap this difference into one day.
}

static_assert(trip_minutes(537, 555) == 18);
static_assert(trip_minutes(1430, 10) == 20, "trips can cross midnight");
static_assert(trip_minutes(1430, 0) == 10);
static_assert(trip_minutes(360, 360) == 0);

void print_time(int t) {
    int hours {t / 60};
    int minutes {t % 60};
    std::cout << hours / 10 << hours % 10 << ':' << minutes / 10 << minutes % 10;
}

void print_trip(int dep, int arr) {

    print_time(dep);
    std::cout << " -> ";
    print_time(arr);
    std::cout << ": " << trip_minutes(dep, arr) << " min\n";
}

int main() {
    print_trip(537, 555);
    print_trip(1065, 1107);
    print_trip(1430, 10);
}
```

```cpp solution
#include <iostream>

static_assert(sizeof(int) >= 4, "integers are too small");

constexpr int minutes_per_day {24 * 60};

constexpr int trip_minutes(int dep, int arr) {
    return (arr - dep + minutes_per_day) % minutes_per_day;
}

static_assert(trip_minutes(537, 555) == 18);
static_assert(trip_minutes(1430, 10) == 20, "trips can cross midnight");
static_assert(trip_minutes(1430, 0) == 10);
static_assert(trip_minutes(360, 360) == 0);

void print_time(int t) {
    int hours {t / 60};
    int minutes {t % 60};
    std::cout << hours / 10 << hours % 10 << ':' << minutes / 10 << minutes % 10;
}

void print_trip(int dep, int arr) {

    print_time(dep);
    std::cout << " -> ";
    print_time(arr);
    std::cout << ": " << trip_minutes(dep, arr) << " min\n";
}

int main() {
    print_trip(537, 555);
    print_trip(1065, 1107);
    print_trip(1430, 10);
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
