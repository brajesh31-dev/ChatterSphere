# Accessibility checks

The public project page has a document language, a single heading, visible links and a labelled navigation region. The application remains responsive through existing Tailwind and Material UI layout rules. Check the sign-in and signup controls on a narrow screen, at 200% zoom, and with keyboard-only navigation.

For the interactive client, verify that password reveal has an accessible name, focus reaches each message action, dialog focus returns to its trigger, image controls have usable labels and call state is available without relying on color. Record browser and viewport for any reproducible issue. Automated checks alone cannot confirm that the call UI works with assistive technology. See the [frontend guide](client/README.md).

## Separate the project preview from the chat client

On Pages, review anchor navigation, the project heading, and visible link focus. Registration, live chat and calls are not available there. Use a local full-stack client with two synthetic accounts to review those tasks. Test the ordinary browser zoom and then 200% without changing operating systems or exchanging real messages.

| Task | Review method | What to record |
| --- | --- | --- |
| Sign in and finish a profile | Tab through the form; trigger validation and return to the next correct input; confirm password reveal has a meaningful name | First control that loses focus or fails to explain the error |
| Open a conversation | Follow conversation selection by keyboard; verify the intended recipient is recognizable without relying on avatar imagery | Label, focus indicator, and whether the chat region is apparent |
| Read incoming text | Have the second test account send sample text outside the active control | Whether the update is perceivable and whether focus jumps unexpectedly |
| Review message actions | Reach the actions without a hover-only dependency; distinguish account-only hiding from sender deletion | Visible labels, selected action, cancel path, and focus after closing |
| Place or leave a synthetic call review | Check how connection state and end-call are presented with sound off | Whether status is available through a non-audio, non-color cue |
| Restore the layout | Resize and use 200% zoom on narrow and wide viewports | Clipped controls, overlapping panels, unreachable buttons or trapped scrolling |

This checklist describes expected behavior to verify, not a guarantee that every combination is supported. If a control prevents the task, note what action was blocked and whether a workaround exists. See the [connection troubleshooting guide](docs/connection-troubleshooting.md) for fake-user setup and safe evidence. Keep recordings and personal account details out of public reports.
