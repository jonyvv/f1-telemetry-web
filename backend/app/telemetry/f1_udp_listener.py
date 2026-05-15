import socket


UDP_IP = "0.0.0.0"
UDP_PORT = 20777


class F1UDPListener:
    def __init__(self):
        self.sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        self.sock.bind((UDP_IP, UDP_PORT))
        self.sock.settimeout(1.0)

    def receive(self):
        try:
            data, _ = self.sock.recvfrom(4096)
            return data
        except socket.timeout:
            return None