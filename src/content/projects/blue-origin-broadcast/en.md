## Telemetry {#broadcast}

At Blue Origin, I delivered two connected parts of the live broadcast system for New Shepard and New Glenn missions.

The first was the telemetry proxy and data flow from the vehicle to a WebSocket delivery system. That system supplied multiple broadcast applications: the computer graphics, the milestones overlay, and the time clock.

The NS-35 broadcast below is one example.

::video:ns35

## Digital Twin {#graphics}

The second was the Earth digital twin computer graphics. They updated in real time using the WebSocket data, bringing the vehicle’s telemetry into the broadcast’s 3D view of Earth.

::carousel:graphics

You can see the composited final product on YouTube:

::video:ng1

## Credits {#credits}

[Frank Mellana](https://www.frankmellana.com/) originally designed the digital twin in Figma, while I owned the technical implementation.

[Evelyn Hathaway](https://evelyn.dev/) and [Elise Harper](https://www.linkedin.com/in/elisenharper/) became the technical maintainers of the telemetry proxy and digital twin, and remain great friends.

::carousel:team
