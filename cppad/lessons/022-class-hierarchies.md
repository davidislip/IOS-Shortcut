---
id: 54
title: Check overrides and cleanup
concept: override checking, virtual destructors, destruction order, base pointers
minutes: 12
source: A Tour of C++
source_pages: 42-45
---
# Check overrides and cleanup

A call through `const Announcement*` must reach the correct text function. Cleanup through a base pointer must reach the correct destructor too. Both rely on virtual functions, but a small declaration mistake can break the intended behavior.

## Make mismatches visible

An override must match the virtual function's name, parameter types and trailing `const`. A misspelled `txt()` is an unrelated function. A `text()` without `const` also differs from `text() const`.

Without `override`, those mistakes can compile while a caller keeps using the base's version. With `override`, the compiler reports the mismatch where it happens. Introduce a virtual operation using `virtual` in the base; mark replacements `override` in derived classes. The replacement remains virtual without repeating the word.

A new operation, such as Smiley's `wink()`, uses `virtual` if further derived classes may replace it. It does not use `override` when the base declares no matching operation.

## Destruction starts at the actual type

Imagine `Shape* p` pointing to a Smiley derived from Circle. If Shape has a virtual destructor, `delete p` runs Smiley's destructor, then Circle's, then Shape's. At each level the destructor body runs before its members and base are destroyed. Construction builds the base first; destruction removes it last.

This matters when the derived class owns resources, such as the book's Smiley owning its eyes and mouth. A vector of raw pointers destroys the pointers themselves, not the pointed-to objects; its owner would still need cleanup. Smart pointers will automate that in the next lessons.

> ⚠️ Deleting a derived object through a base pointer without a virtual destructor is undefined behavior. Do not test it by running a deliberately broken delete. Give interfaces a virtual destructor even when their own cleanup is empty.

## Exercise: Repair the missing override

The constructors and Arrival's text are ready. Delayed_arrival currently has a function named `txt`, so the display uses Arrival's text and loses the delay. Rename that method to `text` and add `override` after its `const`. Leave the base destructor virtual.

The display loop should produce the full delayed message through its `const Announcement*`, with no changes to `main`.

```expected
Yonge train in 3 min
Bloor train in 8 min, delayed 5 min
Sheppard train in 12 min
```

```cpp starter
#include <iostream>
#include <string>
#include <vector>

class Announcement {
public:
    virtual std::string text() const = 0;
    virtual ~Announcement() {}
};

class Arrival : public Announcement {
public:
    Arrival(const std::string& line, int minutes) : line_name{line}, wait{minutes} { }

    std::string text() const override {
        return line_name + " train in " + std::to_string(wait) + " min";
    }

private:
    std::string line_name;
    int wait;
};

class Delayed_arrival : public Arrival {
public:
    Delayed_arrival(const std::string& line, int minutes, int delay)
        : Arrival{line, minutes}, delay_minutes{delay} { }

    std::string txt() const { // TODO: text() const override
        return Arrival::text() + ", delayed " + std::to_string(delay_minutes) + " min";
    }

private:
    int delay_minutes;
};

int main() {
    Arrival yonge {"Yonge", 3};
    Delayed_arrival bloor {"Bloor", 8, 5};
    Arrival sheppard {"Sheppard", 12};

    std::vector<const Announcement*> board {&yonge, &bloor, &sheppard};
    for (auto a : board) {
        std::cout << a->text() << '\n';
    }
}
```

```cpp solution
#include <iostream>
#include <string>
#include <vector>

class Announcement {
public:
    virtual std::string text() const = 0;
    virtual ~Announcement() {}
};

class Arrival : public Announcement {
public:
    Arrival(const std::string& line, int minutes) : line_name{line}, wait{minutes} { }

    std::string text() const override {
        return line_name + " train in " + std::to_string(wait) + " min";
    }

private:
    std::string line_name;
    int wait;
};

class Delayed_arrival : public Arrival {
public:
    Delayed_arrival(const std::string& line, int minutes, int delay)
        : Arrival{line, minutes}, delay_minutes{delay} { }

    std::string text() const override {
        return Arrival::text() + ", delayed " + std::to_string(delay_minutes) + " min";
    }

private:
    int delay_minutes;
};

int main() {
    Arrival yonge {"Yonge", 3};
    Delayed_arrival bloor {"Bloor", 8, 5};
    Arrival sheppard {"Sheppard", 12};

    std::vector<const Announcement*> board {&yonge, &bloor, &sheppard};
    for (auto a : board) {
        std::cout << a->text() << '\n';
    }
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
