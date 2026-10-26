---
id: 60
title: Choose copying or moving
concept: copy costs, lvalues, rvalues, rvalue references, std::move, copy elision
minutes: 12
source: A Tour of C++
source_pages: 50-52
---
# Choose copying or moving

A deep copy of 10,000 elements allocates another array and copies all 10,000 values. If the original is about to disappear, that work may be unnecessary: its array could be handed over instead. That transfer is a **move**.

A named object such as `original` is an **lvalue**: an expression identifying an existing object. A temporary result is an **rvalue**, which can bind to an **rvalue reference** written `T&&`. Here `&&` is part of a type, not the logical-and operator.

A copy constructor takes `const T&`; a move constructor takes `T&&`. A named object normally chooses copying because callers may still need its value. A temporary can choose moving because it is about to disappear.

## Give permission to transfer

`std::move(backup)`, from `<utility>`, makes the expression eligible for moving. It does not itself transfer any data: the chosen constructor or assignment operator performs the work. A named rvalue-reference parameter is still a named expression inside its function, so forwarding its resources onward may also need `std::move`.

If a type has no usable move operation, `std::move` can still select copying. Moving from a const object usually copies because a move normally changes its source.

A **moved-from** object remains valid, but its useful contents depend on its type. Standard containers generally promise a valid but unspecified state. Reassign them or destroy them; do not assume their old contents remain. A moved-from unique_ptr specifically becomes null.

## Returning safely

A function must not return a reference to its own local object: that local dies. Return an owning value instead. C++ can move a returned local, or skip the copy or move entirely through **copy elision**. For `return T{};` this direct construction is guaranteed; returning a named local permits an optimization instead.

> ⚠️ Write `return local;`, not `return std::move(local);`. The extra move can prevent elision. A plain return already permits moving when needed.

## Exercise: Hand over one named object

The tracer reports which constructor runs without owning any resources. Change only `handed_over`'s initializer to request a move from `backup`. The final call copies `original` into a by-value parameter, then moves that parameter out. Leave those lines as given.

```expected
copy
move
copy
move
```

```cpp starter
#include <iostream>
#include <utility>
struct Tracer {
    Tracer() = default;
    Tracer(const Tracer&) { std::cout << "copy\n"; }
    Tracer(Tracer&&) noexcept { std::cout << "move\n"; }
};
Tracer pass(Tracer t) { return t; }
int main() {
    Tracer original;
    Tracer backup{original};
    Tracer handed_over{backup}; // TODO: request a move
    Tracer returned{pass(original)};
}
```

```cpp solution
#include <iostream>
#include <utility>
struct Tracer {
    Tracer() = default;
    Tracer(const Tracer&) { std::cout << "copy\n"; }
    Tracer(Tracer&&) noexcept { std::cout << "move\n"; }
};
Tracer pass(Tracer t) { return t; }
int main() {
    Tracer original;
    Tracer backup{original};
    Tracer handed_over{std::move(backup)};
    Tracer returned{pass(original)};
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
