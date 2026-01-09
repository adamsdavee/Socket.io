const express = require("express")
const http = require("http")
const socketIo = require("socket.io")

const PORT = 3000

const app = express()

const httpServer = http.createServer(app)

const io = socketIo(httpServer)

app.use(express.static("public"))

const users = new Set()

io.on("connection", (socket) => {
   console.log(`A user is now connected`)

   // Handle users when they will join the chat
   socket.on("joined", (userName) => {
      users.add(userName)

      socket.userName = userName

      // Broadcasts to all clients that a new user has joined
      io.emit("userJoined", userName)

      // Send updated list of users to all clients
      io.emit("userList", Array.from(users))
   })

   // Handle chat incoming messages
   socket.on("chatMessage", (message) => {
      // Broadcasts message to all clients
      io.emit("chatMessage", message)
   })

   socket.on("disconnect", (message) => {
      console.log("A user is disconnected")

      users.forEach((user) => {
         if (user == socket.userName) {
            users.delete(user)

            io.emit("userLeft", user)

            io.emit("userList", Array.from(users))
         }
      })
   })
})

httpServer.listen(PORT, () => {
   console.log(`Server listening at http://localhost:${PORT}`)
})
