---
id: 6
title: Variables and types
concept: variables, initialization and assignment, objects and values, expressions, fundamental types, bits and bytes, sizeof
minutes: 12
source: A Tour of C++
source_pages: 5-6
---
# Variables and types

A program can remember a value by putting it in a **variable**.

```cpp
#include <iostream>

int main() {
    int stops = 5;
    std::cout << "Stops left: " << stops << "\n";
    stops = 4;
    std::cout << "Stops left: " << stops << "\n";
}
```

It prints 5 stops, then 4. `int stops = 5;` declares the name `stops` and **initializes** it with its first value. The later `stops = 4;` is **assignment**: it replaces an existing value. Read `=` as “becomes.”

C++ calculates the right side first, so `stops = stops - 1;` subtracts one from the old value and stores the result.

## What a variable means

Memory is a row of **bytes**. On this app, each byte contains eight **bits**, each a 0 or a 1. Four ideas describe `int stops = 5;`:

- **Type:** `int`, which determines the values and operations allowed.
- **Object:** the memory set aside for this number.
- **Value:** what that memory currently holds, 5.
- **Variable:** an object reached through a name, here `stops`.

An **expression** is code that produces a value: `5`, `stops`, `stops * 2` or `square(3)`. Expressions have types too. Multiplying `stops` by 2 works; multiplying it by text does not.

## Fundamental types

These types are built into the language:

| Type | Holds | Example | Bytes in this app |
| --- | --- | --- | --- |
| `bool` | true or false | `true` | 1 |
| `char` | one character | `'Y'` | 1 |
| `int` | whole numbers | `-7` | 4 |
| `double` | numbers with fractions | `3.25` | 8 |
| `unsigned` | nonnegative whole numbers | `7u` | 4 |

A `char` literal uses single quotes: `'9'` is a character, `9` is a number, and `"9"` is text. `'\n'` is one newline character, so both `'\n'` and `"\n"` print a newline.

`double` is a *floating-point* type: it can represent values with widely differing magnitudes, such as 0.005 and 299792.458. It has finite precision.

## How much memory?

`sizeof(int)` reports the number of bytes needed for an `int`. These sizes are **implementation-defined**: the compiler and platform choose them. `sizeof(long)` is 4 here but often 8 on other systems. `sizeof(char)` is always 1.

> ⚠️ An `unsigned` wraps around when you subtract below zero. Here, 0 minus 1 becomes 4294967295. Mixing signed and unsigned types can also surprise you: `-1 < 1u` is false because the -1 is converted to an unsigned value. Prefer `int` for ordinary counts.

## Exercise: Update the board

Declare the missing variables, then update `stops` after printing the first line. Print the type's size with `sizeof`, not a hard-coded 4.

```expected
Line Y: 5 stops
Line Y: 4 stops
int uses 4 bytes
```

```cpp starter
#include <iostream>

int main() {
    // TODO: char line initialized to 'Y'; int stops initialized to 5.
    std::cout << "Line " << line << ": " << stops << " stops\n";
    // TODO: subtract 1 from stops using assignment.
    std::cout << "Line " << line << ": " << stops << " stops\n";
    // TODO: print "int uses ", sizeof(int), and " bytes\n".
}
```

```cpp solution
#include <iostream>

int main() {
    char line = 'Y';
    int stops = 5;
    std::cout << "Line " << line << ": " << stops << " stops\n";
    stops = stops - 1;
    std::cout << "Line " << line << ": " << stops << " stops\n";
    std::cout << "int uses " << sizeof(int) << " bytes\n";
}
```
