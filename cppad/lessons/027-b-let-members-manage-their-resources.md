---
id: 66
title: Let members manage their resources
concept: rule of zero, rule of five, generated copy and move, move-only members
minutes: 12
source: A Tour of C++
source_pages: 54-58
---
# Let members manage their resources

Our earlier raw-pointer Timings needed a destructor and four copy and move operations. All five knew about the same pointer and size. Replacing those fields with `std::vector<int> minutes` changes who owns the array: the vector already knows how to manage it.

A generated Timings copy copies its vector member, which makes independent element storage. A generated move moves that vector. Destruction destroys the vector and releases its storage. No custom operation is needed at the Timings level.

This is the **rule of zero**: let resource-owning members do their work, and declare none of those five special operations. It removes repeated ownership code and its opportunities for leaks, shallow copies and inconsistent moved-from states.

The **rule of five** applies when a class itself manages a resource directly, such as an owning raw pointer: design or explicitly forbid all five operations together. It extends the rule of three by adding the move constructor and move assignment.

## Zero also works for unique ownership

A member that can move but cannot copy makes the enclosing class move-only too. For example, a Bay containing `std::unique_ptr<Vehicle> parked` can transfer its parked vehicle into another Bay. A generated copy is unavailable because its unique_ptr member cannot be copied. Bay still needs no custom destructor.

A setter accepting `std::unique_ptr<Vehicle> v` can store it with `parked = std::move(v);`. The parameter has a name, so the transfer needs the explicit move request.

> ⚠️ An empty destructor still counts as a declared destructor and suppresses generated moves. Writing `~Timings() {}` "just in case" changes the class's behavior even though its body does nothing.

Do not replace unnecessary operations with `= delete`. Deleting forbids an operation; removing your declaration lets the compiler generate an appropriate one. Defaulting all five can work, but declaring none is simpler when no custom behavior is needed.

## Exercise: Remove redundant operations

The storage refit is already done: constructor, indexing and total use a vector. The remaining hand-written special operations are unnecessary, and the copy constructor currently replaces the values with zeros.

Remove exactly the five definitions marked by the TODO: both copy operations, both move operations and the destructor. Keep the ordinary list constructor and the normal methods. The generated copy should let detour change its second segment without altering weekday.

```expected
weekday: 9 min
detour: 14 min
```

```cpp starter
#include <initializer_list>
#include <iostream>
#include <vector>
class Timings {
public:
    Timings(std::initializer_list<int> list) : minutes{list} { }
    // TODO: remove these hand-written operations; let the vector do the work.
    Timings(const Timings&) : minutes{0, 0, 0} { }
    Timings& operator=(const Timings&) { return *this; }
    Timings(Timings&& t) noexcept : minutes{t.minutes} { }
    Timings& operator=(Timings&& t) noexcept { minutes = t.minutes; return *this; }
    ~Timings() { }
    int& operator[](int i) { return minutes[i]; }
    int total() const {
        int sum{0};
        for (int m : minutes) { sum += m; }
        return sum;
    }
private:
    std::vector<int> minutes;
};
int main() {
    Timings weekday{3, 2, 4};
    Timings detour{weekday};
    detour[1] = 7;
    std::cout << "weekday: " << weekday.total() << " min\n";
    std::cout << "detour: " << detour.total() << " min\n";
}
```

```cpp solution
#include <initializer_list>
#include <iostream>
#include <vector>
class Timings {
public:
    Timings(std::initializer_list<int> list) : minutes{list} { }
    int& operator[](int i) { return minutes[i]; }
    int total() const {
        int sum{0};
        for (int m : minutes) { sum += m; }
        return sum;
    }
private:
    std::vector<int> minutes;
};
int main() {
    Timings weekday{3, 2, 4};
    Timings detour{weekday};
    detour[1] = 7;
    std::cout << "weekday: " << weekday.total() << " min\n";
    std::cout << "detour: " << detour.total() << " min\n";
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
