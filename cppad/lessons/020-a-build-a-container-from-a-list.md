---
id: 48
title: Build a container from a list
concept: std::initializer_list, initializer-list constructors, braces versus parentheses, static_cast
minutes: 12
source: A Tour of C++
source_pages: 38-39
---
# Build a container from a list

`Timetable times{3, 2, 4};` can mean "store these three values" when the class has an **initializer-list constructor**: a constructor taking `std::initializer_list<int>` from `<initializer_list>`.

The compiler puts the supplied values in a hidden array and passes a small object referring to it. You can use a range-for and `size()` on that object. Its values are read-only; it has neither `[]` nor `push_back`. Values cannot narrow: `{3, 2.5}` is invalid for an integer list.

Copy the values into storage you own. Here the vector member accepts the list directly, so `: departures{times}` initializes it. The colon still starts a *member initializer list*, which is a different meaning of "list".

For a raw array, the same constructor would allocate `new int[times.size()]`, then copy each value with a loop. The book uses `std::copy(times.begin(), times.end(), elem)` for that loop; algorithms come later.

## Braces mean elements

With `std::vector<int> zeros(3);`, parentheses request three zero-initialized elements. `std::vector<int> single{3};` lists one element, the number 3. Braces prefer a usable initializer-list constructor. Empty braces still choose a default constructor when one exists.

> ⚠️ `std::vector<int>(6, 1)` contains six ones; `std::vector<int>{6, 1}` contains two elements. Both compile.

## One explicit conversion

A vector's size uses `size_t`, an unsigned size type. Our small timetable exposes `int size()`, so `static_cast<int>(departures.size())` explicitly converts it. A cast does not check whether a value fits: use it only when you know that it does. `static_cast<int>(2.9)` discards the fraction. Prefer matching types; keep necessary casts in one place. Older code may spell this `(int)value`; prefer the named cast.

## Exercise: Accept the listed values

Replace the constructor's empty member initialization with `: departures{times}`. Then fix `zeros` to request three zeros using parentheses. Everything else is given.

```expected
3 values, total 9
3 zeros, 1 listed value
```

```cpp starter
#include <initializer_list>
#include <iostream>
#include <vector>
class Timetable {
public:
    Timetable(std::initializer_list<int> times) : departures{} { (void)times; } // TODO: copy the list into departures
    int size() const { return static_cast<int>(departures.size()); }
    int total() const {
        int sum{0};
        for (int t : departures) { sum += t; }
        return sum;
    }
private:
    std::vector<int> departures;
};
int main() {
    Timetable times{3, 2, 4};
    std::vector<int> zeros{3}; // TODO: request a size
    std::vector<int> single{3};
    std::cout << times.size() << " values, total " << times.total() << '\n';
    std::cout << zeros.size() << " zeros, " << single.size() << " listed value\n";
}
```

```cpp solution
#include <initializer_list>
#include <iostream>
#include <vector>
class Timetable {
public:
    Timetable(std::initializer_list<int> times) : departures{times} { }
    int size() const { return static_cast<int>(departures.size()); }
    int total() const {
        int sum{0};
        for (int t : departures) { sum += t; }
        return sum;
    }
private:
    std::vector<int> departures;
};
int main() {
    Timetable times{3, 2, 4};
    std::vector<int> zeros(3);
    std::vector<int> single{3};
    std::cout << times.size() << " values, total " << times.total() << '\n';
    std::cout << zeros.size() << " zeros, " << single.size() << " listed value\n";
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
