---
id: 39
title: Returning an error with a reason
concept: std::expected, std::unexpected, value branch, error branch, value_or
minutes: 12
source: A Tour of C++
source_pages: 29-30
---
# Returning an error with a reason

Optional can say that no answer exists, but cannot say why. A payment machine needs to distinguish too little money from an amount it cannot accept.

**`std::expected<T, E>`**, from `<expected>` in C++23, holds either a value of type T or an error of type E. For change in cents and an explanation, write `std::expected<int, std::string>`.

## Return a value or an error

Return an ordinary value on success. Wrap an error in **`std::unexpected{...}`**:

```cpp
if (paid < price) {
    return std::unexpected{"not enough money"};
}
return paid - price;
```

The wrapper distinguishes failure from a successful value, even when T and E are the same type. The error could also be an enum or a record with details; string is convenient for this small exercise.

The detector reports a reason; the caller decides how to respond. Unlike exceptions, each caller handles or forwards the returned result explicitly.

## Read the active side

`if (change)` means it contains a value. In that branch, `*change` reads it. In the else branch, `change.error()` reads the reason. A successful zero is still success: the test checks which side is active.

For an object value, `result->member` reaches its member after a successful check. `value_or(default)` supplies a fallback, as for optional. Calling `value()` on an error would throw and therefore abort in this app.

> ⚠️ Reading the wrong side is undefined behaviour: do not use star on an error or error() on a value. Keep each access in its corresponding branch.

## Exercise: Explain refused payments

Complete only `change_due`. Refuse paid amounts below the price with `not enough money`, then amounts above 2000 with `this machine takes at most $20`. Otherwise return paid minus price. The supplied caller prints either side of the result.

```expected
change: 175 cents
error: not enough money
error: this machine takes at most $20
```

```cpp starter
#include <expected>
#include <iostream>
#include <string>
std::expected<int, std::string> change_due(int price, int paid) {
    // TODO: reject the two invalid payment cases, then return change.
    return 0;
}
void pay(int price, int paid) {
    auto change = change_due(price, paid);
    if (change) {
        std::cout << "change: " << *change << " cents\n";
    } else {
        std::cout << "error: " << change.error() << '\n';
    }
}
int main() {
    pay(325, 500);
    pay(325, 200);
    pay(325, 5000);
}
```

```cpp solution
#include <expected>
#include <iostream>
#include <string>
std::expected<int, std::string> change_due(int price, int paid) {
    if (paid < price) {
        return std::unexpected{"not enough money"};
    }
    if (paid > 2000) {
        return std::unexpected{"this machine takes at most $20"};
    }
    return paid - price;
}
void pay(int price, int paid) {
    auto change = change_due(price, paid);
    if (change) {
        std::cout << "change: " << *change << " cents\n";
    } else {
        std::cout << "error: " << change.error() << '\n';
    }
}
int main() {
    pay(325, 500);
    pay(325, 200);
    pay(325, 5000);
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
