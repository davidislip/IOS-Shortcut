---
id: 23
title: Reading records
concept: struct members, vector members, passing by reference, returning a struct, free store, new and delete
minutes: 12
source: A Tour of C++
source_pages: 15-17
---
# Reading records

A record can contain a collection. Our Trip keeps a line name and a vector of segment times:

```cpp
struct Trip {
    std::string line;
    std::vector<int> minutes;
};
```

Both members start empty. `t.minutes.push_back(m);` adds one time: first the dot selects the vector, then another dot calls its member function.

A function can build a Trip locally and `return t;`. A reader can take `const Trip&` to inspect it without copying the vector. A function that changes the caller's record takes `Trip&` instead. Both references use the dot operator.

## Where the elements live

The book introduces the same arrangement with a deliberately unfinished type:

```cpp
struct Vector {
    int sz {0};
    double* elem {nullptr};
};
void vector_init(Vector& v, int s) {
    v.elem = new double[s];
    v.sz = s;
}
```

`new double[s]` reserves an array on the **free store**, also called the heap, and returns its first element's address. The elements live separately from the small Vector object. `v.elem[i]` reaches element i, just like array indexing; it means `*(v.elem + i)`.

The reference lets `vector_init` change the caller's members. But users must remember initialization, keep the size correct, and eventually return the array with `delete[] v.elem;`. Forgetting cleanup leaks memory; plain `delete` is the wrong partner for `new[]`.

Our Trip uses `std::vector`, which manages storage and cleanup itself. The book builds its own only to explain how library types work.

## Exercise: Read one trip

Complete only `read_trip`: read the line into `t.line`, then loop `segments` times, reading an integer and adding it to `t.minutes`. Return the completed Trip. The supplied `longest` function reads the record through a const reference and keeps the largest segment time.

On Run, enter the sample below; Check supplies it automatically.

```stdin
Yonge 3 2 5 2
```

```expected
Yonge: longest 5 minutes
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
    // TODO: read t.line, then segments integers into t.minutes.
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

int main() {
    Trip t {read_trip(4)};
    std::cout << t.line << ": longest " << longest(t) << " minutes\n";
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

int main() {
    Trip t {read_trip(4)};
    std::cout << t.line << ": longest " << longest(t) << " minutes\n";
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
