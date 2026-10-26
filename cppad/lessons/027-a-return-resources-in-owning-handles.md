---
id: 65
title: Return resources in owning handles
concept: resource safety, lifetime, owning return values, RAII library handles
minutes: 12
source: A Tour of C++
source_pages: 54-58
---
# Return resources in owning handles

An owning return type answers two questions at once: what data does the caller receive, and who will clean it up? Compare `int* departures(bool)` with `std::vector<int> departures(bool)`. The pointer alone says neither how many integers exist nor who must delete them. The vector carries its size and owns its storage.

A factory returning `std::unique_ptr<Vehicle>` makes the same promise for a hierarchy object. It is a **smart pointer**: pointer-style access combined with automatic ownership management.

## Release at the end of the useful lifetime

Memory is one resource among many. Outside this app, programs also own files, network connections called sockets, threads of concurrent work, and locks controlling access to shared data. Each must be acquired and eventually released.

The book calls avoiding every kind of leak **strong resource safety**. Keeping a resource longer than necessary can also exhaust a limited supply even without a permanent leak. Give an owner the lifetime the resource actually needs.

Standard-library handles apply RAII to these resources: vectors and strings own storage; unique_ptr owns an object; file-stream objects own files; scoped lock objects own locks. For modern thread ownership, `std::jthread` waits for its thread in its destructor. The older `std::thread` instead requires explicit joining or detaching before destruction. These facilities illustrate the pattern; this app does not run file, networking or thread exercises.

A garbage collector, where a language provides one, usually reclaims unused memory later. That does not determine when a file should close or a lock should release. C++ resource handles give those actions object lifetimes instead.

## Let a handle outlive the function

Returning a local vector by value is safe: copying, moving or elision transfers a complete owning value to the caller. Returning a reference or pointer to the local vector itself would dangle after the function ends.

> ⚠️ Returning an owning handle does not release the resource immediately. It transfers responsibility to the returned object. The caller's scope now controls its lifetime.

## Exercise: Return the weekend schedule

The function already returns a vector by value and the caller already prints it. Add the weekend branch: return the two values 10 and 30 when `weekend` is true; otherwise keep the existing weekday values. No manual allocation, delete or pointer is needed.

```expected
2 departures: 10 30
```

```cpp starter
#include <iostream>
#include <vector>
std::vector<int> departures(bool weekend) {
    (void)weekend; // TODO: return the weekend list when requested
    return {5, 15, 25};
}
int main() {
    auto times = departures(true);
    std::cout << times.size() << " departures:";
    for (int t : times) { std::cout << ' ' << t; }
    std::cout << '\n';
}
```

```cpp solution
#include <iostream>
#include <vector>
std::vector<int> departures(bool weekend) {
    if (weekend) { return {10, 30}; }
    return {5, 15, 25};
}
int main() {
    auto times = departures(true);
    std::cout << times.size() << " departures:";
    for (int t : times) { std::cout << ' ' << t; }
    std::cout << '\n';
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
