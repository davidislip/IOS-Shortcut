---
id: 17
title: Read-only references
concept: const references, avoiding copies, argument passing choices, declarator operators
minutes: 10
source: A Tour of C++
source_pages: 10-11
---
# Read-only references

A function that reads a large vector should not have to copy all its elements. A `const` reference avoids the copy and promises not to modify the original.

```cpp
#include <iostream>
#include <vector>

double sum(const std::vector<double>& values) {
    double result {0.0};
    for (auto x : values) {
        result += x;
    }
    return result;
}

int main() {
    const std::vector<double> fares {3.25, 3.25, 2.10};
    std::cout << sum(fares) << '\n';  // 8.6
}
```

`const std::vector<double>&` means “reference to a vector that is read-only through this name.”

The compiler enforces that promise. Adding `values[0] = 0.0;` inside `sum` fails. The error may mention `operator[]`, the function behind square-bracket indexing; the practical meaning is that the element is read-only.

## More flexible inputs

A plain mutable reference cannot accept the constant `fares` above. A `const` reference can.

It can also accept a temporary value: `sum({1.5, 2.5})` returns 4. A vector is created for the call, and no modification is requested.

For a vector of strings, `for (const auto& name : names)` similarly reads each string without making a copy. Copying small integers, as in the example, is inexpensive.

Choose the parameter type by the job:

- Read a small value such as `int` or `double`: pass by value.
- Read a large object such as a string or vector: `const T&`.
- Modify the caller's object: `T&`.

Here `T` stands for the actual type. The same choices apply to range-for variables: `auto`, `const auto&`, or `auto&`.

## Symbols in declarations

The book calls `[ ]`, `*` and `&` **declarator operators** when they appear around a name in a declaration. They build a type:

```cpp
int a[3];           // array of three ints
int* p;             // pointer to int (next session)
int& r = a[0];      // reference to int
int f(double);      // function taking double and returning int
```

This is notation, not a suggested set of uninitialized variables. In expressions, the same symbols have other jobs: `a[i]` selects an element, `x * y` multiplies, and pointers use unary `*` and `&` differently.

## Exercise: Total the delayed times

The starter already swaps platforms and adds the delay. Finish only `total`: use a range-for to add the vector's elements and return the sum. Keep the `const` reference parameter.

```expected
platforms: 1 and 2
after swap: 2 and 1
times: 3 2 4
with delay: 4 3 5
total: 12
```

```cpp starter
#include <iostream>
#include <vector>

void print(const std::vector<int>& times) {
    for (auto t : times) {
        std::cout << t << ' ';
    }
    std::cout << '\n';
}

void swap_values(int& a, int& b) {
    const int old_a {a};
    a = b;
    b = old_a;
}

void add_delay(std::vector<int>& times, int delay) {
    for (auto& t : times) {
        t += delay;
    }
}

int total(const std::vector<int>& times) {
    // TODO: sum the elements and return the sum.
    return 0;
}

int main() {
    int northbound {1};
    int southbound {2};
    std::cout << "platforms: " << northbound << " and " << southbound << '\n';
    swap_values(northbound, southbound);
    std::cout << "after swap: " << northbound << " and " << southbound << '\n';
    std::vector<int> times {3, 2, 4};
    std::cout << "times: ";
    print(times);
    add_delay(times, 1);
    std::cout << "with delay: ";
    print(times);
    std::cout << "total: " << total(times) << '\n';
}
```

The swap helper keeps `a`'s old value in a third variable before overwriting it. The library already supplies `std::swap` in `<utility>`.

```cpp solution
#include <iostream>
#include <vector>

// Prints the times on one line, separated by spaces.
void print(const std::vector<int>& times) {
    for (auto t : times) {
        std::cout << t << ' ';
    }
    std::cout << '\n';
}

void swap_values(int& a, int& b) {
    const int old_a {a};   // keep a's value before overwriting it
    a = b;
    b = old_a;
}

void add_delay(std::vector<int>& times, int delay) {
    for (auto& t : times) {   // auto&: change the elements themselves
        t += delay;
    }
}

int total(const std::vector<int>& times) {
    int sum {0};
    for (auto t : times) {
        sum += t;
    }
    return sum;
}

int main() {
    int northbound {1};
    int southbound {2};
    std::cout << "platforms: " << northbound << " and " << southbound << '\n';
    swap_values(northbound, southbound);
    std::cout << "after swap: " << northbound << " and " << southbound << '\n';

    std::vector<int> times {3, 2, 4};
    std::cout << "times: ";
    print(times);
    add_delay(times, 1);
    std::cout << "with delay: ";
    print(times);
    std::cout << "total: " << total(times) << '\n';
}
```
