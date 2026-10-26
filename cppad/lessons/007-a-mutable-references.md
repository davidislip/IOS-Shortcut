---
id: 16
title: Changing objects through references
concept: references, reference initialization, aliases, reference parameters, auto& in range-for
minutes: 12
source: A Tour of C++
source_pages: 10-11
---
# Changing objects through references

A **reference** gives an existing object another name. Unlike a copy, it lets you change the original.

```cpp
#include <iostream>

int main() {
    int minutes {5};
    int& m {minutes};
    m += 3;
    std::cout << minutes << '\n';  // 8
}
```

`int&` means “reference to int.” There is one integer, with two names. Assigning to `m` changes `minutes`.

## A reference stays attached

A reference must be initialized: `int& r;` on its own is an error. Once initialized, it never switches objects.

```cpp
int a {1};
int b {7};
int& r {a};
r = b;   // assigns 7 to a; r still refers to a
```

That last line copies a value; it doesn't move the reference.

## Let a function change its caller's variable

```cpp
#include <iostream>

void add_five_to_copy(int n) {
    n += 5;
}

void add_five(int& n) {
    n += 5;
}

int main() {
    int eta {10};
    add_five_to_copy(eta);
    std::cout << eta << '\n';  // 10
    add_five(eta);
    std::cout << eta << '\n';  // 15
}
```

Each call creates a fresh parameter. The first receives a copy; the second refers to the caller's object.

The calls look the same, so inspect the function declaration to learn whether it may change its argument. The compiler may warn that the first function sets its parameter without using the result.

A mutable reference parameter needs an object it may modify. `add_five(10)` fails: the diagnostic asks for an **lvalue**, roughly an object with a persistent place you can refer to, such as a variable or an array element.

The same idea works for vectors:

```cpp
void record(std::vector<int>& history, int minutes) {
    history.push_back(minutes);
}
```

Include `<vector>` when using this fragment. Without `&`, the new element goes into a temporary copy and the caller's vector stays unchanged.

## Change each element

A range-for can create a reference to each element:

```cpp
for (auto& t : times) {
    t += 2;
}
```

Every repetition creates a new reference to the next element. No existing reference switches objects.

> ⚠️ `auto t` makes a copy; `auto& t` reaches the actual element. A missing `&` can make code quietly do nothing useful.

## Exercise: Delay the timetable

Finish `add_delay` with a range-for that adds `delay` to every element of the caller's vector. The reference parameter is already supplied.

```expected
4 3 5
```

```cpp starter
#include <iostream>
#include <vector>

void add_delay(std::vector<int>& times, int delay) {
    // TODO: use auto& in a range-for and add delay.
}

int main() {
    std::vector<int> times {3, 2, 4};
    add_delay(times, 1);
    for (auto t : times) {
        std::cout << t << ' ';
    }
    std::cout << '\n';
}
```

```cpp solution
#include <iostream>
#include <vector>

void add_delay(std::vector<int>& times, int delay) {
    for (auto& t : times) {
        t += delay;
    }
}

int main() {
    std::vector<int> times {3, 2, 4};
    add_delay(times, 1);
    for (auto t : times) {
        std::cout << t << ' ';
    }
    std::cout << '\n';
}
```
