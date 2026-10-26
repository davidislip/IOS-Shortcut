---
id: 9
title: Give every variable a safe start
concept: brace initialization, narrowing conversions, uninitialized variables, undefined behaviour
minutes: 10
source: A Tour of C++
source_pages: 6-7
---
# Give every variable a safe start

Braces offer a stricter way to give a variable its first value:

```cpp
#include <iostream>

int main() {
    double fare {3.25};
    int riders {4};
    std::cout << fare * riders << '\n';
}
```

This prints 13, just as `double fare = 3.25;` would. The difference appears when types don't match.

## Catch a lost fraction

A **narrowing conversion** can lose information, such as converting a `double` to an `int` or a large `int` to a one-byte `char`.

```cpp
int fare = 3.25;    // allowed with a warning; stores 3
int toll {3.25};    // error: narrowing conversion
int price = {3.25}; // also an error: these are still braces
```

Braces and their contents form an **initializer list**. If the compiler says “cannot be narrowed to 'int' in initializer list,” it is protecting you from losing part of the value.

Usually the fix is to choose the right type, here `double`. The compiler may suggest `static_cast<int>`, an explicit conversion, but use that only when throwing away the fraction is intentional.

A literal is checked by its value: `double d {2};` and `char c {65};` preserve their values and are allowed. Ordinary variables are judged by their types. Even `double d {stops};` is rejected when `stops` is an ordinary `int`: the general integer-to-floating-point rule treats this as narrowing.

Braces check only initialization. A later assignment such as `count = 2.8;` can still lose the fraction.

## An uninitialized variable has no useful value

```cpp
int count;
std::cout << count << '\n';  // wrong: count has not been initialized
```

A local `int` declared this way has an **indeterminate value**. Reading it is undefined behaviour: the program may print nonsense or misbehave in other ways. A warning is helpful, but isn't guaranteed.

Declare a variable when you know its first value. For a count that starts at zero, write `int count {0};`. Empty braces also give zero: `int count {};`.

Some types initialize themselves. We'll meet `std::string` next: a string with no explicit initializer starts empty. Globals have different initialization rules too; the scope session explains them.

> 💡 When you write the type yourself, prefer `{}`. It makes the starting value visible and catches accidental narrowing.

## Exercise: Repair the fare

The starter cannot compile because the fare would lose its fraction. Choose a type that keeps 3.25, and initialize the rider count to 4. Keep braces for both declarations.

```expected
4 riders pay 13
```

```cpp starter
#include <iostream>

int main() {
    int fare {3.25};  // TODO: use a type that keeps the fraction.
    int riders;      // TODO: initialize to 4 with braces.
    std::cout << riders << " riders pay " << fare * riders << '\n';
}
```

```cpp solution
#include <iostream>

int main() {
    double fare {3.25};
    int riders {4};
    std::cout << riders << " riders pay " << fare * riders << '\n';
}
```
