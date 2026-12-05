# Accessibility checks

The public project page has a document language, a single heading, visible links and a labelled navigation region. The application remains responsive through existing Tailwind and Material UI layout rules. Check the sign-in and signup controls on a narrow screen, at 200% zoom, and with keyboard-only navigation.

For the interactive client, verify that password reveal has an accessible name, focus reaches each message action, dialog focus returns to its trigger, image controls have usable labels and call state is available without relying on color. Record browser and viewport for any reproducible issue. Automated checks alone cannot confirm that the call UI works with assistive technology. See the [frontend guide](client/README.md).
