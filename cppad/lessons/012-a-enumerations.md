---
id: 28
title: Names for a fixed set of values
concept: enum class, enumerators, scoped enums, strong typing, plain enum, switch
minutes: 12
source: A Tour of C++
source_pages: 19-22
---
# Names for a fixed set of values

A door can be closed, opening, open or closing. Instead of assigning meanings to integers, define a type whose values have names:

```cpp
enum class Door { closed, opening, open, closing };
Door d {Door::closed};
```

An **enumeration** lists named values; those names are its **enumerators**. The `class` here makes the names **scoped**: write `Door::open`, so another enum can also have an `open` without a clash.

It is also **strongly typed**: a function accepting Door rejects an integer or an unrelated enum. That catches mistakes before the program runs. Assignment and comparisons work; `d == Door::closed` is a bool. Arithmetic, printing and incrementing are not supplied automatically.

## Give each value some text

A function can translate the enum into a string with a switch:

```cpp
switch (d) {
case Door::closed: return "closed";
// other states...
}
return "?";
```

Each case returns its answer, so no break is needed. Leave out `default:`: then the compiler's `-Wswitch` warning reminds you about missing enumerators, including ones added later.

The fallback return still matters. Enum values have underlying integers, starting at zero here. Direct initialization such as `Door unusual {7};` is allowed even though 7 has no named state. Stick to named values in normal code; the fallback gives this unusual input a defined answer.

## Recognize the older spelling

`enum Direction { northbound, southbound };` is a **plain enum**. Its names enter the surrounding scope and convert automatically to integers: `int d = southbound;` gives 1. That can cause name clashes or accidental arithmetic. Prefer enum class for new code.

An explicit conversion is available when needed: `static_cast<int>(Door::open)` gives 2. It does not make `std::cout << Door::open` print a name; use the name function.

> ⚠️ Do not remove the fallback return just because the switch lists every named state. Reaching the end of a value-returning function without a value is undefined behaviour.

## Exercise: Name the door states

Complete only `name`: add cases returning `opening`, `open` and `closing`. Keep the fallback after the switch. The starter's warnings identify the missing cases.

```expected
closed
open
closing
```

```cpp starter
#include <iostream>
#include <string>
enum class Door { closed, opening, open, closing };
std::string name(Door d) {
    switch (d) {
    case Door::closed: return "closed";
    // TODO: cases for opening, open and closing.
    }
    return "?";
}
int main() {
    std::cout << name(Door::closed) << '\n';
    std::cout << name(Door::open) << '\n';
    std::cout << name(Door::closing) << '\n';
}
```

```cpp solution
#include <iostream>
#include <string>
enum class Door { closed, opening, open, closing };
std::string name(Door d) {
    switch (d) {
    case Door::closed: return "closed";
    case Door::opening: return "opening";
    case Door::open: return "open";
    case Door::closing: return "closing";
    }
    return "?";
}
int main() {
    std::cout << name(Door::closed) << '\n';
    std::cout << name(Door::open) << '\n';
    std::cout << name(Door::closing) << '\n';
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
