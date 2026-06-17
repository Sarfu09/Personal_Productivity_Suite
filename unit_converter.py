def convert_meter_to_km(meter):
    return meter / 1000


def meter_to_km():
    try:
        meter = float(input("Enter meters: "))
        km = convert_meter_to_km(meter)
        print("Kilometers =", km)

    except ValueError:
        print("Invalid Input")