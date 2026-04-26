from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_socketio import SocketIO, emit,send, join_room, leave_room
import random
import string

rooms = {}
app = Flask(__name__)
CORS(app)
app.config['SECRET_KEY'] = 'secret!'

socketio = SocketIO(app, cors_allowed_origins="*")

@app.route('/', methods=['GET'])
def hello():
    return jsonify({"message": "Hello from DrawBattle"})


def generate_room_code():
    return ''.join(random.choices(string.ascii_uppercase, k=4))

@socketio.on('connect')
def handle_connect():
    print(f"User connected")

@socketio.on('disconnect')
def handle_disconnect():
    print(f"User disconnected")
    
@socketio.on("draw")
def handle_draw(data):
    room = data["room"]
    socketio.emit("draw", data)

@socketio.on("startDrawing")
def handle_start(data):
    socketio.emit("startDrawing", data)

@socketio.on("finishDrawing")
def handle_finish():
    socketio.emit("finishDrawing")

@socketio.on("clearCanvas")
def handle_clear():
    socketio.emit("clearCanvas")

@socketio.on("create_room")
def create_room(data):
    name = data["name"]
    room_id = generate_room_code()
    
    rooms[room_id] = {
        "id": room_id,
        "host": request.sid,
        "players": [{"id": request.sid, "name":name}],
        "canvas": []
    }
    join_room(room_id)
    
    emit("room created", rooms[room_id], room=request.sid)



if __name__ == '__main__':
    socketio.run(app, debug=True, port=5001)