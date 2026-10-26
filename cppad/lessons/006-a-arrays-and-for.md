---
id: 14
title: Arrays and counting loops
concept: arrays, elements, zero-based indexing, constant bounds, for loops, array copying
minutes: 12
source: A Tour of C++
source_pages: 9-10
---
# Arrays and counting loops

An **array** holds a fixed number of values of one type, stored next to each other.

```cpp
#include <iostream>

int main() {
    constexpr int cars {4};
    int riders[cars] {12, 30, 25, 8};
    std::cout << riders[0] << '\n';         // 12
    std::cout << riders[cars - 1] << '\n';  // 8
    riders[1] = 31;
}
```

Each value is an **element**. Its **index**, written in square brackets, counts how many elements to skip from the start. The first index is 0; the last is size minus 1.

The size must be a constant expression: the compiler fixes it while building the program. Some compilers accept variable-sized arrays as an extension, but they aren't standard C++. An array cannot grow.

## Give the elements their first values

```cpp
int a[5] {1, 2};        // 1, 2, 0, 0, 0
int zeros[4] {};        // all zero
int stops[] {3, 1, 4};  // deduced size: 3
```

Missing values become zero. Too many values are an error. A local `int a[4];` without braces leaves the elements uninitialized. Always provide an initializer.

The book sometimes writes `int a[] = {1, 2};`. The `=` is optional when using a list.

## Repeat with for

A **loop** repeats a group of statements. A `for` loop can count through the valid indexes:

```cpp
#include <iostream>

int main() {
    constexpr int cars {4};
    int riders[cars] {12, 30, 25, 8};
    for (int i = 0; i < cars; ++i) {
        std::cout << "car " << i << ": " << riders[i] << '\n';
    }
}
```

Its parentheses contain three parts separated by semicolons:

1. **Initializer:** `int i = 0` runs once.
2. **Condition:** `i < cars` is checked before each repetition.
3. **Step:** `++i` runs after each repetition.

The body uses indexes 0, 1, 2 and 3. At 4, the condition becomes false. The index variable exists only inside the loop's scope.

`auto i = 0` also makes an `int`. The book sometimes uses `i != cars`; `i < cars` also stops if a larger step skips past the bound. Always use braces around the body, even for one statement.

> ⚠️ Arrays do not check indexes. `i <= cars` reaches `riders[4]`, which is outside this array. That is undefined behaviour, whether it appears to work or not. A compiler may catch a literal bad index but miss one calculated in a loop.

## Copy one element at a time

Built-in arrays cannot be copied by assignment: `tomorrow = today;` is an error. Use a loop:

```cpp
constexpr int n {3};
int today[n] {4, 2, 3};
int tomorrow[n] {};
for (int i = 0; i < n; ++i) {
    tomorrow[i] = today[i];
}
```

The next session introduces a container that can copy and grow automatically.

## Exercise: Arrival times

The starter prints the first station. Write one `for` loop over the four segments. Add `minutes[i]` to `elapsed`, then print the destination `stations[i + 1]` and the new elapsed time.

```expected
Union 0
King 2
Queen 3
Dundas 5
College 7
```

```cpp starter
#include <iostream>
#include <string>

int main() {
    constexpr int segments {4};
    const std::string stations[segments + 1] {"Union", "King", "Queen", "Dundas", "College"};
    const int minutes[segments] {2, 1, 2, 2};
    int elapsed {0};
    std::cout << stations[0] << ' ' << elapsed << '\n';
    // TODO: loop over segments, update elapsed, print the next station.
}
```

```cpp solution
#include <iostream>
#include <string>

int main() {
    constexpr int segments {4};
    const std::string stations[segments + 1] {"Union", "King", "Queen", "Dundas", "College"};
    const int minutes[segments] {2, 1, 2, 2};
    int elapsed {0};
    std::cout << stations[0] << ' ' << elapsed << '\n';
    for (int i = 0; i < segments; ++i) {
        elapsed += minutes[i];
        std::cout << stations[i + 1] << ' ' << elapsed << '\n';
    }
}
```
