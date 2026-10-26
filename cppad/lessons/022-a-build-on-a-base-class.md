---
id: 53
title: Build on a base class
concept: class hierarchies, base constructors, implementation inheritance, qualified base calls
minutes: 12
source: A Tour of C++
source_pages: 42-45
---
# Build on a base class

A **class hierarchy** is a set of classes built on one another. Here a delayed arrival is a kind of arrival, and an arrival is a kind of announcement. It can therefore be used through either base interface.

The book uses Shape → Circle → Smiley. Smiley adds eyes and a mouth to a circle. Our announcement hierarchy uses the same structure without graphics.

An abstract base gives **interface inheritance**: callers can use every derived object through the shared operations. Building on a concrete Arrival also gives **implementation inheritance**: Delayed_arrival reuses the existing storage, constructor and text formatting.

## Construct the base first

A Delayed_arrival contains a whole Arrival part. The initializer `: Arrival{line, minutes}` calls Arrival's constructor to set that part up. Then `delay_minutes{delay}` initializes the extra member.

Construction always proceeds in this order: base classes, members in their declaration order, then the constructor body. Write the initializer list in that order too. Arrival has no default constructor, so omitting its initializer is an error.

Arrival's `line_name` and `wait` stay private, even to a derived class. Delayed_arrival accesses the existing text through Arrival's public function. `Arrival::text()` explicitly calls the base version on this object.

> ⚠️ Writing just `text()` inside the new `text()` would call itself again, repeatedly. This is **recursion**; here it never ends and overflows the stack. The `Arrival::` qualification selects the intended base function.

A derived class can add ordinary functions, virtual functions and data. Code with only an `Announcement*` can use only Announcement's declared interface, even if the real object has extra operations. A later ride shows how to check the concrete type when needed.

## Exercise: Initialize the delayed arrival

The text methods and display loop are supplied. Complete only Delayed_arrival's constructor initializer list: pass `line` and `minutes` to Arrival, then initialize `delay_minutes` from `delay`. It currently substitutes zero for the delay, so the Bloor line is wrong.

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
        : Arrival{line, minutes}, delay_minutes{0} { (void)delay; } // TODO: store delay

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
