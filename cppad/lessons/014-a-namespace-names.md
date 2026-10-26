---
id: 33
title: Keeping names in namespaces
concept: namespace, qualified names, external namespace definitions, global namespace, nested namespaces, namespace aliases
minutes: 12
source: A Tour of C++
source_pages: 26-27
---
# Keeping names in namespaces

Two libraries may both define a fare function. A **namespace** groups related names under a label so they can coexist:

```cpp
namespace Metro {
    constexpr int base_fare {325};
    int fare(int zones) { return base_fare + 50 * (zones - 1); }
}
```

Outside the braces, use the **qualified name** `Metro::fare`, just as you use `std::cout`. Inside, previously declared names such as base_fare need no prefix. Unlike a class, a namespace is read top to bottom.

The namespace is a group of names, not a type: you cannot create a Metro object. It needs no semicolon after its closing brace. You can reopen it to add declarations, including from another file; standard headers all add names to std this way.

## Define a function outside the braces

You may declare `int fare(int zones);` in Bus, then define `int Bus::fare(int) { return base_fare; }` below. Once the compiler sees `Bus::`, subsequent names are looked up inside Bus. The bus ignores zones, so the definition leaves its parameter unnamed.

The return type appears before that prefix. If a namespace's function returns its own type, qualify the return type too: `Metro::Ticket Metro::make_ticket()`.

Names declared outside namespaces belong to the **global namespace**. The program starts in global main. The book also defines My_code::main, but that is an ordinary function called by the real main.

> ⚠️ Forgetting `Bus::` on the definition creates a different, global fare. It does not define Bus's declared function, so a call to Bus::fare can produce a missing-symbol linker error.

## Longer names can have short aliases

`namespace Metro::Fares { /* declarations */ }` defines a nested namespace. `namespace mf = Metro::Fares;` makes an **alias**, a second name for it. Then `mf::adult` and `Metro::Fares::adult` refer to the same declaration.

## Exercise: Call the right fare

Metro and Bus already supply different fare functions. Add just two output lines to main, calling each with 3 zones and using qualified names. Match the labels below.

```expected
Metro: 425
Bus: 300
```

```cpp starter
#include <iostream>
namespace Metro {
    constexpr int base_fare {325};
    int fare(int zones) { return base_fare + 50 * (zones - 1); }
}

namespace Bus {
    constexpr int base_fare {300};
    int fare(int zones);
}
int Bus::fare(int) { return base_fare; }
int main() {
    // TODO: print the Metro and Bus fares for 3 zones.
}
```

```cpp solution
#include <iostream>
namespace Metro {
    constexpr int base_fare {325};
    int fare(int zones) { return base_fare + 50 * (zones - 1); }
}

namespace Bus {
    constexpr int base_fare {300};
    int fare(int zones);
}
int Bus::fare(int) { return base_fare; }
int main() {
    std::cout << "Metro: " << Metro::fare(3) << '\n';
    std::cout << "Bus: " << Bus::fare(3) << '\n';
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
