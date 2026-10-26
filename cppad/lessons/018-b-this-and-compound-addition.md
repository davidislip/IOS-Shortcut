---
id: 44
title: Changing a value with operator+=
concept: this, *this, operator+=, member access across objects, converting constructor, temporary
minutes: 12
source: A Tour of C++
source_pages: 32-36
---
# Changing a value with operator+=

Money can be read through a const member. Now give it an operation that changes its amount: compound addition, `+=`.

## The object before the operator

For a member operator, `balance += top_up` means `balance.operator+=(top_up)`. The balance is the object receiving the call, and top_up supplies the parameter.

Inside a member function, **`this`** is a pointer to the receiving object. Here it points to balance. Plain total means `this->total`; **`*this`** is the balance object itself.

The operation should return that updated object by reference:

```cpp
Money& operator+=(Money m) {
    total += m.total;
    return *this;
}
```

The return lets the expression be used wherever the updated value is wanted, following built-in +=. The parameter is passed by value: updating this object's total does not change the caller's top_up.

Private members are private to a class, not to one instance. A Money member function may therefore read m.total even though m is another Money. Code outside the class must use cents() instead.

## A constructor can convert

The one-argument `Money(int)` also allows an integer to become Money automatically. Thus `balance += 50` can supply a temporary Money containing 50 cents. A **temporary** is an unnamed object created for an expression and normally destroyed at the end of the statement.

These conversions are useful for number-like types. A later lesson uses explicit constructors to prevent them when they would be surprising.

> ⚠️ This operator changes the receiving object, so do not mark it const. A const Money must reject +=. Returning a reference to a local copy would also be wrong; return *this, whose lifetime belongs to the caller.

## Exercise: Add to this balance

Complete only operator+=: add m.total to this object's total and return *this. The return is supplied, but the update is missing. Two additions must leave top_up unchanged and balance at 1375 cents.

```expected
balance: 1375 cents
top-up: 325 cents
```

```cpp starter
#include <iostream>
class Money {
public:
    Money(int cents) : total{cents} { }
    int cents() const { return total; }
    Money& operator+=(Money m) {
        // TODO: add m.total to this object's total.
        return *this;
    }
private:
    int total;
};
int main() {
    Money balance {1000};
    Money top_up {325};
    balance += top_up;
    balance += 50;
    std::cout << "balance: " << balance.cents() << " cents\n";
    std::cout << "top-up: " << top_up.cents() << " cents\n";
}
```

```cpp solution
#include <iostream>
class Money {
public:
    Money(int cents) : total{cents} { }
    int cents() const { return total; }
    Money& operator+=(Money m) {
        total += m.total;
        return *this;
    }
private:
    int total;
};
int main() {
    Money balance {1000};
    Money top_up {325};
    balance += top_up;
    balance += 50;
    std::cout << "balance: " << balance.cents() << " cents\n";
    std::cout << "top-up: " << top_up.cents() << " cents\n";
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
