---
id: 10
title: Text variables and auto
concept: std::string, concatenation, default initialization, auto, type deduction, string literals
minutes: 10
source: A Tour of C++
source_pages: 6-7
---
# Text variables and auto

A `char` holds one character. For a whole station name, use `std::string`.

```cpp
#include <iostream>
#include <string>

int main() {
    std::string line {"Line 1"};
    std::string note;
    std::string board {line + " to Finch"};
    board += "!";
    std::cout << board << '\n';
    std::cout << "[" << note << "]\n";
}
```

It prints `Line 1 to Finch!` and `[]`. Include `<string>` whenever you use `std::string`.

## Strings manage their own start

`std::string` is a **user-defined type**: a type written in C++, here by the standard library's authors, rather than built into the language. Such a type can arrange its own initialization. `std::string note;` always starts empty.

`+` **concatenates** text: it joins two pieces into a new string. At least one operand must be a `std::string`. `+=` appends text to an existing string.

> ⚠️ These operators don't turn numbers into text. `"Stops: " + stops` doesn't append a number, and `route += stops` may append an unwanted character. To print numbers next to text, use `std::cout << "Stops: " << stops;`.

Two literals don't support string addition either: `"Union" + " > King"` fails because neither operand is a `std::string`.

## Let the initializer choose the type

With `auto`, the compiler **deduces**, or works out, the variable's type from its initializer:

```cpp
auto fare = 3.25;           // double
auto riders = 4;           // int
auto total = fare * riders; // double
auto car = 'B';            // char
auto late = total > 10;    // bool
```

The resulting type is fixed. `auto` doesn't mean a variable can switch types later.

Use `=` with `auto`: the variable takes the initializer's type, so no conversion needs guarding. Write braces when you spell out the type. Avoid `auto n = {0};`, which deduces a list type instead of `int`.

Write an explicit type when the desired type matters or readers should see it immediately. `auto minutes = 0;` makes an `int` and later loses fractional minutes; `double minutes {0.0};` states the intention.

Quoted text is a special trap: `auto stop = "Union";` deduces a pointer to an older **C-style string**, not `std::string`. You cannot append text to it. Write `std::string stop {"Union"};`.

## Exercise: Build a sign

The starter uses the wrong type for editable text. Replace its declaration with a `std::string` initialized using braces, then append the destination. The numeric result can keep `auto`.

```expected
Line 1 to Finch
Fare for 4: 13
```

```cpp starter
#include <iostream>
#include <string>

int main() {
    auto board = "Line 1";  // TODO: use std::string and braces.
    // TODO: append " to Finch".
    auto total = 3.25 * 4;
    std::cout << board << '\n';
    std::cout << "Fare for 4: " << total << '\n';
}
```

```cpp solution
#include <iostream>
#include <string>

int main() {
    std::string board {"Line 1"};
    board += " to Finch";
    auto total = 3.25 * 4;
    std::cout << board << '\n';
    std::cout << "Fare for 4: " << total << '\n';
}
```
