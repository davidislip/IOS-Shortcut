---
id: 55
title: Ask which derived type you have
concept: dynamic_cast, polymorphic types, nullptr, declarations in conditions
minutes: 12
source: A Tour of C++
source_pages: 46-48
---
# Ask which derived type you have

Vehicle's interface describes every vehicle and counts its seats. Only Train has `cars()`. A bus has no cars, so adding that operation to Vehicle would make little sense.

Suppose a Vehicle pointer comes back from general-purpose code and we need the train-specific operation. **dynamic_cast** checks the object's actual type while the program runs:

`Train* t = dynamic_cast<Train*>(v);`

If `v` points to a Train or a class derived from Train, the result points to that object as a Train. Otherwise it is `nullptr`. No object is copied or created.

The source class must be **polymorphic**, meaning it has at least one virtual function. Vehicle qualifies. A type with no virtual functions cannot support this checked downward conversion.

## Keep the successful result close

`if (Train* t = dynamic_cast<Train*>(v))` declares `t` in the condition. The `if` tests that pointer: null is false, non-null is true. The variable exists in the `if` and its `else`, then goes out of scope. Calling `t->cars()` inside the true branch is safe because the type check succeeded.

> ⚠️ `static_cast<Train*>(v)` does not perform this check. When `v` actually points to a Bus, using that result as a Train is undefined behavior.

You may see `dynamic_cast<Train&>(*v)` in the book. References cannot be null, so a failed reference cast throws `std::bad_cast` in ordinary C++. With exceptions disabled here, that failure aborts the program. Use the pointer form when failure is a normal possibility.

Prefer a virtual operation when every derived class has a sensible version of the behavior. Repeated type-checking branches make every new class require more changes. A cast is useful for an operation that really belongs only to one branch of the hierarchy.

## Exercise: Find the train

The objects are local variables; the vector merely points at them and owns nothing. Complete the cast in the `if` condition so it recognizes the Train. Keep the null check and both output branches. Never delete these pointers: their objects already have local lifetimes.

```expected
not a train
6 cars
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

int main() {
    Bus bus{40};
    Train train{6};
    std::vector<Vehicle*> vehicles{&bus, &train};
    for (Vehicle* v : vehicles) {
        if (Train* t = nullptr) { // TODO: initialize t with a checked cast of v
            std::cout << t->cars() << " cars\n";
        } else {
            std::cout << "not a train\n";
        }
    }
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

int main() {
    Bus bus{40};
    Train train{6};
    std::vector<Vehicle*> vehicles{&bus, &train};
    for (Vehicle* v : vehicles) {
        if (Train* t = dynamic_cast<Train*>(v)) {
            std::cout << t->cars() << " cars\n";
        } else {
            std::cout << "not a train\n";
        }
    }
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
