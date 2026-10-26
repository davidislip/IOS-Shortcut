---
id: 18
title: Pointers and missing objects
concept: addresses, pointer types, address-of, dereferencing, pointer arithmetic, nullptr, if
minutes: 12
source: A Tour of C++
source_pages: 11-12
---
# Pointers and missing objects

A reference always names the same object. A **pointer** holds an object's memory address and can later point elsewhere, or to nothing.

```cpp
#include <iostream>

int main() {
    int stops {5};
    int* p {&stops};
    std::cout << *p << '\n';     // 5
    *p = 6;
    std::cout << stops << '\n';  // 6
}
```

An **address** identifies a place in memory. Read the symbols by their context:

- In a declaration, `int*` means “pointer to int.”
- In an expression, `&stops` means “address of stops.”
- In an expression, `*p` means “the object p points to.” This is **dereferencing**.

You can read or assign `*p`. The pointed-to type must match: a `double*` cannot hold the address of an `int`.

Between two operands, `*` still multiplies and `&` is bitwise and. Here they are unary operators, applied to one operand.

## Pointers can move

```cpp
#include <iostream>

int main() {
    char letters[] {'T', 'r', 'a', 'i', 'n', 's'};
    char* p {&letters[3]};
    std::cout << *p << '\n';  // i
    ++p;
    std::cout << *p << '\n';  // n
}
```

`++p` moves one element forward inside the array, regardless of the element's byte size. `p + 2` points two elements further without changing `p`. Stay within the array's bounds when dereferencing.

In most expressions, an array's name becomes a pointer to its first element; this is called **decay**. That explains why printing an integer array's name prints an address. Use a loop for all elements or `*p` for the pointed-to value. Character pointers have a special text-printing rule in the next session.

You can also assign `p = &other;` to point to a different object. A reference cannot switch this way.

## nullptr means no object

```cpp
int* seat {nullptr};
double* fare {nullptr};
```

`nullptr` fits any pointer type. It does not fit an ordinary `int`. Older code uses `0` or `NULL`; prefer `nullptr` because its meaning is explicit.

Always initialize a pointer to an address or `nullptr`. An uninitialized pointer has an indeterminate value.

> ⚠️ Dereferencing `nullptr` is undefined behaviour. It might crash or print a plausible but meaningless number. A non-null pointer must also point to a valid, live object; a null check alone cannot guarantee that.

## Make a decision with if

`if (condition) { ... }` runs its block only when the condition is true:

```cpp
int read_seats(const int* p) {
    if (p == nullptr) {
        return 0;
    }
    return *p;
}
```

`const int*` means “pointer to an int that this function cannot modify.” The `return` inside the block ends the call early.

A pointer converts to false when null and true otherwise. Thus `if (!p)` means `if (p == nullptr)`. Numbers similarly count as false when zero.

## Exercise: Read an optional estimate

Finish one function. If `p` is null, return 0; otherwise return the value it points to.

```expected
next train: 5
no estimate: 0
```

```cpp starter
#include <iostream>

int estimate(const int* p) {
    // TODO: check for nullptr, then read the pointed-to value.
    return 0;
}

int main() {
    int minutes {5};
    std::cout << "next train: " << estimate(&minutes) << '\n';
    std::cout << "no estimate: " << estimate(nullptr) << '\n';
}
```

```cpp solution
#include <iostream>

int estimate(const int* p) {
    if (p == nullptr) {
        return 0;
    }
    return *p;
}

int main() {
    int minutes {5};
    std::cout << "next train: " << estimate(&minutes) << '\n';
    std::cout << "no estimate: " << estimate(nullptr) << '\n';
}
```
