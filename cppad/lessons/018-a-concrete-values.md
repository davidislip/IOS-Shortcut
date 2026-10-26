---
id: 43
title: Concrete values and const members
concept: concrete types, representation, default constructor, constructor overloads, const member functions, inline
minutes: 12
source: A Tour of C++
source_pages: 32-36
---
# Concrete values and const members

A **concrete type** is a class you can use much like a built-in value: create it locally, copy it, put it in another object, and pass it to functions. Money can hold whole cents and behave like a small number with its own meaning.

The compiler sees the representation in the class definition, including private data, so it knows the object's size and can store it directly. Private restricts access; it does not hide the layout from compiled code. Changing that layout requires recompiling users of the class.

A fixed-size object can also be a handle to storage elsewhere, as std::vector is. Its own representation still determines how much room the object needs.

## Choose a constructor by its arguments

Money has three constructor **overloads**: different parameter lists sharing a name. Two integers mean dollars and cents; one means total cents; none means zero.

`Money()` is a **default constructor**, called by `Money nothing;` or `Money{}`. Because we wrote it to initialize total to zero, neither spelling leaves garbage. If a class declares other constructors but no usable default constructor, creating it without arguments fails.

## A promise made by a reader

`int cents() const` has const after the parameter list. A **const member function** promises not to change this object. That permits calls on const objects and through const references, such as show's parameter.

Without the final const, the compiler rejects `amount.cents()`: it cannot let a potentially changing function operate on a const Money. Read functions should normally be const; operations that change the value should not.

Functions defined inside the class are **inline**. This permits matching definitions in multiple files including a header. It does not force call replacement for speed: the optimizer independently decides whether to insert a small function's instructions at a call site.

> ⚠️ Const belongs after the parameter list to describe the object. Writing a const return type does not make a member function callable on a const object.

## Exercise: Make the reader const

Add const to the cents member function. Everything else is supplied. The starter's compile error identifies the call through a const reference; this one declaration change fixes it.

```expected
325 cents
0 cents
50 cents
```

```cpp starter
#include <iostream>
class Money {
public:
    Money() : total{0} { }
    Money(int dollars, int cents) : total{dollars * 100 + cents} { }
    Money(int cents) : total{cents} { }
    int cents() { return total; } // TODO: promise not to change this object.
private:
    int total;
};
void show(const Money& amount) {
    std::cout << amount.cents() << " cents\n";
}
int main() {
    const Money fare {3, 25};
    Money nothing;
    show(fare);
    show(nothing);
    show(Money{50});
}
```

```cpp solution
#include <iostream>
class Money {
public:
    Money() : total{0} { }
    Money(int dollars, int cents) : total{dollars * 100 + cents} { }
    Money(int cents) : total{cents} { }
    int cents() const { return total; }
private:
    int total;
};
void show(const Money& amount) {
    std::cout << amount.cents() << " cents\n";
}
int main() {
    const Money fare {3, 25};
    Money nothing;
    show(fare);
    show(nothing);
    show(Money{50});
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
