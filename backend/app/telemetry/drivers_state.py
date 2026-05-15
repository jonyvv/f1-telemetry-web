class DriversState:

    def __init__(self):
        self.drivers = {}

    def update_driver(self, driver_id: int, data: dict):

        if driver_id not in self.drivers:
            self.drivers[driver_id] = {}

        self.drivers[driver_id].update(data)

        return self.drivers

    def get_all(self):
        return self.drivers


drivers_state = DriversState()