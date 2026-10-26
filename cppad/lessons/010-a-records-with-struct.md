---
id: 22
title: Records with struct
concept: user-defined types, struct, members, aggregate initialization, default member initializers, returning a struct
minutes: 12
source: A Tour of C++
source_pages: 15-17
---
# Records with struct

A train's line and car count belong together. A **struct** bundles them into a new type:

```cpp
struct Train {
    std::string line;
    int cars {0};
};
```

The variables inside are **members**. This defines a type; it does not create a train yet. `Train a {"Yonge", 6};` creates one object. The values go to its members in declaration order. Each Train has its own copies.

Use a dot to read or change a member: `a.cars = 4;`. The final semicolon in `};` belongs to the type definition and is required.

An `int` is a **built-in type**, provided by the language. Train is a **user-defined type**, written in ordinary C++, as are the library's `std::string` and `std::vector`. You can use Train as a parameter, a return type, or an element of `std::vector<Train>`.

## Give every member a start

`int cars {0};` is a **default member initializer**: an omitted car count starts at 0. Thus `Train b {"Bloor"};` has zero cars, while an explicit 6 replaces the default. A string initializes itself to empty.

> ⚠️ With plain `int cars;`, writing `Train t;` leaves the car count uninitialized. Reading it is undefined behaviour. Use defaults for number and pointer members. Empty braces, `Train t {};`, also initialize omitted number members to zero.

## Return a whole record

A function returns one value, but that value can contain several members. `return {line, cars};` builds the Train that `make_train` promises to return. No separate output parameters are needed.

## Exercise: Build two train records

Complete only `make_train`: return a Train containing the supplied line and car count. The caller and printing are written. The second train checks the default count.

```expected
Yonge: 6 cars
Bloor: 0 cars
```

```cpp starter
#include <iostream>
#include <string>

struct Train {
    std::string line;
    int cars {0};
};

Train make_train(const std::string& line, int cars) {
    // TODO: return the supplied line and cars as a Train.
    return {};
}

int main() {
    Train a {make_train("Yonge", 6)};
    Train b {"Bloor"};
    std::cout << a.line << ": " << a.cars << " cars\n";
    std::cout << b.line << ": " << b.cars << " cars\n";
}
```

```cpp solution
#include <iostream>
#include <string>

struct Train {
    std::string line;
    int cars {0};
};

Train make_train(const std::string& line, int cars) {
    return {line, cars};
}

int main() {
    Train a {make_train("Yonge", 6)};
    Train b {"Bloor"};
    std::cout << a.line << ": " << a.cars << " cars\n";
    std::cout << b.line << ": " << b.cars << " cars\n";
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
