---
id: 34
title: Using names locally
concept: using-declaration, using-directive, scope, shadowing, ambiguity, headers
minutes: 12
source: A Tour of C++
source_pages: 26-27
---
# Using names locally

Qualified names make it clear which library a function belongs to. Sometimes a long prefix distracts from a short function's work. C++ offers two ways to omit it; their reach differs.

## Import one name

`using Metro::fare;` is a **using-declaration**. Inside its scope, plain fare names Metro's fare. A declaration within a block can hide an outer declaration with the same name. When the block ends, that choice ends too.

`using std::cout;` permits cout; it does not bring in string or any other std name. For an overloaded function, the declaration makes its overloads available together.

## Make a namespace's names findable

`using namespace Metro;` is a **using-directive**. It makes all Metro's names available to lookup. If Bus's names are also made available, plain `fare(1)` has two equally good candidates and the compiler reports an ambiguous call. It will not guess.

This can happen with std too: a global variable named count may clash with `std::count` after `using namespace std;`. Naming the intended member explicitly avoids the ambiguity.

> ⚠️ Never put a using-directive in a header. Its text is included into other files, extending the directive's effects to callers who never asked for it. Keep a using-declaration local when only one block needs the shorter name.

## Exercise: A local shorthand

The namespaces, out-of-namespace Bus definition and four qualified calls are supplied. In main's final block, add `using Metro::fare;`, then print `with using: ` followed by `fare(2)` and a newline. Call fare without a prefix in that block. This is the only edit needed.

```expected
Metro, 1 zone: 325
Bus, 1 zone: 300
Metro, 3 zones: 425
Bus, 3 zones: 300
with using: 375
```

```cpp starter
#include <iostream>
#include <string>

namespace Metro {
    constexpr int base_fare {325};

    int fare(int zones) {
        return base_fare + 50 * (zones - 1);
    }

    std::string name() { return "Metro"; }
}

namespace Bus {
    constexpr int base_fare {300};
    int fare(int zones);
    std::string name() { return "Bus"; }
}

int Bus::fare(int) {
    return base_fare;
}

int main() {
    std::cout << Metro::name() << ", 1 zone: " << Metro::fare(1) << '\n';
    std::cout << Bus::name() << ", 1 zone: " << Bus::fare(1) << '\n';
    std::cout << Metro::name() << ", 3 zones: " << Metro::fare(3) << '\n';
    std::cout << Bus::name() << ", 3 zones: " << Bus::fare(3) << '\n';

    {
        // TODO: bring in Metro::fare and print fare(2).
    }

}
```

```cpp solution
#include <iostream>
#include <string>

namespace Metro {
    constexpr int base_fare {325};

    int fare(int zones) {
        return base_fare + 50 * (zones - 1);
    }

    std::string name() { return "Metro"; }
}

namespace Bus {
    constexpr int base_fare {300};
    int fare(int zones);
    std::string name() { return "Bus"; }
}

int Bus::fare(int) {
    return base_fare;
}

int main() {
    std::cout << Metro::name() << ", 1 zone: " << Metro::fare(1) << '\n';
    std::cout << Bus::name() << ", 1 zone: " << Bus::fare(1) << '\n';
    std::cout << Metro::name() << ", 3 zones: " << Metro::fare(3) << '\n';
    std::cout << Bus::name() << ", 3 zones: " << Bus::fare(3) << '\n';

    {
        using Metro::fare;
        std::cout << "with using: " << fare(2) << '\n';
    }

}
```

**Stop here:** when Check passes, this ride's lesson is complete.
