---
id: 52
title: Use one interface for many types
concept: polymorphism, base references, virtual dispatch, virtual function tables
minutes: 12
source: A Tour of C++
source_pages: 39-42
---
# Use one interface for many types

An Adult, Senior and Flat fare share an interface, but calculate prices differently. A function can accept `const Fare_rule&` and use all three without asking which concrete class it received.

This is **polymorphism**: one interface, multiple forms. In C++, any class with a virtual function is called polymorphic. Our `print_table` calls `name()` and `price()` on its reference; the object's actual class chooses which functions run.

The book demonstrates the same idea with containers. A vector can store elements in one array, while a list stores them in separate linked pieces. Both can supply `size()` and element access, though their speed may differ. Interface users need not know either representation.

## Choosing a function at run time

The usual implementation uses a **virtual function table**, often shortened to **vtbl**. Each concrete class has a table of its virtual functions, and each object has a hidden pointer identifying the appropriate table. A virtual call follows that pointer to find its function while the program runs.

The table is shared by objects of the same class; it is not copied into every object. This typically costs one pointer per object plus shared tables. Exact sizes and call costs depend on the implementation. Ordinary nonvirtual member functions do not add storage to each object.

This separation also helps larger builds. If `print_table` is compiled using only a header containing the interface, adding another fare implementation does not require rewriting that function. The new concrete implementation still needs compiling and linking into the program.

> ⚠️ Keep interface parameters as references or pointers. A pointer or reference can refer to differently sized derived objects; a collection of base objects cannot store those complete objects by value.

## Exercise: Print any fare rule

The three classes are complete. Senior delegates its calculation to `Adult{}.price(zones)`, then halves it with integer division; Flat returns its stored cents regardless of zones.

Finish only `print_table`: print `r.name()` and a colon, then a space and `r.price(zones)` for zones 1 through 3, then a newline. Do not inspect which rule `r` refers to. The same function must produce all three lines.

```expected
Adult: 325 375 425
Senior: 162 187 212
Flat: 300 300 300
```

```cpp starter
#include <iostream>
#include <string>

class Fare_rule {
public:
    virtual int price(int zones) const = 0;
    virtual std::string name() const = 0;
    virtual ~Fare_rule() {}
};

class Adult : public Fare_rule {
public:
    int price(int zones) const override { return 325 + 50 * (zones - 1); }
    std::string name() const override { return "Adult"; }
};

class Senior : public Fare_rule {
public:
    int price(int zones) const override { return Adult{}.price(zones) / 2; }
    std::string name() const override { return "Senior"; }
};

class Flat : public Fare_rule {
public:
    Flat(int fare) : cents{fare} { }
    int price(int) const override { return cents; }
    std::string name() const override { return "Flat"; }
private:
    int cents;
};

void print_table(const Fare_rule& r) {
    (void)r; // TODO: name, colon, three prices, newline
}

int main() {
    Adult adult;
    Senior senior;
    Flat flat {300};
    print_table(adult);
    print_table(senior);
    print_table(flat);

}
```

```cpp solution
#include <iostream>
#include <string>

class Fare_rule {
public:
    virtual int price(int zones) const = 0;
    virtual std::string name() const = 0;
    virtual ~Fare_rule() {}
};

class Adult : public Fare_rule {
public:
    int price(int zones) const override { return 325 + 50 * (zones - 1); }
    std::string name() const override { return "Adult"; }
};

class Senior : public Fare_rule {
public:
    int price(int zones) const override { return Adult{}.price(zones) / 2; }
    std::string name() const override { return "Senior"; }
};

class Flat : public Fare_rule {
public:
    Flat(int fare) : cents{fare} { }
    int price(int) const override { return cents; }
    std::string name() const override { return "Flat"; }
private:
    int cents;
};

void print_table(const Fare_rule& r) {
    std::cout << r.name() << ':';
    for (int zones = 1; zones <= 3; ++zones) {
        std::cout << ' ' << r.price(zones);
    }
    std::cout << '\n';
}

int main() {
    Adult adult;
    Senior senior;
    Flat flat {300};
    print_table(adult);
    print_table(senior);
    print_table(flat);

}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
