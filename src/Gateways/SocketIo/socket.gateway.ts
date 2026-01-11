import { Server, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import { verifyToken } from "../../Utils";

// Map
const socketConnection = (socket: Socket, next: Function) => {

    const token = socket.handshake.auth.authorization
    if (!token) return next(new Error("Authentication error"))

    const decodedData = verifyToken(token, process.env.JWT_ACCESS_SECRET as string)
    if (!decodedData._id) return next(new Error("Authentication error"))


    socket.data = decodedData
    socket.emit('connected', decodedData)

    next()
}

// initialize IO
let io: Server;
export function InitializeIO(server: HttpServer) {
    try {
        io = new Server(server, { cors: { origin: "*" } })

        io.use(socketConnection)

        io.on("connection", (socket: Socket) => {
            // Chat Engine
            console.log("User connected", socket.data);
        })
    } catch (error) {
        console.log('IO is not initialized');
    }
}

// getIod
export function getIo() {
    if (!io) throw new Error("IO is not initialized")
    return io
}
