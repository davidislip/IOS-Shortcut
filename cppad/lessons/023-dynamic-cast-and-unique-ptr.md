---
id: 57
title: Keep owned vehicles in a depot
concept: vectors of unique_ptr, ownership transfer, get(), borrowed pointers
minutes: 12
source: A Tour of C++
source_pages: 46-48
---
# Keep owned vehicles in a depot

A vector can own many different kinds of vehicle by storing `std::unique_ptr<Vehicle>`. Each element owns one complete object, while the vector only needs a single element type.

`depot.push_back(make_vehicle(kind, n));` transfers the factory's temporary owner into the vector. When the vector is destroyed, each unique_ptr deletes its vehicle. There is no manual delete loop, and an early return still cleans up.

A vector of plain pointers does not do that: destroying those pointers does not destroy the objects they point at. Ownership belongs in the element type when the collection owns its objects.

## Borrow without taking ownership

Use `for (const auto& v : depot)` to examine the owners. `const auto&` refers to each existing unique_ptr; `auto v` would attempt a forbidden copy.

To use `dynamic_cast`, call `v.get()`. It returns a plain pointer to the owned object without giving up ownership. Thus `dynamic_cast<Train*>(v.get())` checks for a Train while the unique_ptr continues managing its lifetime.

> ⚠️ A pointer obtained from `get()` is borrowed. Never delete it, and do not keep using it after the owner releases or destroys the object.

The same pattern works inside a class. A Smiley can own its eyes with `std::vector<std::unique_ptr<Shape>>` and its mouth with `std::unique_ptr<Shape>`. Its members then handle cleanup, so the hand-written destructor disappears.

Do not depend on the order in which vector elements are destroyed; the standard does not specify it. Our output describes the vehicles while they are alive and does not trace their cleanup order.

## Exercise: Accept or reject a vehicle

The factory, listing and Train check are complete. Finish only the reading-loop body:

1. Push the factory's returned owner directly into `depot`.
2. If `!depot.back()`, print `unknown vehicle: <kind>` and a newline, then call `depot.pop_back()`.

`back()` accesses the last element; `pop_back()` removes it. Removing an empty result prevents a later null dereference in the listing loop. **Check** supplies complete kind-number pairs; on **Run**, enter the sample and finish with **EOF**.

```stdin
bus 40 train 6 ferry 1 train 4
```

```expected
unknown vehicle: ferry
bus: 40 seats
train: 6 cars, 300 seats
train: 4 cars, 200 seats
total seats: 540
longest train: 6 cars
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

// A new vehicle of that kind, or nullptr if the depot doesn't know the kind.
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
    std::vector<std::unique_ptr<Vehicle>> depot;
    for (std::string kind; std::cin >> kind;) {
        int n {0};
        std::cin >> n;
        // TODO: push the factory result, then report and remove an empty result.
    }

    int total {0};
    for (const auto& v : depot) {
        v->describe();
        total += v->seats();
    }
    std::cout << "total seats: " << total << '\n';

    int longest {0};
    for (const auto& v : depot) {
        if (Train* t = dynamic_cast<Train*>(v.get())) {
            if (t->cars() > longest) {
                longest = t->cars();
            }
        }
    }
    std::cout << "longest train: " << longest << " cars\n";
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

// A new vehicle of that kind, or nullptr if the depot doesn't know the kind.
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
    std::vector<std::unique_ptr<Vehicle>> depot;
    for (std::string kind; std::cin >> kind;) {
        int n {0};
        std::cin >> n;
        depot.push_back(make_vehicle(kind, n));
        if (!depot.back()) {
            std::cout << "unknown vehicle: " << kind << '\n';
            depot.pop_back();
        }
    }

    int total {0};
    for (const auto& v : depot) {
        v->describe();
        total += v->seats();
    }
    std::cout << "total seats: " << total << '\n';

    int longest {0};
    for (const auto& v : depot) {
        if (Train* t = dynamic_cast<Train*>(v.get())) {
            if (t->cars() > longest) {
                longest = t->cars();
            }
        }
    }
    std::cout << "longest train: " << longest << " cars\n";
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
