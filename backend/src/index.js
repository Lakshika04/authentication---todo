import express from 'express'
import connectDb from './config/database.js'
import authrouter from './routes/user.route.js'
import todorouter from './routes/todo.route.js'
import cors from 'cors'

const app = express();

app.use(express.json())
app.use(cors())

connectDb();

app.use("/user",authrouter)
app.use("/todo",todorouter)


app.listen(5000,()=>{
    console.log("server is running on port 5000");
})