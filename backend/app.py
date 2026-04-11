from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_socketio import SocketIO, emit,send, join_room, leave_room

app = Flask(__name__)
CORS(app)
app.config['SECRET_KEY'] = 'secret!'

socketio = SocketIO(app, cors_allowed_origins="*")

@app.route('/', methods=['GET'])
def hello():
    return jsonify({"message": "Hello from DrawBattle"})

@socketio.on('connect')
def handle_connect():
    print(f"User connected")

@socketio.on('disconnect')
def handle_disconnect():
    print(f"User disconnected")
    
@socketio.on("draw")
def handle_draw(data):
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

@socketio.on("join")
def on_join(data):
    room = data["room"]
    username = data["username"]
    join_room(room)
    send(username + " has joined the room", to=room)

@socketio.on("leave")
def on_leave(data):
    room = data["room"]
    username = data["username"]
    leave_room(room)
    send(username + " has left the room", to=room)

if __name__ == '__main__':
    socketio.run(app, debug=True, port=5001)