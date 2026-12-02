
const loginPage = document.getElementById("loginPage");
const controllerPage = document.getElementById("controllerPage");

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

const logoutBtn = document.getElementById("logoutBtn");

const connectBtn = document.getElementById("connectBtn");
const disconnectBtn = document.getElementById("disconnectBtn");

const statusText = document.getElementById("connectionStatus");
const lastCommandText = document.getElementById("lastCommand");

const commandButtons = document.querySelectorAll("[data-command]");

let bluetoothDevice = null;
let bluetoothCharacteristic = null;
let isConnected = false;

const UART_SERVICE =
    "6e400001-b5a3-f393-e0a9-e50e24dcca9e";

const UART_RX_CHARACTERISTIC =
    "6e400002-b5a3-f393-e0a9-e50e24dcca9e";


/* LOGIN */

function showController(show) {
    loginPage.hidden = show;
    controllerPage.hidden = !show;
}

loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const username = document
        .getElementById("username")
        .value.trim()
        .toLowerCase();

    const password = document
        .getElementById("password")
        .value;

    const validUsers = ["daffa", "azka", "malik"];

    if (
        validUsers.includes(username) &&
        password === "12345"
    ) {
        loginMessage.textContent = "";
        showController(true);
    } else {
        loginMessage.textContent =
            "Incorrect username or password";
    }
});


/* LOGOUT */

logoutBtn.addEventListener("click", function() {
    if (
        bluetoothDevice &&
        bluetoothDevice.gatt.connected
    ) {
        bluetoothDevice.gatt.disconnect();
    }

    loginForm.reset();
    loginMessage.textContent = "";

    showController(false);
});


/* CONNECTION STATUS */

function updateConnectionStatus(connected) {
    isConnected = connected;

    statusText.textContent = connected
        ? "Connected"
        : "Disconnected";

    statusText.classList.toggle(
        "connected",
        connected
    );

    connectBtn.disabled = connected;
    disconnectBtn.disabled = !connected;

    commandButtons.forEach(function(button) {
        button.disabled = !connected;
    });

    if (!connected) {
        bluetoothCharacteristic = null;
        lastCommandText.textContent = "Waiting...";
    }
}

function handleBluetoothDisconnect() {
    updateConnectionStatus(false);
}


/* BLUETOOTH CONNECT */

connectBtn.addEventListener("click", async function() {
    try {
        if (!window.isSecureContext) {
            throw new Error(
                "Bluetooth requires HTTPS or localhost. Open this site using Live Server or a secure URL."
            );
        }

        if (!navigator.bluetooth) {
            throw new Error(
                "Web Bluetooth is not supported in this browser"
            );
        }

        statusText.textContent = "Connecting...";
        connectBtn.disabled = true;

        bluetoothDevice =
            await navigator.bluetooth.requestDevice({
                acceptAllDevices: true,
                optionalServices: [UART_SERVICE]
            });

        bluetoothDevice.removeEventListener(
            "gattserverdisconnected",
            handleBluetoothDisconnect
        );
        bluetoothDevice.addEventListener(
            "gattserverdisconnected",
            handleBluetoothDisconnect
        );

        const server =
            await bluetoothDevice.gatt.connect();

        const service =
            await server.getPrimaryService(UART_SERVICE);

        bluetoothCharacteristic =
            await service.getCharacteristic(
                UART_RX_CHARACTERISTIC
            );

        updateConnectionStatus(true);

    } catch (error) {
        updateConnectionStatus(false);

        alert("Bluetooth Error: " + error.message);
    }
});


/* BLUETOOTH DISCONNECT */

disconnectBtn.addEventListener("click", function() {
    if (
        bluetoothDevice &&
        bluetoothDevice.gatt.connected
    ) {
        bluetoothDevice.gatt.disconnect();
    }
});


/* SEND COMMAND */

async function sendCommand(command) {
    if (
        !isConnected ||
        !bluetoothCharacteristic
    ) {
        alert("Please connect Bluetooth first!");
        return;
    }

    try {
        const data = new TextEncoder().encode(
            command + "\n"
        );

        await bluetoothCharacteristic.writeValue(data);

        const commandNames = {
            up: "Forward",
            down: "Backward",
            left: "Left",
            right: "Right",
            stop: "STOP"
        };

        lastCommandText.textContent =
            commandNames[command] || command;

        console.log("Command sent:", command);

    } catch (error) {
        alert(
            "Failed to send command: " +
            error.message
        );

        console.error(error);
    }
}


/* BUTTON COMMANDS */

commandButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        sendCommand(button.dataset.command);
    });
});


/* INITIAL STATE */

showController(false);
updateConnectionStatus(false);
