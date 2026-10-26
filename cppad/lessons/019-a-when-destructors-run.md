---
id: 46
title: When destructors run
concept: destructors, scope, early return, reverse destruction order
minutes: 10
source: A Tour of C++
source_pages: 36-38
---
# When destructors run

A constructor runs when an object begins life. A **destructor** runs when its lifetime ends. Its name is the class name with a tilde: `~Light()`. It has no return type or parameters.

For a local variable, leaving its block runs its destructor automatically. That includes an early `return`. Locals in one scope are destroyed in reverse construction order: the last one created goes first. A later object may depend on an earlier one, so this order keeps the earlier object alive long enough.

The starter's `Light` prints at both ends of its lifetime. These messages are for learning; real destructors usually release something quietly. A destructor's body runs before its members are destroyed, so it can still read `name`.

An object made with `new` has a different lifetime: its destructor runs when the object is deleted, not when the pointer's scope ends. The next ride connects that fact to memory ownership.

> ⚠️ Normal returns run destructors. Aborting the program, for example after a failed assertion, does not. Exceptions also run local destructors while leaving scopes in ordinary C++, but this app disables exceptions.

If two lights are declared in the same block, such as hall followed by stairs, the stairs light goes off first at that block's end. An inner block can end sooner even when its object was created later. Follow the braces to find each lifetime.

## Exercise: Close the booth first

The booth currently stays alive until the end of `main`. Put just its declaration inside a new pair of braces so its destructor runs before `check_platform()`. Predict the output before running. The function's early return should still turn its platform light off.

This is a scope edit: leave the `Light` class and the function alone.

```expected
hall on
booth on
booth off
platform on
platform off
closing
hall off
```

```cpp starter
#include <iostream>
#include <string>
class Light {
public:
    Light(const std::string& n) : name{n} { std::cout << name << " on\n"; }
    ~Light() { std::cout << name << " off\n"; }
private:
    std::string name;
};
void check_platform() {
    Light platform{"platform"};
    return;
}
int main() {
    Light hall{"hall"};
    Light booth{"booth"}; // TODO: give the booth its own inner scope
    check_platform();
    std::cout << "closing\n";
}
```

```cpp solution
#include <iostream>
#include <string>
class Light {
public:
    Light(const std::string& n) : name{n} { std::cout << name << " on\n"; }
    ~Light() { std::cout << name << " off\n"; }
private:
    std::string name;
};
void check_platform() {
    Light platform{"platform"};
    return;
}
int main() {
    Light hall{"hall"};
    {
        Light booth{"booth"};
    }
    check_platform();
    std::cout << "closing\n";
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
