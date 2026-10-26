---
id: 25
title: Class interfaces and constructors
concept: class, public, private, interface, representation, member functions, constructors, member initializer list
minutes: 12
source: A Tour of C++
source_pages: 17-18
---
# Class interfaces and constructors

A fare card's balance should change only through operations its author provides. A **class** bundles data with those operations and can hide the data from other code.

`public:` introduces the **interface**, the members outside code may use. `private:` introduces hidden members, the **representation**. Those members plus the function bodies form the **implementation**.

The exercise's `balance()` is a **member function**: call it on an object with `card.balance()`. Inside its body, `cents` means this particular card's cents. Another card has its own balance.

## Start the object correctly

A **constructor** runs automatically whenever an object is created. It has the class's name and no return type:

```cpp
Fare_card(int amount) : cents{amount}, ride_count{0} { }
```

The part after `:` is a **member initializer list**. It gives members their first values before the body runs. List members in their declaration order; that is always the order they initialize. The body is empty because initialization already did the work.

`Fare_card card {1000};` chooses this constructor. `Fare_card card;` cannot: this class requires an amount. Initializing a string in the list also avoids making it empty first and assigning later; a const member can only be initialized.

> ⚠️ A number member omitted from both the initializer list and a default member initializer can start uninitialized. Give every member an initial value.

## Struct or class?

Struct members are public by default; class members are private by default. Both can have constructors and functions. Use a struct for a freely editable record, and a class when its operations should protect rules. Forget `public:` in a class and even its constructor is inaccessible.

The `const` after `balance()` promises that reading the balance does not change the card. It allows calls through a const reference; the concrete-type lessons examine that promise more closely.

## Exercise: Initialize a card

Write just the constructor: initialize `cents` from `amount` and `ride_count` to zero. The read-only functions and caller are supplied. This starter intentionally needs the missing constructor before it compiles.

```expected
balance: 1000
rides: 0
```

```cpp starter
#include <iostream>
class Fare_card {
public:
    // TODO: Fare_card(int amount), initializing both members.
    int balance() const { return cents; }
    int rides() const { return ride_count; }
private:
    int cents;
    int ride_count;
};
int main() {
    Fare_card card {1000};
    std::cout << "balance: " << card.balance() << "\nrides: " << card.rides() << '\n';
}
```

```cpp solution
#include <iostream>
class Fare_card {
public:
    Fare_card(int amount) : cents{amount}, ride_count{0} { }
    int balance() const { return cents; }
    int rides() const { return ride_count; }
private:
    int cents;
    int ride_count;
};
int main() {
    Fare_card card {1000};
    std::cout << "balance: " << card.balance() << "\nrides: " << card.rides() << '\n';
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
