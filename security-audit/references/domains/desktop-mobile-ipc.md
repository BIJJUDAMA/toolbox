# Desktop, mobile, and local IPC

Review platform permissions, extension boundaries, IPC peer identity and allowed operations, local storage, update signature enforcement, and file access scope. Trace permission denial and cleanup across restart and upgrade.

For an Electron file picker, follow one action from the renderer through the preload bridge to the main handler. Prefer a narrow operation and validate the sending frame in the privileged process. Confirm that cancellation returns no file and an unapproved frame never invokes the file service. Check shared bridge validation before reporting an absent handler check. [Electron security](https://www.electronjs.org/docs/latest/tutorial/security)
