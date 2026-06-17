print("Program started successfully")

import calculator
import notes_manager
import timer
import unit_converter
import file_organizer
from csv_manager import CSVManager


# CSV Logger object
csv = CSVManager()


def show_menu():
    print("\n==============================")
    print(" PERSONAL PRODUCTIVITY SUITE ")
    print("==============================")
    print("1. Calculator")
    print("2. Notes")
    print("3. Timer")
    print("4. Unit Converter")
    print("5. File Organizer")
    print("6. CSV Logger")
    print("7. Exit")
    print("==============================")


def main():

    while True:

        show_menu()

        choice = input("Enter Choice: ")

        if choice == "1":
            print("\n--- Calculator ---")
            a = float(input("Enter First Number: "))
            b = float(input("Enter Second Number: "))

            result = calculator.add(a, b)

            print("Result:", result)


        elif choice == "2":
            print("\n--- Notes ---")
            note = input("Enter Note: ")

            notes_manager.add_note(note)
            notes_manager.view_notes()


        elif choice == "3":
            print("\n--- Timer ---")
            timer.countdown()


        elif choice == "4":
            print("\n--- Unit Converter ---")
            unit_converter.meter_to_km()


        elif choice == "5":
            print("\n--- File Organizer ---")
            folder = input("Enter Folder Path: ")

            file_organizer.organize(folder)


        elif choice == "6":
            print("\n--- CSV Logger ---")
            csv.run()


        elif choice == "7":
            print("\nThank you for using Personal Productivity Suite!")
            break


        else:
            print("Invalid Choice! Please try again.")



if __name__ == "__main__":
    main()
