from flask import Flask, jsonify
from flask_cors import CORS
from flask_socketio import SocketIO, emit, send

app = Flask(__name__)
CORS(app) # Allow frontend to connect
app.config['SECRET_KEY'] = 'secret!'
socketio = SocketIO(app)

@app.route('/api/hello', methods=['GET'])
def hello():
    return jsonify({"message": "Hello from DrawBattle!"})

if __name__ == '__main__':
    socketio.run(app, debug=True, port=5000)