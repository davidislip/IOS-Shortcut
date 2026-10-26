---
id: 62
title: Replace storage by moving
concept: move assignment, releasing old ownership, self-move, return by value
minutes: 12
source: A Tour of C++
source_pages: 50-52
---
# Replace storage by moving

A move constructor creates an object with no old storage to release. **Move assignment** transfers resources into an object that already exists. It must release that object's previous array before taking the source's array.

The signature `Timings& operator=(Timings&& t) noexcept` resembles copy assignment, but it transfers ownership instead of allocating a fresh array and copying values.

## Release, take over, reset

For different source and destination objects, the body performs four jobs: delete the old destination array; take `t.elem` and `t.sz`; reset the source to null and zero; return `*this`. Keep the tracing message so the check distinguishes moving from copying.

Unlike copy assignment, this operation does not read array elements. Its particular ordering also leaves a self-move such as `t = std::move(t)` empty and safe to destroy. That is a valid result for this class; callers should not expect self-move to preserve the previous contents.

> ⚠️ Do not allocate another array in a move. The point is to transfer the one that already exists, regardless of how many elements it holds.

Our move constructor is already complete below. The ordinary constructor, copy operations, destructor and printing helpers are also supplied. The only missing work is the move-assignment body.

## Read the check as ownership changes

`express_run` returns one of two different locals. In this toolchain its chosen Timings is moved to `a`. Next, `b{std::move(a)}` uses the move constructor. Finally, `c = std::move(b)` uses your move assignment because `c` already exists and owns a five-minute segment.

The final `a` and `b` are empty by this class's documented contract. Only `c` owns the three express segments. The old five-minute array must have been released, rather than silently leaked.

## Exercise: Finish move assignment

Replace the supplied no-op body using the four jobs above. Match the move constructor's empty-state convention, print `  move=` with two leading spaces, and return a reference to the destination. No edits are needed in `main` or the other special operations.

```expected
a = express_run(true):
  move
a: 3 segments, 7 min
b {std::move(a)}:
  move
c = std::move(b):
  move=
a: 0 segments, 0 min
b: 0 segments, 0 min
c: 3 segments, 7 min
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

    Timings(Timings&& t) noexcept : elem{t.elem}, sz{t.sz} {
        t.elem = nullptr;
        t.sz = 0;
        std::cout << "  move\n";
    }

    Timings& operator=(Timings&& t) noexcept {
        (void)t;
        // TODO: release old storage, take t's storage, reset t, print "  move=".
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

Timings express_run(bool rush) {
    Timings rush_hour {2, 2, 3};
    Timings off_peak {3, 3, 4};
    if (rush) {
        return rush_hour;
    }
    return off_peak;
}

void print(const std::string& label, const Timings& t) {
    std::cout << label << ": " << t.size() << " segments, " << t.total() << " min\n";
}

int main() {
    std::cout << "a = express_run(true):\n";
    Timings a = express_run(true);
    print("a", a);

    std::cout << "b {std::move(a)}:\n";
    Timings b {std::move(a)};

    std::cout << "c = std::move(b):\n";
    Timings c {5};
    c = std::move(b);

    print("a", a);
    print("b", b);
    print("c", c);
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

Timings express_run(bool rush) {
    Timings rush_hour {2, 2, 3};
    Timings off_peak {3, 3, 4};
    if (rush) {
        return rush_hour;
    }
    return off_peak;
}

void print(const std::string& label, const Timings& t) {
    std::cout << label << ": " << t.size() << " segments, " << t.total() << " min\n";
}

int main() {
    std::cout << "a = express_run(true):\n";
    Timings a = express_run(true);
    print("a", a);

    std::cout << "b {std::move(a)}:\n";
    Timings b {std::move(a)};

    std::cout << "c = std::move(b):\n";
    Timings c {5};
    c = std::move(b);

    print("a", a);
    print("b", b);
    print("c", c);
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
