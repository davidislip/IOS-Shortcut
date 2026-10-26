---
id: 59
title: Replace an existing object by copying
concept: copy assignment, self-assignment, return this, rule of three
minutes: 12
source: A Tour of C++
source_pages: 48-50
---
# Replace an existing object by copying

Copy construction starts a new object's lifetime. **Copy assignment** replaces an object that already exists and may own storage of its own. The two operations must agree about what a copy means.

For Timings, a copy always means an independent array. Its copy constructor is supplied below. Your job is the assignment operator, `Timings& operator=(const Timings& t)`.

## Keep the source alive until copying is done

Use this sequence:

1. Allocate a new array of `t.sz` integers.
2. Copy every source element into it.
3. Release this object's old array with `delete[] elem`.
4. Store the new pointer and `t.sz`, then return `*this`.

A constructor does not need step 3 because a new object owns no old array. Assignment does: omitting it leaks the old storage on every assignment.

The order also handles **self-assignment**, when the source and destination are the same object. It can happen indirectly, such as `routes[i] = routes[j]` when both indices are equal. Allocating and copying first preserves the source until all its values are safely in the new array.

> ⚠️ Deleting `elem` first would also delete the source during self-assignment. Reading freed elements afterward is undefined behavior. Do not use a deliberately broken version as an experiment.

Returning `*this` by reference returns the object you just assigned to. This supports chained assignment such as `a = b = c` without making another copy.

A destructor, copy constructor and copy assignment form the **rule of three**: if raw ownership requires one, design all three together. Writing only a copy constructor does not fix the generated shallow assignment. Moving will extend the set later.

Classes made from `std::vector` or `std::string` usually need none of this code. Their members already copy themselves correctly; a generated memberwise copy can therefore be correct for the enclosing class too.

## Exercise: Finish copy assignment

Replace only the no-op assignment body. Follow the four steps above; all other methods and `main` are ready. The new array can be called `p`. The check changes both copies and verifies weekday still contains its original segments.

```expected
weekday: 3 2 4 (9 min)
detour: 3 7 4 (14 min)
express: 1 2 4 (7 min)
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

    Timings(const Timings& t) : elem{new int[t.sz]}, sz{t.sz} {
        for (int i = 0; i < sz; ++i) {
            elem[i] = t.elem[i];
        }
    }

    Timings& operator=(const Timings& t) {
        (void)t;
        // TODO: allocate, copy, release old storage, take over, return *this.
        return *this;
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
    Timings express {2, 2};
    express = weekday;
    express[0] = 1;
    print("weekday", weekday);
    print("detour", detour);
    print("express", express);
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

    Timings& operator=(const Timings& t) {
        int* p {new int[t.sz]};
        for (int i = 0; i < t.sz; ++i) {
            p[i] = t.elem[i];
        }
        delete[] elem;
        elem = p;
        sz = t.sz;
        return *this;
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
    Timings express {2, 2};
    express = weekday;
    express[0] = 1;
    print("weekday", weekday);
    print("detour", detour);
    print("express", express);
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
