import os

from flask import Flask, jsonify, render_template, request

import calculator
import file_organizer
import notes_manager
import unit_converter
from csv_manager import CSVManager

app = Flask(__name__)
csv = CSVManager()

OPERATIONS = {
    "add": calculator.add,
    "subtract": calculator.subtract,
    "multiply": calculator.multiply,
    "divide": calculator.divide,
}


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/calculate", methods=["POST"])
def api_calculate():
    data = request.get_json(silent=True) or {}
    try:
        a = float(data.get("a", 0))
        b = float(data.get("b", 0))
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid numbers"}), 400

    operation = data.get("operation", "add")
    if operation not in OPERATIONS:
        return jsonify({"error": "Invalid operation"}), 400

    result = OPERATIONS[operation](a, b)
    if isinstance(result, str):
        return jsonify({"error": result}), 400

    return jsonify({"result": result})


@app.route("/api/notes", methods=["GET", "POST"])
def api_notes():
    if request.method == "POST":
        data = request.get_json(silent=True) or {}
        note = (data.get("note") or "").strip()
        if not note:
            return jsonify({"error": "Note cannot be empty"}), 400
        notes_manager.add_note(note)
        return jsonify({"success": True, "notes": notes_manager.get_notes()})

    return jsonify({"notes": notes_manager.get_notes()})


@app.route("/api/convert", methods=["POST"])
def api_convert():
    data = request.get_json(silent=True) or {}
    try:
        meters = float(data.get("meters", 0))
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid input"}), 400

    km = unit_converter.convert_meter_to_km(meters)
    return jsonify({"meters": meters, "kilometers": km})


@app.route("/api/organize", methods=["POST"])
def api_organize():
    data = request.get_json(silent=True) or {}
    folder = (data.get("folder") or "").strip()
    if not folder:
        return jsonify({"error": "Folder path is required"}), 400

    result = file_organizer.organize(folder)
    status = 200 if result["success"] else 400
    return jsonify(result), status


@app.route("/api/logs", methods=["GET", "POST"])
def api_logs():
    if request.method == "POST":
        data = request.get_json(silent=True) or {}
        activity = (data.get("activity") or "").strip()
        if not activity:
            return jsonify({"error": "Activity cannot be empty"}), 400
        csv.log_activity(activity)
        return jsonify({"success": True, "logs": csv.get_logs()})

    return jsonify({"logs": csv.get_logs()})


if __name__ == "__main__":
    os.makedirs("data", exist_ok=True)
    app.run(debug=True, port=5000)
