---
id: 2
title: Formatting your output
concept: chained output, integer and string literals, escape sequences, namespaces, exit status
minutes: 10
source: A Tour of C++
source_pages: 1-3
---
# Formatting your output

You can print a greeting. Now combine text and numbers into a departure board.

## Chain values with <<

```cpp
#include <iostream>

int main() {
    std::cout << "Platform " << 2 << "\n";
    std::cout << "Mind the ";
    std::cout << "gap\n";
}
```

It prints `Platform 2`, then `Mind the gap`. Each `<<` hands the stream on to the next one, so the values appear from left to right.

`2` without quotes is an **integer literal**, a whole number written directly in the code. `"2"` is text. They look the same when printed, but only the number can take part in arithmetic.

Output adds no spaces or line breaks of its own. The space after `Platform` is inside the quotes. The last two statements share a line because only the last contains `\n`.

## Quotes inside text

A backslash starts an **escape sequence**, a way to write a character that would otherwise have a special meaning:

| Write | To print |
| --- | --- |
| `\n` | a newline |
| `\"` | a double quote |
| `\\` | a backslash |

```cpp
#include <iostream>

int main() {
    std::cout << "Announcer: \"Mind the gap\"\n";
    std::cout << "Made it! \\o/\n";
}
```

> ⚠️ In `"Next train: "Line 1" to Finch\n"`, the string ends before `Line`. Several strange compiler errors can come from that one mistake. Write `\"` for quotes that belong inside the text.

## Why std::?

A **namespace** groups names. The standard library keeps its names in `std` to avoid clashes with names you choose. `std::cout` means “`cout` in `std`.”

The book often writes this:

```cpp
using namespace std;
```

It allows plain `cout`. These lessons keep the `std::` prefix so the source of a name stays visible.

## The exit status

After a run, the terminal shows something like `[exit 0 · 3 ms]`. The last number is the running time. The **exit status** is the whole number `main` returns to the system that started it. By convention, 0 means success; a nonzero value signals failure.

```cpp
#include <iostream>

int main() {
    std::cout << "Signal problem at Bloor\n";
    return 1;
}
```

A `return` statement ends the function and supplies its result. Reaching the end of `main` without one returns 0 automatically. That rule is special to `main`.

## Exercise: Departure board

Complete two output statements and add a comment explaining one of them.

Use escaped quotes on line 2. On line 3, print `3` as a number in a `<<` chain. Include spaces around it.

```expected
Hello, World!
Next train: "Line 1" to Finch
Arrives in 3 minutes
```

```cpp starter
#include <iostream>

int main() {
    std::cout << "Hello, World!\n";
    // TODO: print Next train: "Line 1" to Finch
    // TODO: print Arrives in 3 minutes (3 as a number).
}
```

Run until the output matches. Leave `main` with its normal success status.

```cpp solution
#include <iostream>

int main() {
    // The departure board: one line per statement
    std::cout << "Hello, World!\n";
    std::cout << "Next train: \"Line 1\" to Finch\n";   // \" prints a quote
    std::cout << "Arrives in " << 3 << " minutes\n";
}
```
