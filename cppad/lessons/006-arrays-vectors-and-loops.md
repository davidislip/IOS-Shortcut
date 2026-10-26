---
id: 15
title: Vectors and range-for
concept: range-for, element copies, running totals, std::vector, size, push_back, vector copying
minutes: 12
source: A Tour of C++
source_pages: 9-10
---
# Vectors and range-for

When you want every element in order, you don't need to manage an index.

## Visit each element

```cpp
#include <iostream>

int main() {
    int stops[] {3, 1, 4};
    int total {0};
    for (auto x : stops) {
        total += x;
    }
    std::cout << total << '\n';  // 8
}
```

This **range-for** reads “for each `x` in `stops`.” Each repetition puts a copy of the next element into `x`. `auto` deduces `int`; `for (int x : stops)` works too.

The running total starts before the loop. Declare it inside the body and it would restart at zero every time.

You can loop over a list written directly:

```cpp
for (auto minutes : {2, 1, 2, 2}) {
    std::cout << minutes << " min\n";
}
```

Use a range-for when you want the elements. Use a counting `for` when you need the index, such as walking two arrays together.

> ⚠️ The element variable is a copy. Changing `x` does not change the original element. References, in the next session, provide that ability.

A loop also lets you print each element. Printing a built-in array's name directly prints an address rather than its numbers.

## A container that can grow

`std::vector` is a standard-library container: an object that holds other objects. It knows its size, can grow and can be copied.

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> waits {3, 5, 4};
    waits.push_back(6);
    auto backup = waits;
    backup[0] = 10;
    std::cout << waits.size() << " waits\n";       // 4 waits
    std::cout << waits[0] << ' ' << backup[0] << '\n'; // 3 10
}
```

Include `<vector>`. The type inside `< >` is the element type: `std::vector<double>` and `std::vector<std::string>` work too.

`waits.size()` asks how many elements exist. The dot calls a **member function**, a function belonging to the object. `push_back` adds one element at the end. A declaration without values, `std::vector<int> waits;`, starts empty.

Vectors store their elements next to each other, like arrays. Unlike built-in arrays, assigning a vector copies all its elements. Changing the copy leaves the original alone.

A range-for works on vectors unchanged. It also avoids comparing an `int` index with `size()`, whose result has an unsigned type.

Like built-in arrays, a vector's `[ ]` operator does not check bounds. Choose valid indexes. For your own growing lists, prefer `std::vector`; built-in arrays are lower-level tools.

## Exercise: Record today's wait

The arrival-time loop is complete. Finish only the wait log: append today's 6-minute wait, total the elements with a range-for, and print the vector's size and the total.

```expected
Union 0
King 2
Queen 3
Dundas 5
College 7
4 waits, 18 min total
```

```cpp starter
#include <iostream>
#include <string>
#include <vector>

int main() {
    constexpr int segments {4};
    const std::string stations[segments + 1] {"Union", "King", "Queen", "Dundas", "College"};
    const int minutes[segments] {2, 1, 2, 2};
    int elapsed {0};
    std::cout << stations[0] << ' ' << elapsed << '\n';
    for (int i = 0; i < segments; ++i) {
        elapsed += minutes[i];
        std::cout << stations[i + 1] << ' ' << elapsed << '\n';
    }

    std::vector<int> waits {3, 5, 4};
    // TODO: push_back today's 6-minute wait.
    int total {0};
    // TODO: add each wait to total with a range-for.
    std::cout << waits.size() << " waits, " << total << " min total\n";
}
```

```cpp solution
#include <iostream>
#include <string>
#include <vector>

int main() {
    constexpr int segments {4};
    const std::string stations[segments + 1] {"Union", "King", "Queen", "Dundas", "College"};
    const int minutes[segments] {2, 1, 2, 2};   // minutes[i]: stations[i] to stations[i + 1]

    int elapsed {0};
    std::cout << stations[0] << ' ' << elapsed << '\n';
    for (int i = 0; i < segments; ++i) {
        elapsed += minutes[i];
        std::cout << stations[i + 1] << ' ' << elapsed << '\n';
    }

    std::vector<int> waits {3, 5, 4};   // platform waits before your last 3 trains
    waits.push_back(6);
    int total {0};
    for (auto w : waits) {
        total += w;
    }
    std::cout << waits.size() << " waits, " << total << " min total\n";
}
```
