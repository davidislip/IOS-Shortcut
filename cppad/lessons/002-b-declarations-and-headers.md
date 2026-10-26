---
id: 4
title: Declarations and headers
concept: function declarations and definitions, declaration order, linker errors, headers, cmath
minutes: 10
source: A Tour of C++
source_pages: 3-5
---
# Declarations and headers

A compiler reads your source file from top to bottom. Before it can check a call, it needs to know the function's name, result type and parameter types.

## Promise first, body later

```cpp
#include <iostream>

double cube(double x);    // declaration

int main() {
    std::cout << cube(2) << "\n";
}

double cube(double x) {   // definition
    return x * x * x;
}
```

This prints 8. The first `cube` line is a **declaration**: it introduces the function without saying how it works. Its semicolon replaces the body.

The final `cube` is a **definition**: it supplies the body. Every definition also declares the function, which is why placing the whole function above `main` works too.

A declaration's parameter names are optional: `double cube(double);` means the same thing. A useful name still helps the reader understand the input.

> ⚠️ Remove the declaration and the call fails with “use of undeclared identifier 'cube'.” An **identifier** is a name. A definition later in the file comes too late to help that call.

The opposite mistake is a declaration with no definition anywhere. The compiler accepts the promise, but the **linker** cannot find the body and reports an “undefined symbol.” These messages point to different stages of building the program.

## Headers introduce library tools

A **header** is a file containing declarations. `#include <iostream>` introduces input/output tools. `#include <cmath>` introduces mathematical functions, including `std::sqrt` for the square root.

```cpp
#include <cmath>
#include <iostream>

int main() {
    std::cout << std::sqrt(16.0) << "\n";
    std::cout << std::sqrt(2.0) << "\n";
}
```

This prints 4 and 1.41421. The second result follows the usual six-significant-digit output format.

Include the header for each library tool you use. One header may happen to include another, but relying on that makes code fail on a different library or compiler.

The same argument checking applies to library functions: `std::sqrt("three")` has no matching version that accepts text.

## Exercise: Put the summary first

The starter keeps `main` above the helper, making the program's overall action easy to find. Add the missing declaration and the missing library header.

```expected
cube: 8
square root: 4
```

```cpp starter
#include <iostream>
// TODO: include the header that declares std::sqrt.

// TODO: declare cube: takes a double and returns a double.

int main() {
    std::cout << "cube: " << cube(2) << "\n";
    std::cout << "square root: " << std::sqrt(16.0) << "\n";
}

double cube(double x) {
    return x * x * x;
}
```

The starter is deliberately incomplete. A declaration ends in `;`; it does not need another copy of the function body.

```cpp solution
#include <cmath>
#include <iostream>

double cube(double x);

int main() {
    std::cout << "cube: " << cube(2) << "\n";
    std::cout << "square root: " << std::sqrt(16.0) << "\n";
}

double cube(double x) {
    return x * x * x;
}
```
