---
id: 12
title: Scope and lifetime
concept: blocks, local and global names, members, namespaces, shadowing, scope, lifetime, dynamic objects
minutes: 12
source: A Tour of C++
source_pages: 8-9
---
# Scope and lifetime

A name has a place where you may use it. An object has a period when it exists. Those are different questions.

## Where a name works

A name's **scope** is the part of the program where it is usable. A **local** name, declared inside a function, is usable from its declaration to the end of its enclosing **block**, a pair of braces.

```cpp
#include <iostream>

int main() {
    int stops {3};
    {
        int minutes {stops * 2};
        std::cout << minutes << " minutes\n";
    }
    std::cout << stops << " stops\n";
    // std::cout << minutes;  // error: its block has ended
}
```

Function parameters are local names too. Loops and conditional statements also use blocks. Keeping a scope small limits how much code can affect a variable.

Names can belong to other scopes:

- **Global:** declared outside functions and types, in the outermost **global namespace**. A function such as `main` is global.
- **Namespace:** inside a named group, such as `std`. Use `std::cout` to name its `cout`.
- **Member:** inside a user-defined type, a `struct` or `class`. Access it through an object, such as `record.name`. We'll build these types later.

A global name is visible after its declaration. Global variables can be changed by many functions, making mistakes hard to trace; global constants are safer.

## Shadowing creates a different variable

An inner declaration can **shadow**, or hide, an outer name:

```cpp
#include <iostream>

int main() {
    int minutes {10};
    {
        int minutes {3};
        minutes += 5;
        std::cout << minutes << '\n';  // 8
    }
    std::cout << minutes << '\n';      // 10
}
```

There are two separate objects here. The outer one never changed.

> ⚠️ To update an existing variable, don't repeat its type. `minutes = 3;` assigns; `int minutes {3};` creates a new variable. Two declarations of the same name in the same scope are an error; an inner scope can hide the outer one without warning.

## How long an object exists

**Lifetime** describes when an object exists during execution. A local object is created when execution reaches its declaration and destroyed when its block ends. Each call gets new locals:

```cpp
void tap() {
    int taps {0};
    ++taps;
    std::cout << taps << '\n';  // every call prints 1
}
```

A global object lives until the program ends. A global `int` without an initializer starts at zero, though writing `{0}` still makes your intention clear. A member normally lives as long as the object containing it.

Some objects have no name and live beyond a scope. The book's `new Record{"Hume"}` creates one and returns its address. It stays alive until `delete` destroys it. Forgetting cleanup causes a **memory leak**. Types such as `std::string` manage their internal memory automatically; later sessions show how.

## Exercise: Update the existing estimate

The starter accidentally creates a second `minutes`. Replace that declaration with an assignment so both lines use the updated outer variable.

```expected
inside: 8
after: 8
```

```cpp starter
#include <iostream>

int main() {
    int minutes {10};
    {
        int minutes {3};  // TODO: assign to the outer variable.
        minutes += 5;
        std::cout << "inside: " << minutes << '\n';
    }
    std::cout << "after: " << minutes << '\n';
}
```

```cpp solution
#include <iostream>

int main() {
    int minutes {10};
    {
        minutes = 3;
        minutes += 5;
        std::cout << "inside: " << minutes << '\n';
    }
    std::cout << "after: " << minutes << '\n';
}
```
