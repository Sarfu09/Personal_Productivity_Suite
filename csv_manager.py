import csv
import os


class CSVManager:

    def __init__(self):
        # create data folder if not exists
        os.makedirs("data", exist_ok=True)

        self.file_path = "data/logs.csv"


    def log_activity(self, activity):
        with open(self.file_path, "a", newline="") as file:
            writer = csv.writer(file)

            if os.stat(self.file_path).st_size == 0:
                writer.writerow(["Action", "Activity"])

            writer.writerow(["CSV Logger", activity])

    def run(self):
        activity = input("Enter Activity: ")
        self.log_activity(activity)
        print("CSV data saved successfully!")

    def get_logs(self):
        if not os.path.exists(self.file_path):
            return []
        with open(self.file_path, "r") as file:
            return list(csv.reader(file))

    def view_logs(self):
        logs = self.get_logs()
        if not logs:
            print("No CSV logs found.")
            return
        for row in logs:
            print(row)
        print("CSV logs viewed successfully!")