---
id: 51
title: Implement an abstract interface
concept: abstract types, pure virtual functions, inheritance, derived classes, override
minutes: 12
source: A Tour of C++
source_pages: 39-42
---
# Implement an abstract interface

A fare rule tells callers what a ride costs. Adult, senior and flat fares may calculate it differently. An **interface** gives callers the operation they can request without requiring them to know its implementation.

`virtual int price(int zones) const = 0;` declares that operation. **virtual** means a derived class can provide the version that runs. **= 0** makes it *pure virtual*: the interface requires a version but supplies none here. A class with a pure virtual function is **abstract**; you cannot create a plain `Fare_rule` object.

`class Adult : public Fare_rule` says Adult is a kind of Fare_rule. Adult is the **derived class**, Fare_rule the **base class**, and the relationship is **inheritance**. Read `: public` as "is a kind of". Forgetting `public` in a class makes inheritance private, preventing outside code from using that relationship.

Adult supplies `price` with the same parameter and the same `const`. This is **overriding**. Write `override` after `const`: it asks the compiler to reject any spelling or signature mismatch. Leaving a required function unimplemented keeps Adult abstract too; the error appears when you try to create it.

The virtual destructor lets eventual cleanup through a base pointer reach the real object's destructor. `= default` asks for the compiler's ordinary destructor; no custom cleanup is needed here.

## Read through the interface

The starter binds an Adult to `const Fare_rule& rule`. Calling `rule.price(3)` still runs Adult's function. A reference refers to the whole existing object without copying it. A by-value Fare_rule parameter would need a plain Fare_rule object, which is impossible because the class is abstract.

An abstract type can hide all representation behind its interface. Code using only that interface need not know an Adult's size or how another rule stores data. Some code must still name a concrete class to create an object.

> ⚠️ Keep the trailing `const`. Omitting it declares a different function and `override` reports the mismatch.

## Exercise: Supply the adult fare

Fill the existing override's return expression: one zone costs 325 cents, plus 50 for each zone after the first. The interface, reference and output are supplied.

```expected
325 425
```

```cpp starter
#include <iostream>
class Fare_rule {
public:
    virtual int price(int zones) const = 0;
    virtual ~Fare_rule() = default;
};
class Adult : public Fare_rule {
public:
    int price(int zones) const override { return 0 * zones; // TODO: adult fare
     }
};
int main() {
    Adult adult;
    const Fare_rule& rule{adult};
    std::cout << rule.price(1) << ' ' << rule.price(3) << '\n';
}
```

```cpp solution
#include <iostream>
class Fare_rule {
public:
    virtual int price(int zones) const = 0;
    virtual ~Fare_rule() = default;
};
class Adult : public Fare_rule {
public:
    int price(int zones) const override { return 325 + 50 * (zones - 1); }
};
int main() {
    Adult adult;
    const Fare_rule& rule{adult};
    std::cout << rule.price(1) << ' ' << rule.price(3) << '\n';
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
