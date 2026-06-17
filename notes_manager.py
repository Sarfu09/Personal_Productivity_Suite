import os


def add_note(note):
    os.makedirs("data", exist_ok=True)
    with open("data/notes.txt", "a") as file:
        file.write(note + "\n")


def get_notes():
    if not os.path.exists("data/notes.txt"):
        return []
    with open("data/notes.txt", "r") as file:
        return [line.strip() for line in file.readlines() if line.strip()]


def view_notes():
    for i, note in enumerate(get_notes(), start=1):
        print(i, note)