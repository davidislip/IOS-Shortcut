---
id: 45
title: Compose arithmetic operators
concept: non-member operators, operator+, equality, synthesized inequality, unary operators, conversions, std::complex
minutes: 12
source: A Tour of C++
source_pages: 32-36
---
# Compose arithmetic operators

Compound addition changes an existing Money. Ordinary addition should produce a new value and leave its inputs alone. Build it from the operation you already wrote.

## Add by changing a copy

```cpp
Money operator+(Money a, Money b) { return a += b; }
```

This is an ordinary function outside the class: `a + b` calls `operator+(a, b)`. Its parameters are copies. Updating a therefore changes only the local copy, which becomes the returned sum.

As a non-member operation, both operands can use constructor conversions. For example, `50 + fare` can convert 50 to Money. If plus were only a member of Money, the integer on the left would not have that member function.

## Compare through the interface

An outside function cannot read private total, but can call cents(). Compare the two cent amounts to implement equality. Since C++20, defining equality also lets the compiler interpret inequality as its negation: `a != b` uses `!(a == b)`.

The book develops the same pattern for a complex number, a pair of doubles called its real and imaginary parts. Addition adds the corresponding parts. Its unary minus has one parameter and returns a value with both parts negated. Binary minus, multiplication and division can be built from their compound forms too.

For actual complex arithmetic, use `std::complex<double>` from `<complex>`. It supplies arithmetic, real() and imag(), and stream printing. The teaching class explains its design.

> ⚠️ Overload only existing C++ operators, preserving their number of operands and normal meaning. At least one operand must have a class or enumeration type; you cannot redefine addition of two ints.

## Exercise: Complete addition

The constructors, const reader, += and equality are supplied. Write only the non-member `Money operator+(Money a, Money b)`, using += on its local copy. The starter needs this missing definition before it compiles. The supplied program checks addition, conversion, zero initialization and equality together; only addition needs your edit.

```expected
fare: $3.25
two fares: $6.50
top-up: $20.50
nothing: $0.00
two fares are 650 cents: yes
fare and two fares differ: yes
```

```cpp starter
#include <iostream>
#include <string>

class Money {
public:
    Money() : total{0} { }
    Money(int dollars, int cents) : total{dollars * 100 + cents} { }
    Money(int cents) : total{cents} { }

    int cents() const { return total; }

    Money& operator+=(Money m) {
        total += m.total;
        return *this;
    }

private:
    int total;
};

// TODO: define Money operator+(Money a, Money b) using +=.   // a is a copy

bool operator==(Money a, Money b) { return a.cents() == b.cents(); }

void print(const std::string& label, const Money& m) {
    int c {m.cents()};
    std::cout << label << ": $" << c / 100 << '.';
    if (c % 100 < 10) {
        std::cout << '0';
    }
    std::cout << c % 100 << '\n';
}

int main() {
    const Money fare {3, 25};
    Money two_fares {fare + fare};
    Money top_up {20, 0};
    top_up += 50;
    print("fare", fare);
    print("two fares", two_fares);
    print("top-up", top_up);
    print("nothing", Money{});
    if (two_fares == 650) {
        std::cout << "two fares are 650 cents: yes\n";
    }
    if (fare != two_fares) {
        std::cout << "fare and two fares differ: yes\n";
    }

}
```

```cpp solution
#include <iostream>
#include <string>

class Money {
public:
    Money() : total{0} { }
    Money(int dollars, int cents) : total{dollars * 100 + cents} { }
    Money(int cents) : total{cents} { }

    int cents() const { return total; }

    Money& operator+=(Money m) {
        total += m.total;
        return *this;
    }

private:
    int total;
};

Money operator+(Money a, Money b) { return a += b; }

bool operator==(Money a, Money b) { return a.cents() == b.cents(); }

void print(const std::string& label, const Money& m) {
    int c {m.cents()};
    std::cout << label << ": $" << c / 100 << '.';
    if (c % 100 < 10) {
        std::cout << '0';
    }
    std::cout << c % 100 << '\n';
}

int main() {
    const Money fare {3, 25};
    Money two_fares {fare + fare};
    Money top_up {20, 0};
    top_up += 50;
    print("fare", fare);
    print("two fares", two_fares);
    print("top-up", top_up);
    print("nothing", Money{});
    if (two_fares == 650) {
        std::cout << "two fares are 650 cents: yes\n";
    }
    if (fare != two_fares) {
        std::cout << "fare and two fares differ: yes\n";
    }

}
```

**Stop here:** when Check passes, this ride's lesson is complete.
