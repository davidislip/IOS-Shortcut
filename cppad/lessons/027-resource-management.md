---
id: 67
title: Forbid copies that make no sense
concept: deleted operations, identity, slicing, noncopyable classes, reference parameters
minutes: 12
source: A Tour of C++
source_pages: 54-58
---
# Forbid copies that make no sense

A Timings value can be copied sensibly. A Gate represents one real turnstile: copying its counter creates a second object that no longer tracks the same gate. Some types should forbid copying altogether.

Write **= delete** instead of a function body to forbid that operation. For Gate, declare `Gate(const Gate&) = delete;` and `Gate& operator=(const Gate&) = delete;`. A call requiring either operation then fails at compile time.

Deleting copy operations also suppresses generated moves, so this Gate cannot be moved either. A deliberately move-only class would need suitable move operations supplied separately.

## The hierarchy version: slicing

Another copying trap occurs when a derived object is passed by value as its base. Given a Train derived from a concrete Vehicle, `void show(Vehicle v)` copies only the Vehicle part. The resulting object is a plain Vehicle, and virtual calls no longer reach Train. This loss of the derived part is called **slicing**.

Pass hierarchy objects by reference or pointer so the complete original object remains available. A base can additionally delete its copy operations to prohibit accidental slicing. If that base needs a no-argument constructor, declare `Vehicle() = default;`: even a deleted copy constructor counts as a declared constructor and prevents automatic default construction.

If copying through a base interface is genuinely required, a virtual `clone()` function is a common design; it is beyond this exercise.

> ⚠️ Passing by value can compile while quietly updating only a copy. The type system can reject it once copying is deleted, but you must still choose the correct reference type.

## Exercise: Count on the actual gate

Timings already follows the rule of zero; leave it alone. The supplied output first checks those value operations, then the gate.

Add Gate's deleted copy constructor and deleted copy assignment. Change `let_through(Gate g, int people)` to accept `Gate&`, so each `pass()` changes the real turnstile. It cannot be a const reference because passing people changes its counter.

The starter prints zero gate passes because it updates a copy. After the edit it must print three. The empty moved-from vector lines reflect this app's library; they are not a portable promise for every vector move.

```expected
weekday: [3 2 4] 9 min
detour: [3 7 4] 14 min
express: [1 2 4] 7 min
a: [] 0 min
b: [] 0 min
c: [2 2 3] 7 min
north gate: 3 passes
```

```cpp starter
#include <initializer_list>
#include <iostream>
#include <string>
#include <utility>
#include <vector>

class Timings {
public:
    Timings(std::initializer_list<int> list) : minutes{list} { }

    int& operator[](int i) { return minutes[i]; }
    const int& operator[](int i) const { return minutes[i]; }
    int size() const { return static_cast<int>(minutes.size()); }
    int total() const {
        int sum {0};
        for (int m : minutes) {
            sum += m;
        }
        return sum;
    }

private:
    std::vector<int> minutes;
};

class Gate {
public:
    explicit Gate(const std::string& where) : place{where} { }
    // TODO: forbid copy construction and copy assignment.
    void pass() { ++passes; }
    std::string name() const { return place; }
    int count() const { return passes; }
private:
    std::string place;
    int passes {0};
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
    std::cout << label << ": [";
    for (int i = 0; i < t.size(); ++i) {
        if (i > 0) {
            std::cout << ' ';
        }
        std::cout << t[i];
    }
    std::cout << "] " << t.total() << " min\n";
}

void let_through(Gate g, int people) {
    for (int i = 0; i < people; ++i) {
        g.pass();
    }
}

int main() {
    Timings weekday {3, 2, 4};
    Timings detour = weekday;
    detour[1] = 7;
    Timings express {2, 2};
    express = weekday;
    express[0] = 1;

    Timings a = express_run(true);
    Timings b {std::move(a)};
    Timings c {5};
    c = std::move(b);

    print("weekday", weekday);
    print("detour", detour);
    print("express", express);
    print("a", a);
    print("b", b);
    print("c", c);

    Gate north {"north"};
    let_through(north, 3);
    std::cout << north.name() << " gate: " << north.count() << " passes\n";
}
```

```cpp solution
#include <initializer_list>
#include <iostream>
#include <string>
#include <utility>
#include <vector>

class Timings {
public:
    Timings(std::initializer_list<int> list) : minutes{list} { }

    int& operator[](int i) { return minutes[i]; }
    const int& operator[](int i) const { return minutes[i]; }
    int size() const { return static_cast<int>(minutes.size()); }
    int total() const {
        int sum {0};
        for (int m : minutes) {
            sum += m;
        }
        return sum;
    }

private:
    std::vector<int> minutes;
};

class Gate {
public:
    explicit Gate(const std::string& where) : place{where} { }
    Gate(const Gate&) = delete;
    Gate& operator=(const Gate&) = delete;
    void pass() { ++passes; }
    std::string name() const { return place; }
    int count() const { return passes; }
private:
    std::string place;
    int passes {0};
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
    std::cout << label << ": [";
    for (int i = 0; i < t.size(); ++i) {
        if (i > 0) {
            std::cout << ' ';
        }
        std::cout << t[i];
    }
    std::cout << "] " << t.total() << " min\n";
}

void let_through(Gate& g, int people) {
    for (int i = 0; i < people; ++i) {
        g.pass();
    }
}

int main() {
    Timings weekday {3, 2, 4};
    Timings detour = weekday;
    detour[1] = 7;
    Timings express {2, 2};
    express = weekday;
    express[0] = 1;

    Timings a = express_run(true);
    Timings b {std::move(a)};
    Timings c {5};
    c = std::move(b);

    print("weekday", weekday);
    print("detour", detour);
    print("express", express);
    print("a", a);
    print("b", b);
    print("c", c);

    Gate north {"north"};
    let_through(north, 3);
    std::cout << north.name() << " gate: " << north.count() << " passes\n";
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
