---
id: 58
title: Give a copy its own storage
concept: memberwise copying, shallow copies, deep copies, copy constructors, const access
minutes: 12
source: A Tour of C++
source_pages: 48-50
---
# Give a copy its own storage

`Timings detour = weekday;` creates a new object from an existing one. That calls a **copy constructor**. Despite the equals sign, it is construction: detour did not exist before this line. A later `detour = weekday;` would be assignment, which gets its own ride.

Without a custom copy constructor, the compiler copies each member. This **memberwise copy** works for an integer or a string: a string copies its characters into independent storage.

A raw pointer is different. Copying `elem` copies an address, not its array. Both Timings would then refer to one array: a **shallow copy**. Changes through one appear in the other, and both destructors attempt to delete the same array. This is undefined behavior, even if a particular run seems fine.

## Allocate, then copy the elements

A **deep copy** gives the new object a separate array. The signature `Timings(const Timings& t)` reads another Timings without changing it. Taking the parameter by value would itself need a copy, so copy constructors must use a reference.

The initializer `elem{new int[t.sz]}` allocates the new array, and `sz{t.sz}` copies its size. The body copies each `t.elem[i]` into `elem[i]`. One Timings member function may access another Timings object's private members.

> ⚠️ Allocate using `t.sz`, not this object's `sz`: members initialize in declaration order, and `elem` is declared first, before `sz` has a value.

The supplied print function takes `const Timings&`. Its reads use `const int& operator[](int) const`; changes on a non-const Timings use the other overload returning `int&`. The const version permits reading but not modifying an element through the returned reference.

## Exercise: Copy each segment

The copy constructor already allocates a separate zero-filled array and copies the size. Fill only its body with a loop copying `t.elem[i]` to `elem[i]` for every index below `sz`.

The check changes the detour's second segment and confirms that weekday stays unchanged. This version only constructs copies; do not add assignments until the next ride supplies that operation.

```expected
weekday: 3 2 4 (9 min)
detour: 3 7 4 (14 min)
```

```cpp starter
#include <initializer_list>
#include <iostream>
#include <string>

class Timings {
public:
    Timings(std::initializer_list<int> list)
        : elem{new int[list.size()]}, sz{static_cast<int>(list.size())} {
        int i {0};
        for (int m : list) {
            elem[i] = m;
            ++i;
        }
    }

    Timings(const Timings& t) : elem{new int[t.sz]{}}, sz{t.sz} {
        // TODO: copy each t.elem[i] into elem[i].
    }

    ~Timings() { delete[] elem; }

    int& operator[](int i) { return elem[i]; }
    const int& operator[](int i) const { return elem[i]; }
    int size() const { return sz; }

    int total() const {
        int sum {0};
        for (int i = 0; i < sz; ++i) {
            sum += elem[i];
        }
        return sum;
    }

private:
    int* elem;
    int sz;
};

void print(const std::string& label, const Timings& t) {
    std::cout << label << ':';
    for (int i = 0; i < t.size(); ++i) {
        std::cout << ' ' << t[i];
    }
    std::cout << " (" << t.total() << " min)\n";
}

int main() {
    Timings weekday {3, 2, 4};
    Timings detour = weekday;
    detour[1] = 7;
    print("weekday", weekday);
    print("detour", detour);
}
```

```cpp solution
#include <initializer_list>
#include <iostream>
#include <string>

class Timings {
public:
    Timings(std::initializer_list<int> list)
        : elem{new int[list.size()]}, sz{static_cast<int>(list.size())} {
        int i {0};
        for (int m : list) {
            elem[i] = m;
            ++i;
        }
    }

    Timings(const Timings& t) : elem{new int[t.sz]}, sz{t.sz} {
        for (int i = 0; i < sz; ++i) {
            elem[i] = t.elem[i];
        }
    }

    ~Timings() { delete[] elem; }

    int& operator[](int i) { return elem[i]; }
    const int& operator[](int i) const { return elem[i]; }
    int size() const { return sz; }

    int total() const {
        int sum {0};
        for (int i = 0; i < sz; ++i) {
            sum += elem[i];
        }
        return sum;
    }

private:
    int* elem;
    int sz;
};

void print(const std::string& label, const Timings& t) {
    std::cout << label << ':';
    for (int i = 0; i < t.size(); ++i) {
        std::cout << ' ' << t[i];
    }
    std::cout << " (" << t.total() << " min)\n";
}

int main() {
    Timings weekday {3, 2, 4};
    Timings detour = weekday;
    detour[1] = 7;
    print("weekday", weekday);
    print("detour", detour);
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
