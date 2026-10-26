---
id: 63
title: Ask for generated operations
concept: essential operations, compiler-generated members, defaulted operations, suppression rules
minutes: 12
source: A Tour of C++
source_pages: 52-54
---
# Ask for generated operations

Constructors, copying, moving and destruction form a matched set of **essential operations**. They must agree about ownership and valid states. Our raw-pointer Timings needed five custom operations: destructor, copy constructor, copy assignment, move constructor and move assignment.

The compiler can generate ordinary versions that work member by member. A generated copy copies every member, a generated move moves every member, and destruction destroys each member. That is often correct for library handles such as strings and vectors; it is not a deep copy for an owning raw pointer.

## Declaring one affects the others

The compiler does not blindly generate every missing operation:

| You declare | Consequence |
|---|---|
| Any constructor | No automatically supplied default constructor |
| A destructor or copy operation | No automatically supplied move operations |
| A move operation | Copies become deleted; the other move is not supplied |

A default constructor takes no arguments. "Deleted" means using that operation is an error. When moves are absent, a const-reference copy may still accept an rvalue, so an apparent move can silently copy.

For example, adding an empty `~Route() {}` to a class holding a vector suppresses its generated moves. Cleanup was already handled by the member; the extra destructor changes more than its empty body suggests.

## Make your choice explicit

Writing **= default** instead of a body asks for the compiler's normal operation. `Ticket(const Ticket&) = default;` copies Ticket's string member correctly. It still counts as a declaration, so the suppression rules still apply.

> ⚠️ Defaulting a copy of a raw owning pointer would still copy only the pointer. `= default` means memberwise behavior, not "make ownership safe somehow".

If you declare one of the five operations, consider all five together, defaulting, implementing or deleting each as appropriate. When the members already manage everything, declaring none is usually best; the rule-of-zero ride returns to that choice.

A pointer member may instead be borrowed: copying its address can be correct when both objects refer to an owner elsewhere. Document that it is not owned. A reference member cannot be reseated, so its class has no generated copy assignment even when copying construction works.

## Exercise: Let the string copy itself

The starter's copy constructor replaces every destination with `"unset"`. Replace that whole definition with `Ticket(const Ticket&) = default;`. All other declarations are supplied. The check copies a ticket, then moves that copy, and both destinations should remain Union.

```expected
Union
Union
```

```cpp starter
#include <iostream>
#include <string>
#include <utility>
class Ticket {
public:
    Ticket(const std::string& s) : stop{s} { }
    Ticket(const Ticket&) : stop{"unset"} { } // TODO: request the generated copy
    Ticket(Ticket&&) = default;
    Ticket& operator=(const Ticket&) = default;
    Ticket& operator=(Ticket&&) = default;
    ~Ticket() = default;
    std::string destination() const { return stop; }
private:
    std::string stop;
};
int main() {
    Ticket a{"Union"};
    Ticket b{a};
    Ticket c{std::move(b)};
    std::cout << a.destination() << '\n' << c.destination() << '\n';
}
```

```cpp solution
#include <iostream>
#include <string>
#include <utility>
class Ticket {
public:
    Ticket(const std::string& s) : stop{s} { }
    Ticket(const Ticket&) = default;
    Ticket(Ticket&&) = default;
    Ticket& operator=(const Ticket&) = default;
    Ticket& operator=(Ticket&&) = default;
    ~Ticket() = default;
    std::string destination() const { return stop; }
private:
    std::string stop;
};
int main() {
    Ticket a{"Union"};
    Ticket b{a};
    Ticket c{std::move(b)};
    std::cout << a.destination() << '\n' << c.destination() << '\n';
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
