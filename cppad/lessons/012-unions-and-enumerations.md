---
id: 30
title: Moving through enum states
concept: enum operators, prefix increment, switch, reference parameter, reference return
minutes: 12
source: A Tour of C++
source_pages: 19-22
---
# Moving through enum states

Door has named states and a name function. This ride adds one operation: advance to the next state, wrapping from closing to closed.

## Give an enum an operator

An enum cannot contain member functions. Define its operator as an ordinary function outside it:

```cpp
Door& operator++(Door& d) {
    // change d to its next state
    return d;
}
```

The name `operator++` gives meaning to `++door`. Its reference parameter lets the function change the caller's door. Its reference return hands back the same, updated object, so increment can also be used in a larger expression.

One parameter defines **prefix** increment, `++door`. **Postfix** increment, `door++`, is a separate operation; defining one does not define the other. Use the prefix spelling supplied here.

Inside a switch, assign each state's successor and break. Without break, execution would continue into the next case and change the door again. The book sometimes writes `return d = Door::opening;`: assignment returns the object assigned to, combining these two steps.

Keep the switch free of a default case. If you later add a named state, the compiler can warn that this function has not handled it.

> ⚠️ Define transitions explicitly rather than adding to the enum's underlying integer. The final state must wrap to the first, and named transitions state that rule clearly.

## Exercise: One door cycle

The enum, name function and printing loop are supplied. Complete only `operator++` with four cases: closed → opening → open → closing → closed. Return d after the switch. The loop advances five times, so it checks both wraparound and the next opening.

```expected
closed
opening
open
closing
closed
opening
```

```cpp starter
#include <iostream>
#include <string>

enum class Door { closed, opening, open, closing };

std::string name(Door d) {
    switch (d) {
    case Door::closed:  return "closed";
    case Door::opening: return "opening";
    case Door::open:    return "open";
    case Door::closing: return "closing";
    }
    return "?";
}

Door& operator++(Door& d) {
    // TODO: change d to the next state with a switch.
    return d;
}

int main() {
    Door door {Door::closed};
    std::cout << name(door) << '\n';
    for (int i = 0; i < 5; ++i) {
        ++door;
        std::cout << name(door) << '\n';
    }

}
```

```cpp solution
#include <iostream>
#include <string>

enum class Door { closed, opening, open, closing };

std::string name(Door d) {
    switch (d) {
    case Door::closed:  return "closed";
    case Door::opening: return "opening";
    case Door::open:    return "open";
    case Door::closing: return "closing";
    }
    return "?";
}

Door& operator++(Door& d) {
    switch (d) {
    case Door::closed:  d = Door::opening; break;
    case Door::opening: d = Door::open;    break;
    case Door::open:    d = Door::closing; break;
    case Door::closing: d = Door::closed;  break;
    }
    return d;
}

int main() {
    Door door {Door::closed};
    std::cout << name(door) << '\n';
    for (int i = 0; i < 5; ++i) {
        ++door;
        std::cout << name(door) << '\n';
    }

}
```

**Stop here:** when Check passes, this ride's lesson is complete.
