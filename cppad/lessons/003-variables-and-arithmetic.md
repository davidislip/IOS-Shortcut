---
id: 8
title: Comparisons and logic
concept: comparisons, bool, equality and assignment, logical operators, precedence
minutes: 10
source: A Tour of C++
source_pages: 5-6
---
# Comparisons and logic

A **comparison** asks a question and produces a `bool`: `true` or `false`.

```cpp
#include <iostream>

int main() {
    int minutes = 7;
    bool late = minutes > 5;
    std::cout << late << '\n';             // 1
    std::cout << (minutes == 10) << '\n';   // 0
    std::cout << (minutes <= 7) << '\n';    // 1
}
```

Output normally displays a `bool` as 1 or 0. `std::cout << std::boolalpha;` switches later output to the words `true` and `false`.

| Operator | Question |
| --- | --- |
| `==` | equal? |
| `!=` | different? |
| `<` | smaller? |
| `>` | larger? |
| `<=` | smaller or equal? |
| `>=` | larger or equal? |

One `=` assigns a new value. Two `==` compare without changing anything. `std::cout << (minutes = 10);` prints 10 and changes `minutes`; it doesn't ask a question.

## Combine questions

The **logical operators** combine yes-or-no values:

- `a && b` means **and**: both must be true.
- `a || b` means **or**: at least one must be true.
- `!a` means **not**: reverse true and false.

```cpp
#include <iostream>

int main() {
    bool raining = true;
    int walk = 12;
    std::cout << (raining && walk > 10) << '\n';  // 1
    std::cout << (!raining || walk < 5) << '\n';  // 0
}
```

Comparisons happen before `&&` and `||`, so `walk > 10` needs no extra parentheses. The outer parentheses do matter.

> ⚠️ Parenthesize a comparison or logical test when printing it. Without them, `std::cout << minutes == 10` applies `<<` before `==` and fails. A missing pair around a logical test can even compile and quietly print the wrong thing.

C++ also has **bitwise operators**, which operate on an integer's individual bits. They are different tools: `&` isn't `&&`, and `|` isn't `||`. `^` doesn't mean exponentiation; `std::pow(2, 3)` from `<cmath>` computes 2 to the third power.

## Exercise: Fix the trip questions

The arithmetic is already complete. Fix only the two tests:

1. `long trip` is true when `ride` exceeds 120 minutes.
2. `express and crowded` is true only when the train is an express and has more than 100 riders.

```expected
135 min = 2 h 15 min
2.4 km per stop
long trip: 1
express and crowded: 0
```

```cpp starter
#include <iostream>

int main() {
    int ride = 135;
    std::cout << ride << " min = " << ride / 60 << " h "
              << ride % 60 << " min\n";
    double km = 12.0;
    int stops = 5;
    std::cout << km / stops << " km per stop\n";

    // TODO: fix these two questions.
    std::cout << "long trip: " << (ride < 120) << '\n';
    bool express = true;
    int riders = 80;
    std::cout << "express and crowded: "
              << (express || riders > 100) << '\n';
}
```

```cpp solution
#include <iostream>

int main() {
    int ride = 135;   // minutes
    std::cout << ride << " min = " << ride / 60 << " h "
              << ride % 60 << " min\n";

    double km = 12.0;
    int stops = 5;
    std::cout << km / stops << " km per stop\n";

    std::cout << "long trip: " << (ride > 120) << '\n';

    bool express = true;
    int riders = 80;
    std::cout << "express and crowded: "
              << (express && riders > 100) << '\n';
}
```
