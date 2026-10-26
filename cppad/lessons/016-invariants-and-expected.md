---
id: 40
title: Validate before creating an object
concept: validated construction, factory function, constructor invariant, expected object, length_error, bad_alloc, rethrow
minutes: 12
source: A Tour of C++
source_pages: 29-30
---
# Validate before creating an object

A fare card must start with a nonnegative balance. If its amount comes from a rider, rejecting bad input should be an ordinary result, not a stopped program.

## Check first, construct second

A constructor has no return type, so it cannot return expected. A separate creation function can: `open_card` checks the amount and returns either a Fare_card or an error string. Such a creation function is often called a **factory function**.

`return Fare_card{amount};` constructs a valid card and puts it in the value side of the expected. `return std::unexpected{"negative amount"};` returns only an error; it never creates an invalid card.

The card's constructor also asserts its precondition. That catches a bug where the program bypasses input validation during testing. Input checks remain ordinary if statements so they still run when assertions are disabled.

## What the book does with exceptions

The book checks a Vector's requested size in its constructor. A negative size throws `std::length_error` before allocating storage; allocation failure may throw `std::bad_alloc`. A constructor that cannot establish its invariant must not produce a usable object.

A handler can report an exception and then **rethrow** it with bare `throw;`, allowing a caller to handle it further. Or it can stop via `std::terminate()` when recovery is impossible. These exception operations are reading material here: exceptions are disabled, so our executable example returns expected instead.

> ⚠️ Passing a negative integer to a vector's size constructor can convert it into a huge unsigned size. Validate the signed amount before allocation; do not depend on an allocation failure to validate input.

## Exercise: Open only valid cards

The Fare_card class, assertion and caller are supplied. Complete only `open_card`: below zero, return `negative amount`; above max_amount, return `over the $500 limit`; otherwise return a new Fare_card. Zero is valid.

The caller already checks the result before using `card->balance()` or `card.error()`. Check feeds these four amounts, covering success, both failures and the zero boundary.

```stdin
1000 -250 60000 0
```

```expected
card opened: 1000 cents
refused: negative amount
refused: over the $500 limit
card opened: 0 cents
```

```cpp starter
#include <cassert>
#include <expected>
#include <iostream>
#include <string>

class Fare_card {
public:
    Fare_card(int amount) : cents{amount}, ride_count{0} {
        assert(amount >= 0);
    }

    bool tap(int fare) {
        if (fare > cents) {
            return false;
        }
        cents -= fare;
        ++ride_count;
        return true;
    }

    int balance() { return cents; }
    int rides() { return ride_count; }

private:
    int cents;
    int ride_count;
};

constexpr int max_amount {50000};

std::expected<Fare_card, std::string> open_card(int amount) {
    // TODO: check both limits before returning a Fare_card.
    return std::unexpected{"not implemented"};
}

int main() {
    for (int i = 0; i < 4; ++i) {
        int amount {0};
        std::cin >> amount;
        auto card = open_card(amount);
        if (card) {
            std::cout << "card opened: " << card->balance() << " cents\n";
        } else {
            std::cout << "refused: " << card.error() << '\n';
        }
    }
}
```

```cpp solution
#include <cassert>
#include <expected>
#include <iostream>
#include <string>

class Fare_card {
public:
    Fare_card(int amount) : cents{amount}, ride_count{0} {
        assert(amount >= 0);
    }

    bool tap(int fare) {
        if (fare > cents) {
            return false;
        }
        cents -= fare;
        ++ride_count;
        return true;
    }

    int balance() { return cents; }
    int rides() { return ride_count; }

private:
    int cents;
    int ride_count;
};

constexpr int max_amount {50000};

std::expected<Fare_card, std::string> open_card(int amount) {
    if (amount < 0) {
        return std::unexpected{"negative amount"};
    }
    if (amount > max_amount) {
        return std::unexpected{"over the $500 limit"};
    }
    return Fare_card{amount};
}

int main() {
    for (int i = 0; i < 4; ++i) {
        int amount {0};
        std::cin >> amount;
        auto card = open_card(amount);
        if (card) {
            std::cout << "card opened: " << card->balance() << " cents\n";
        } else {
            std::cout << "refused: " << card.error() << '\n';
        }
    }
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
