---
id: 5
title: Function overloading
concept: function overloading, argument types, overload resolution, ambiguous calls
minutes: 10
source: A Tour of C++
source_pages: 3-5
---
# Function overloading

Sometimes the same job needs different code for different types. **Overloading** lets functions share a name when their parameter lists differ.

```cpp
#include <iostream>

void print(int n) {
    std::cout << "int: " << n << "\n";
}

void print(double d) {
    std::cout << "double: " << d << "\n";
}

int main() {
    print(501);
    print(3.75);
    print(2.0);
}
```

The output is `int: 501`, `double: 3.75`, then `double: 2`. Although 2.0 prints without a fraction, its type is still `double`. The argument's **type**, rather than its printed appearance, chooses the version.

Versions sharing a name should perform the same kind of job. Here both print a value. The library similarly provides several versions of mathematical functions such as `std::sqrt`.

## The compiler chooses the best match

An exact match wins over a conversion. If only `print(int)` existed, `print(2.5)` would convert 2.5 to 2. Supplying `print(double)` avoids that loss.

Changing only the return type does not create an overload:

```cpp
int half(int);
double half(int);   // error: only the return type differs
```

The compiler chooses from the arguments, so those declarations give it no way to choose.

If two versions fit equally well, the call is **ambiguous**:

```cpp
void show(int platform, double minutes);
void show(double minutes, int platform);

// show(1, 4);   // ambiguous: each version needs one conversion
```

`show(1, 4.0)` matches the first declaration exactly. This is the same issue as the book's `print(0,0)` example.

## Exercise: Platform announcements

The starter already has `announce(int)` and a trip calculation. Add only the `announce(double)` overload. It prints `Next train in <minutes> minutes`, ending with a newline.

```expected
Next train on platform 2
Next train in 2.5 minutes
4 stops take 6 minutes
```

```cpp starter
#include <iostream>

void announce(int platform) {
    std::cout << "Next train on platform " << platform << "\n";
}

// TODO: void announce(double minutes)

double trip_minutes(double stops);

int main() {
    announce(2);
    announce(2.5);
    std::cout << "4 stops take " << trip_minutes(4) << " minutes\n";
}

double trip_minutes(double stops) {
    return stops * 1.5;
}
```

Before you add the overload, the program builds with a conversion warning and announces platform 2 twice. Your new version makes the second call keep its fractional minutes.

```cpp solution
#include <iostream>

void announce(int platform) {
    std::cout << "Next train on platform " << platform << "\n";
}

void announce(double minutes) {
    std::cout << "Next train in " << minutes << " minutes\n";
}

double trip_minutes(double stops);   // declared here, defined below main

int main() {
    announce(2);     // 2 is an int: calls announce(int)
    announce(2.5);   // 2.5 is a double: calls announce(double)
    std::cout << "4 stops take " << trip_minutes(4) << " minutes\n";   // 4 becomes 4.0
}

double trip_minutes(double stops) {
    return stops * 1.5;
}
```
