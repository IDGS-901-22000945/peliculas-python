from flask import Flask, jsonify, request
from flask_cors import CORS
import json
import os

app = Flask(__name__)
CORS(app)

ARCHIVO = "script.json"

def cargar_peliculas():
    if os.path.exists(ARCHIVO):
        with open(ARCHIVO, "r", encoding="utf-8") as f:
            return json.load(f)
    else:
        return []

def guardar_peliculas(peliculas):
    with open(ARCHIVO, "w", encoding="utf-8") as f:
        json.dump(peliculas, f, indent=4, ensure_ascii=False)

peliculas = cargar_peliculas()

@app.route("/peliculas", methods=["GET"])
def obtener_peliculas():
    return jsonify(peliculas)

@app.route("/peliculas", methods=["POST"])
def agregar_pelicula():
    nueva = request.json
    nueva["id"] = peliculas[-1]["id"] + 1 if peliculas else 1
    peliculas.append(nueva)
    guardar_peliculas(peliculas)
    return jsonify(nueva), 201

@app.route("/peliculas/<int:id>", methods=["PUT"])
def editar_pelicula(id):
    for pelicula in peliculas:
        if pelicula["id"] == id:
            pelicula.update(request.json)
            guardar_peliculas(peliculas)
            return jsonify(pelicula)
    return jsonify({"error": "Película no encontrada"}), 404

@app.route("/peliculas/<int:id>", methods=["DELETE"])
def eliminar_pelicula(id):
    global peliculas
    peliculas = [p for p in peliculas if p["id"] != id]
    guardar_peliculas(peliculas)
    return jsonify({"mensaje": "Película eliminada"})

if __name__ == "__main__":
    app.run(debug=True)