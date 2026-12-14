# Memory safety and binary interfaces

Review ownership and lifetime at unsafe and foreign-function boundaries. Check length arithmetic, allocation limits, checked conversions, initialized data, and synchronization. Cite source evidence and owner-supplied sanitizer results when available.

For an asynchronous native callback, identify who owns the buffer and what stops callbacks during shutdown. Check the binding's cancellation and join guarantees before inferring a lifetime issue. Look for a fixture that closes a session with work pending, waits for completion and confirms one release per allocation. [Rust FFI callbacks](https://doc.rust-lang.org/nomicon/ffi.html)
