---
id: 27
title: Protecting a class invariant
concept: class invariants, private data, member functions, bool failure results
minutes: 12
source: A Tour of C++
source_pages: 17-18
---
# Protecting a class invariant

A fare card starts with a balance, then pays for rides. Its rule is that the balance never becomes negative. A rule the object's data must keep is called a **class invariant**.

The constructor establishes the starting state. Each operation must preserve the rule. This version assumes a nonnegative starting amount and nonnegative fares; later lessons validate outside input.

## One way to change the balance

Because `cents` is private, outside code cannot write `card.cents = -500;`. It must call `tap`. That function can refuse a fare it cannot cover before changing anything.

The interface also hides how the card works: users need only `tap`, `balance` and `rides`. The implementation could later track more information without changing those callers.

`bool` is enough to report this operation's result: true means the payment succeeded; false means it was declined. There is no separate value to return.

> ⚠️ Check before changing either member. If payment fails, both the balance and ride count must remain unchanged. Spending the final cent is allowed: compare with `>`, not `>=`.

## Exercise: Pay for a ride

The constructor, read functions and output loop are supplied. Complete only `tap(int fare)`: refuse a fare greater than the balance; otherwise subtract it, increment the ride count, and return true.

The four attempts start with 1000 cents and each cost 325. The fourth attempt must leave the last 25 cents and ride count alone.

```expected
tap: ok, balance 675
tap: ok, balance 350
tap: ok, balance 25
tap: declined, balance 25
rides: 3
```

```cpp starter
#include <iostream>

class Fare_card {
public:
    Fare_card(int amount) : cents{amount}, ride_count{0} { }

    bool tap(int fare) {
        // TODO: refuse an unaffordable fare; otherwise pay and count it.
        return false;
    }

    int balance() { return cents; }
    int rides() { return ride_count; }

private:
    int cents;
    int ride_count;
};

int main() {
    Fare_card card {1000};
    for (int i = 0; i < 4; ++i) {
        if (card.tap(325)) {
            std::cout << "tap: ok, balance " << card.balance() << '\n';
        } else {
            std::cout << "tap: declined, balance " << card.balance() << '\n';
        }
    }
    std::cout << "rides: " << card.rides() << '\n';
}
```

```cpp solution
#include <iostream>

class Fare_card {
public:
    Fare_card(int amount) : cents{amount}, ride_count{0} { }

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

int main() {
    Fare_card card {1000};
    for (int i = 0; i < 4; ++i) {
        if (card.tap(325)) {
            std::cout << "tap: ok, balance " << card.balance() << '\n';
        } else {
            std::cout << "tap: declined, balance " << card.balance() << '\n';
        }
    }
    std::cout << "rides: " << card.rides() << '\n';
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
