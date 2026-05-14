import socket

UDP_IP = "0.0.0.0"
UDP_PORT = 20777


class UDPListener:

    def __init__(self):
        self.socket = socket.socket(
            socket.AF_INET,
            socket.SOCK_DGRAM
        )

        self.socket.bind((UDP_IP, UDP_PORT))

        print(f"Listening UDP telemetry on {UDP_PORT}")

    def receive(self):
        data, addr = self.socket.recvfrom(4096)
        return data