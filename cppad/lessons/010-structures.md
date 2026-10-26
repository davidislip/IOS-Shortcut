---
id: 24
title: Pointers to records
concept: struct pointers, operator arrow, nullptr, passing structs by pointer
minutes: 12
source: A Tour of C++
source_pages: 15-17
---
# Pointers to records

You can now build and read a Trip. This ride is about a function that might receive **no trip**. A pointer expresses that choice: it contains a Trip's address, or `nullptr`.

## A dot or an arrow?

An object or reference uses a dot, `t.line`. A pointer uses an arrow, `p->line`:

```cpp
Trip* p {&t};
// p->line is the same member as (*p).line.
```

`*p` follows the pointer to the object. The arrow combines that step with member access. The parentheses in `(*p).line` matter because the dot binds before the star.

Operations can chain: `p->minutes.size()` reaches the vector, then calls its size function. To pass the whole Trip to `longest(const Trip&)`, use `longest(*p)`.

Choose the parameter that states the function's needs: `const Trip&` for an existing record to read, `Trip&` to change one, or `const Trip*` when the record may be absent. Const prevents changes through this parameter.

> ⚠️ Never use `->` or `*` on a null pointer. Test first, then access members only in the branch where the pointer is valid.

## Exercise: Print a trip or its absence

`read_trip` and `longest` are supplied from the record exercise. Complete only `print_trip`. Print `no trip` for a null pointer; otherwise print the line, vector size and longest segment in the format below. Both branches finish with a newline.

Check supplies one trip and calls your function with both its address and `nullptr`.

```stdin
Yonge 3 2 5 2
```

```expected
Yonge: 4 segments, longest 5 minutes
no trip
```

```cpp starter
#include <iostream>
#include <string>
#include <vector>

struct Trip {
    std::string line;
    std::vector<int> minutes;
};

Trip read_trip(int segments) {
    Trip t;
    std::cin >> t.line;
    for (int i = 0; i < segments; ++i) {
        int m {0};
        std::cin >> m;
        t.minutes.push_back(m);
    }
    return t;
}

int longest(const Trip& t) {
    int best {0};
    for (auto m : t.minutes) {
        if (m > best) {
            best = m;
        }
    }
    return best;
}

void print_trip(const Trip* p) {
    // TODO: check p, then print the trip or "no trip".
}

int main() {
    Trip t {read_trip(4)};
    print_trip(&t);
    print_trip(nullptr);
}
```

```cpp solution
#include <iostream>
#include <string>
#include <vector>

struct Trip {
    std::string line;
    std::vector<int> minutes;
};

Trip read_trip(int segments) {
    Trip t;
    std::cin >> t.line;
    for (int i = 0; i < segments; ++i) {
        int m {0};
        std::cin >> m;
        t.minutes.push_back(m);
    }
    return t;
}

int longest(const Trip& t) {
    int best {0};
    for (auto m : t.minutes) {
        if (m > best) {
            best = m;
        }
    }
    return best;
}

void print_trip(const Trip* p) {
    if (p == nullptr) {
        std::cout << "no trip\n";
    } else {
        std::cout << p->line << ": " << p->minutes.size() << " segments, longest "
                  << longest(*p) << " minutes\n";
    }
}

int main() {
    Trip t {read_trip(4)};
    print_trip(&t);
    print_trip(nullptr);
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
