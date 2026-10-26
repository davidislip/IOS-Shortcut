---
id: 3
title: Calling your own functions
concept: function definitions, parameters and arguments, return, void, int and double, pass by value
minutes: 12
source: A Tour of C++
source_pages: 3-5
---
# Calling your own functions

A **function** gives a name to a piece of work, so you can call it again with different inputs.

```cpp
#include <iostream>

double square(double x) {
    return x * x;
}

void print_square(double x) {
    std::cout << "the square of " << x << " is " << square(x) << "\n";
}

int main() {
    print_square(2.5);
}
```

The output is `the square of 2.5 is 6.25`.

## Read the definition

In `double square(double x)`:

- The first `double` is the **return type**, the kind of result the function produces. `double` holds numbers with fractional parts; `int` holds whole numbers.
- `square` is the function's name.
- `double x` is a **parameter**, a name for an input received by the function.
- The braces contain its body.
- `return x * x;` multiplies `x` by itself, returns the result and ends the call.

`print_square` returns `void`, meaning it produces no result. It performs its printing and ends at the closing brace.

In the **call** `print_square(2.5)`, `2.5` is the **argument**, the value supplied for the parameter. `main` calls `print_square`, which calls `square`. A call that returns a value can appear wherever that value could appear:

```cpp
std::cout << square(2) + square(3) << "\n";  // 13
std::cout << square(square(2)) << "\n";     // 16
```

The inner call in `square(square(2))` finishes first. Its result, 4, becomes the outer call's argument.

Small functions make a program easier to follow. A name such as `print_square` tells the reader what a group of statements does.

## Parameters receive copies

Each parameter starts with a **copy** of its argument. Changing that copy doesn't change the original value in the caller.

If necessary, C++ converts the argument: `square(3)` receives the `double` value 3.0. Converting the other way can lose a fraction: an `int` parameter given 2.5 receives 2. When no conversion exists, as in `square("three")`, the compiler reports “no matching function.”

`std::cout` normally prints a `double` with up to six significant digits. Thus `square(1.234)` prints 1.52276, and 6.0 prints simply 6.

> ⚠️ A function promising a result must return one. Reaching its end without `return` is **undefined behaviour**: C++ makes no promise about what the program does. Treat “non-void function does not return a value” as an error. Only `main` has the automatic return of 0.

## Exercise: Estimate a trip

Finish `trip_minutes` so each stop takes 1.5 minutes. Finish `announce` so it prints the estimate. Both functions are defined before the code that calls them.

```expected
4 stops take 6 minutes
```

```cpp starter
#include <iostream>

double trip_minutes(double stops) {
    // TODO: return stops multiplied by 1.5.
    return 0;
}

void announce(double stops) {
    // TODO: print stops, " stops take ", the function result,
    //       and " minutes\n".
}

int main() {
    announce(4);
}
```

```cpp solution
#include <iostream>

double trip_minutes(double stops) {
    return stops * 1.5;
}

void announce(double stops) {
    std::cout << stops << " stops take " << trip_minutes(stops) << " minutes\n";
}

int main() {
    announce(4);
}
```
