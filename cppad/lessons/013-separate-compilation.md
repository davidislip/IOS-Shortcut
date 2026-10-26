---
id: 32
title: Headers and separate compilation
concept: header files, preprocessor, #include, object files, linker, include guards, inline, duplicate symbols
minutes: 12
source: A Tour of C++
source_pages: 23-26
---
# Headers and separate compilation

Larger programs compile in pieces: Dock's declaration in `Dock.h`, its definitions in `Dock.cpp`, and its caller in `user.cpp`.

## From headers to a program

A **header file** provides declarations. Both implementation and caller write `#include "Dock.h"`. The **preprocessor** replaces that line with the header's text. Quotes search locally first; angle brackets select library headers.

Each .cpp file compiles into an **object file**. The **linker** combines them, matching calls with definitions. Declarations suffice to compile a call; a missing definition causes an `undefined symbol` linker error.

Changing a body usually requires recompiling only its .cpp file. Header changes require recompiling including files, even for private data, which affects object layout. Libraries commonly supply headers plus compiled code. C++20 modules offer another arrangement.

## Avoid duplicate definitions

An **include guard** stops a header being pasted twice into one .cpp file:

```cpp
#ifndef DOCK_H
#define DOCK_H
// class declaration here
#endif
```

`#pragma once` is a common alternative. Neither prevents duplicate function definitions across object files. Keep ordinary bodies in one .cpp file or mark header definitions `inline`. Functions defined inside a class are implicitly inline: matching definitions may appear in multiple files.

> ⚠️ An include guard does not fix a duplicate-symbol linker error caused by an ordinary function defined in a header. It acts within one compilation, not across object files.

## Exercise: Complete the dock implementation

This app compiles one main.cpp. The interface and definitions therefore appear in order in one file; do not add nonexistent local header includes.

Everything except `Dock::give_back` is supplied. Complete that function: return false without changing anything when all slots hold bikes; otherwise increment the bike count and return true. The constructor assumes valid starting counts. The fixed caller exercises empty and full docks.

```expected
take: ok, bikes 1, free 3
take: ok, bikes 0, free 4
take: none left
return: ok, bikes 1, free 3
return: ok, bikes 2, free 2
return: ok, bikes 3, free 1
return: ok, bikes 4, free 0
return: dock full
```

```cpp starter
// ===== Dock.h: the interface =====
class Dock {
public:
    Dock(int slots, int parked);
    bool take();
    bool give_back();
    int bikes();
    int free_slots();
private:
    int slot_count;
    int bike_count;
};

// ===== Dock.cpp: the implementation =====

Dock::Dock(int slots, int parked) : slot_count{slots}, bike_count{parked} { }

bool Dock::take() {
    if (bike_count == 0) {
        return false;
    }
    --bike_count;
    return true;
}

bool Dock::give_back() {
    // TODO: refuse a full dock; otherwise add one bike.
    return false;
}

int Dock::bikes() {
    return bike_count;
}

int Dock::free_slots() {
    return slot_count - bike_count;
}

// ===== user.cpp: uses a Dock =====

#include <iostream>

void show(Dock& d) {
    std::cout << "bikes " << d.bikes() << ", free " << d.free_slots() << '\n';
}

int main() {
    Dock dock {4, 2};
    for (int i = 0; i < 3; ++i) {
        if (dock.take()) {
            std::cout << "take: ok, ";
            show(dock);
        } else {
            std::cout << "take: none left\n";
        }
    }
    for (int i = 0; i < 5; ++i) {
        if (dock.give_back()) {
            std::cout << "return: ok, ";
            show(dock);
        } else {
            std::cout << "return: dock full\n";
        }
    }
}
```

```cpp solution
// ===== Dock.h: the interface =====
class Dock {
public:
    Dock(int slots, int parked);
    bool take();
    bool give_back();
    int bikes();
    int free_slots();
private:
    int slot_count;
    int bike_count;
};

// ===== Dock.cpp: the implementation =====

Dock::Dock(int slots, int parked) : slot_count{slots}, bike_count{parked} { }

bool Dock::take() {
    if (bike_count == 0) {
        return false;
    }
    --bike_count;
    return true;
}

bool Dock::give_back() {
    if (bike_count == slot_count) {
        return false;
    }
    ++bike_count;
    return true;
}

int Dock::bikes() {
    return bike_count;
}

int Dock::free_slots() {
    return slot_count - bike_count;
}

// ===== user.cpp: uses a Dock =====

#include <iostream>

void show(Dock& d) {
    std::cout << "bikes " << d.bikes() << ", free " << d.free_slots() << '\n';
}

int main() {
    Dock dock {4, 2};
    for (int i = 0; i < 3; ++i) {
        if (dock.take()) {
            std::cout << "take: ok, ";
            show(dock);
        } else {
            std::cout << "take: none left\n";
        }
    }
    for (int i = 0; i < 5; ++i) {
        if (dock.give_back()) {
            std::cout << "return: ok, ";
            show(dock);
        } else {
            std::cout << "return: dock full\n";
        }
    }
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
