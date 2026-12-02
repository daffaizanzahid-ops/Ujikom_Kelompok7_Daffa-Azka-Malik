
# Robot Controller Transporter

## Description
Robot Controller Transporter is a web-based application
used to control a robot through Bluetooth.

This project is created for the IoT competency test.

## Features
- Login system
- Bluetooth connection
- Forward movement
- Backward movement
- Left movement
- Right movement
- Emergency stop
- Robot connection status
- Last command display

## Technologies Used
- HTML
- CSS
- JavaScript
- Web Bluetooth API

## How to Run
1. Open the project in Visual Studio Code.
2. Run the website using Live Server (Web Bluetooth requires HTTPS or localhost).
3. Login to the application.
4. Connect a compatible Bluetooth device and approve the browser's Bluetooth prompt.
5. Use the controller buttons.

The robot must expose the Nordic UART BLE service and receive newline-terminated
commands: `up`, `down`, `left`, `right`, and `stop`.

## Author
Daffa
Azka
Malik