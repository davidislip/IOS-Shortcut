---
id: 61
title: Transfer storage in a move constructor
concept: move constructors, ownership transfer, moved-from invariants, noexcept
minutes: 12
source: A Tour of C++
source_pages: 50-52
---
# Transfer storage in a move constructor

A Timings object owns its array through `elem` and records its length in `sz`. Its move constructor can transfer those two small values instead of allocating and copying every element.

Before moving, the source points at an array. Afterward, the new object points at that same array, and the source must stop owning it. Our class chooses a precise moved-from state: `elem == nullptr` and `sz == 0`.

The signature is `Timings(Timings&& t) noexcept`. The parameter is not const: moving changes the source. The initializer takes `t.elem` and `t.sz`. The body then resets those source members.

## Transfer means one owner afterward

If we merely copied the pointer and left the source unchanged, both destructors would delete the array. Resetting the source is what turns a shallow pointer copy into an ownership transfer.

`delete[] nullptr` does nothing, so the source remains safe to destroy. Its `size()` reports zero and its `total()` performs no iterations. This empty state preserves the class's invariant without pretending the old elements still belong to the source.

> ⚠️ Do not delete the source's array while resetting it. The new object now owns that very array. Reset only the source's pointer and size.

## Why noexcept belongs here

`noexcept` promises that this operation does not throw an exception. Transferring a pointer and an integer needs no allocation and can make that promise. In ordinary C++, a growing vector may copy its elements instead of using a potentially throwing move, so correctly marking moves helps library containers choose efficient transfers. The app disables exceptions, but the declaration still documents the operation correctly.

If a function is declared in a class and defined outside it, `noexcept` must appear in both places.

## Exercise: Complete the transfer

The other operations are supplied. Replace only the move constructor's temporary empty implementation: initialize `elem` from `t.elem` and `sz` from `t.sz`; then reset `t.elem` to null and `t.sz` to zero. Keep the tracing line.

Here it is valid to check the source is empty because that is our class's explicit promise. Do not generalize the test to every standard-library type.

```expected
  move
a: 0 segments, 0 min
b: 3 segments, 7 min
```

```cpp starter
#include <initializer_list>
#include <iostream>
#include <string>
#include <utility>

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
        std::cout << "  copy\n";
    }

    Timings& operator=(const Timings& t) {
        int* p {new int[t.sz]};
        for (int i = 0; i < t.sz; ++i) {
            p[i] = t.elem[i];
        }
        delete[] elem;
        elem = p;
        sz = t.sz;
        std::cout << "  copy=\n";
        return *this;
    }

    Timings(Timings&& t) noexcept : elem{nullptr}, sz{0} {
        (void)t;
        // TODO: take t's pointer and size, then reset t to empty.
        std::cout << "  move\n";
    }

    Timings& operator=(Timings&& t) noexcept {
        delete[] elem;
        elem = t.elem;
        sz = t.sz;
        t.elem = nullptr;
        t.sz = 0;
        std::cout << "  move=\n";
        return *this;
    }

    ~Timings() { delete[] elem; }

    int& operator[](int i) { return elem[i]; }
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

int main() {
    Timings a{2, 2, 3};
    Timings b{std::move(a)};
    std::cout << "a: " << a.size() << " segments, " << a.total() << " min\n";
    std::cout << "b: " << b.size() << " segments, " << b.total() << " min\n";
}
```

```cpp solution
#include <initializer_list>
#include <iostream>
#include <string>
#include <utility>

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
        std::cout << "  copy\n";
    }

    Timings& operator=(const Timings& t) {
        int* p {new int[t.sz]};
        for (int i = 0; i < t.sz; ++i) {
            p[i] = t.elem[i];
        }
        delete[] elem;
        elem = p;
        sz = t.sz;
        std::cout << "  copy=\n";
        return *this;
    }

    Timings(Timings&& t) noexcept : elem{t.elem}, sz{t.sz} {
        t.elem = nullptr;
        t.sz = 0;
        std::cout << "  move\n";
    }

    Timings& operator=(Timings&& t) noexcept {
        delete[] elem;
        elem = t.elem;
        sz = t.sz;
        t.elem = nullptr;
        t.sz = 0;
        std::cout << "  move=\n";
        return *this;
    }

    ~Timings() { delete[] elem; }

    int& operator[](int i) { return elem[i]; }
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

int main() {
    Timings a{2, 2, 3};
    Timings b{std::move(a)};
    std::cout << "a: " << a.size() << " segments, " << a.total() << " min\n";
    std::cout << "b: " << b.size() << " segments, " << b.total() << " min\n";
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
