---
id: 56
title: Return an owned object
concept: factories, ownership, unique_ptr, make_unique, smart pointers
minutes: 12
source: A Tour of C++
source_pages: 46-48
---
# Return an owned object

A program may learn only while running whether it needs a Bus or a Train. A **factory function** chooses a concrete class, constructs the object, and returns it behind a common interface.

A factory returning `Vehicle*` leaves a question unanswered: who deletes that object? The **owner** is the object or code responsible for releasing it. A plain pointer does not say whether it owns anything.

**std::unique_ptr<Vehicle>**, from `<memory>`, answers that question. It is an RAII handle owning one object on the free store. When the unique_ptr dies, it deletes the object. Vehicle's virtual destructor ensures that a Bus or Train is destroyed correctly.

## Make the object and its owner together

`std::make_unique<Bus>(40)` constructs a Bus with 40 seats and returns its unique_ptr. The result can become a `std::unique_ptr<Vehicle>`, just as a Bus pointer can become a Vehicle pointer. Write `make_unique` rather than a separate naked `new`.

The constructor arguments go in parentheses because this is a function call. They do not receive brace initialization's narrowing check: passing 40.9 to an integer constructor may truncate it. Use arguments of the intended types.

You use an owning pointer much like an ordinary pointer: `p->describe()` calls a member, and `*p` refers to the object. A unique_ptr can also hold `nullptr`, meaning it owns nothing. `if (p)` tests whether an object exists.

> ⚠️ Check an empty result before using `->`. Also, do not delete an object a unique_ptr owns; that would leave its owner trying to delete it again later.

"Unique" means exactly one owner, so unique_ptr cannot be copied. It can transfer ownership by moving; that comes in a later ride. A factory's returned temporary can already be transferred into its destination automatically.

For shared ownership the library also offers `std::shared_ptr`. Start with one owner where possible: it makes the lifetime clear.

## Exercise: Build the factory

Fill only `make_vehicle`: return `std::make_unique<Bus>(n)` for `"bus"`, the corresponding Train for `"train"`, and `nullptr` otherwise. The caller checks each result and cleanup is automatic.

```expected
bus: 40 seats
train: 6 cars, 300 seats
unknown vehicle
```

```cpp starter
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Vehicle {
public:
    virtual void describe() const = 0;
    virtual int seats() const = 0;
    virtual ~Vehicle() {}
};

class Bus : public Vehicle {
public:
    Bus(int n) : seat_count{n} { }
    void describe() const override { std::cout << "bus: " << seat_count << " seats\n"; }
    int seats() const override { return seat_count; }
private:
    int seat_count;
};

constexpr int seats_per_car {50};

class Train : public Vehicle {
public:
    Train(int n) : car_count{n} { }
    void describe() const override {
        std::cout << "train: " << car_count << " cars, " << seats() << " seats\n";
    }
    int seats() const override { return car_count * seats_per_car; }
    int cars() const { return car_count; }
private:
    int car_count;
};

std::unique_ptr<Vehicle> make_vehicle(const std::string& kind, int n) {
    (void)kind;
    (void)n;
    // TODO: return the matching owned vehicle, or nullptr.
    return nullptr;
}

int main() {
    auto bus = make_vehicle("bus", 40);
    auto train = make_vehicle("train", 6);
    auto unknown = make_vehicle("ferry", 1);
    if (bus) { bus->describe(); }
    if (train) { train->describe(); }
    if (!unknown) { std::cout << "unknown vehicle\n"; }
}
```

```cpp solution
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Vehicle {
public:
    virtual void describe() const = 0;
    virtual int seats() const = 0;
    virtual ~Vehicle() {}
};

class Bus : public Vehicle {
public:
    Bus(int n) : seat_count{n} { }
    void describe() const override { std::cout << "bus: " << seat_count << " seats\n"; }
    int seats() const override { return seat_count; }
private:
    int seat_count;
};

constexpr int seats_per_car {50};

class Train : public Vehicle {
public:
    Train(int n) : car_count{n} { }
    void describe() const override {
        std::cout << "train: " << car_count << " cars, " << seats() << " seats\n";
    }
    int seats() const override { return car_count * seats_per_car; }
    int cars() const { return car_count; }
private:
    int car_count;
};

std::unique_ptr<Vehicle> make_vehicle(const std::string& kind, int n) {
    if (kind == "bus") {
        return std::make_unique<Bus>(n);
    }
    if (kind == "train") {
        return std::make_unique<Train>(n);
    }
    return nullptr;
}

int main() {
    auto bus = make_vehicle("bus", 40);
    auto train = make_vehicle("train", 6);
    auto unknown = make_vehicle("ferry", 1);
    if (bus) { bus->describe(); }
    if (train) { train->describe(); }
    if (!unknown) { std::cout << "unknown vehicle\n"; }
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
