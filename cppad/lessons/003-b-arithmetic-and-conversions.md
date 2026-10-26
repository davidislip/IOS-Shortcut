---
id: 7
title: Arithmetic and conversions
concept: arithmetic operators, operands, integer division, remainder, mixed arithmetic, conversions
minutes: 10
source: A Tour of C++
source_pages: 5-6
---
# Arithmetic and conversions

The types of numbers affect a calculation's result, especially division.

```cpp
#include <iostream>

int main() {
    int a = 17;
    int b = 5;
    std::cout << a + b << '\n';  // 22
    std::cout << a - b << '\n';  // 12
    std::cout << a * b << '\n';  // 85
    std::cout << a / b << '\n';  // 3
    std::cout << a % b << '\n';  // 2
    std::cout << -a << '\n';     // -17
}
```

The values an operator works on are its **operands**. `a + b` has two. **Unary** minus, `-a`, has one and changes the sign. Unary `+a` leaves the number unchanged.

## Whole numbers divide into whole numbers

When both operands of `/` are integers, division throws away the fraction: 17 / 5 is 3. This is **truncation**, not rounding.

`%` gives the **remainder**, what is left over: 17 % 5 is 2. Together, `/` and `%` split an amount into units: 250 cents is `250 / 100` dollars and `250 % 100` cents. Remainder works only on integers.

> ⚠️ `1 / 3` is 0, even if you later store that result in a `double`. To keep the fraction, make an operand floating point before dividing: `1.0 / 3`.

## Mixing types

C++ brings arithmetic operands to a common type. With `int` and `double`, that type is `double`:

```cpp
double fare = 3.25;
int riders = 4;
double total = fare * riders;  // 13.0
```

The calculation uses 4.0, but `riders` itself remains an `int`. These rules are called the **usual arithmetic conversions**.

Storing a `double` in an `int` loses its fraction:

```cpp
double d = 2.8;
int i = 7;
d = d + i;   // d becomes 9.8
i = d * i;   // i becomes 68, not 69
```

The compiler may warn when the loss is obvious from a literal, as in `int n = 7.2;`. A value from a variable may produce no warning. Also, conversion to `int` requires the whole-number part to fit. We'll soon use brace initialization to reject many accidental conversions.

## Exercise: Trip arithmetic

Print a 135-minute ride in hours and remaining minutes. Then fix the distance calculation so it keeps the fraction. Change the type of `km` to `double`; don't replace the calculation with its answer.

```expected
135 min = 2 h 15 min
2.4 km per stop
```

```cpp starter
#include <iostream>

int main() {
    int ride = 135;
    // TODO: print ride, ride / 60, and ride % 60 with the labels above.
    int km = 12;
    int stops = 5;
    std::cout << km / stops << " km per stop\n";
}
```

```cpp solution
#include <iostream>

int main() {
    int ride = 135;
    std::cout << ride << " min = " << ride / 60 << " h "
              << ride % 60 << " min\n";
    double km = 12.0;
    int stops = 5;
    std::cout << km / stops << " km per stop\n";
}
```
