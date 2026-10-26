---
id: 31
title: Definitions outside a class
concept: modularity, declaration, definition, interface, implementation, Class::member
minutes: 12
source: A Tour of C++
source_pages: 23-26
---
# Definitions outside a class

The public part of a class tells callers what they can do. Its function bodies explain how it works. You can separate those two views without changing how callers use an object.

## Declare first, define later

```cpp
class Turnstile {
public:
    void pass();
    int count();
private:
    int passes {0};
};

void Turnstile::pass() { ++passes; }
int Turnstile::count() { return passes; }
```

`void pass();` is a **declaration**: it states the function's name, parameters and return type. The later **definition** adds its body.

`Turnstile::pass` identifies the member belonging to Turnstile. Inside that body, private members are accessible just as if the body were inside the class. Callers still write `t.pass()`.

The definition must match a declaration exactly. Adding a parameter to the definition alone does not add a new member; the compiler reports that it matches no declaration.

## A constructor has the same arrangement

```cpp
Dock::Dock(int slots, int parked)
    : slot_count{slots}, bike_count{parked} { }
```

There is still no return type. The first Dock selects the class; the second names its constructor. The initializer list follows the parameter list as before.

This is a first step toward **modularity**: parts that can be understood and changed separately. The interface can remain short while the implementation grows. The next ride puts those parts into the conceptual files used by larger programs.

> ⚠️ Leaving off `Dock::` defines an unrelated ordinary function. It cannot access Dock's private members, and calls to the declared member will still have no definition to link to.

## Exercise: Count empty slots

The class declaration, constructor and bikes function are supplied. Define only `int Dock::free_slots()` below the other definitions, returning slots minus bikes. The starter intentionally has a linker error until this declared function has a body.

```expected
bikes 2, free 2
```

```cpp starter
#include <iostream>
class Dock {
public:
    Dock(int slots, int parked);
    int bikes();
    int free_slots();
private:
    int slot_count;
    int bike_count;
};
Dock::Dock(int slots, int parked) : slot_count{slots}, bike_count{parked} { }
int Dock::bikes() { return bike_count; }
// TODO: define int Dock::free_slots() here.
int main() {
    Dock d {4, 2};
    std::cout << "bikes " << d.bikes() << ", free " << d.free_slots() << '\n';
}
```

```cpp solution
#include <iostream>
class Dock {
public:
    Dock(int slots, int parked);
    int bikes();
    int free_slots();
private:
    int slot_count;
    int bike_count;
};
Dock::Dock(int slots, int parked) : slot_count{slots}, bike_count{parked} { }
int Dock::bikes() { return bike_count; }
int Dock::free_slots() { return slot_count - bike_count; }
int main() {
    Dock d {4, 2};
    std::cout << "bikes " << d.bikes() << ", free " << d.free_slots() << '\n';
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
