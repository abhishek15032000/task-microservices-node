import express from "express";
import "dotenv/config";
import bodyParser from "body-parser";
import morgan from "morgan";
import mongoose from "mongoose";
import amqp from "amqplib";

const app = express();
const port = process.env["PORT"] || 3001;

app.use(bodyParser.json());
app.use(morgan("dev"));

mongoose.connect("mongodb://mongo:27017/task_db").then(() => {
    console.log("Connected to MongoDB for task_db");
}).catch((err) => {
    console.log(err);
})

const taskSchema = new mongoose.Schema({
    title: String,
    description: String,
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
    user_id: String,
})

const Task = mongoose.model("Task", taskSchema);

let channel, connection; // global variable to store rabbit mq channel, connection

async function connectRabbitMQWithRetries(retries = 5, delay = 3000) {
    while(retries > 0){
        try {
            connection = await amqp.connect("amqp://rabbitmq");
            channel = await connection.createChannel();
            await channel.assertQueue("task_created");
            console.log("RabbitMQ connected successfully");
            return;
        }catch(error){
            console.log("RabbitMq connection error", error);
            retries--;
            console.log(`RabbitMQ connection failed, retries left: ${retries}`);
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
    console.log("RabbitMQ connection failed after all retries");
    process.exit(1);
}

app.get("/api/v1/task-health-check", (req, res) => {
    res.setHeader("Content-type", "application/json");
    res.status(200).json({ message: "Task service is healthy!" });
})

app.post("/api/v1/tasks", async (req, res) => {
    try {
        const { title, description, user_id } = req.body;
        const task = await Task.create({ title, description, user_id });
        const message = {
            event: "task_created",
            taskId: task._id,
            userId: user_id,
            title: title
        }
        res.setHeader("Content-type", "application/json");
        if(!channel){
            return res.status(503).json({ error: "RabbitMQ not connected" });
        }
        channel.sendToQueue("task_created", Buffer.from(JSON.stringify(message)));
        res.status(201).json({ message: "task_created", id: task._id });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "internal server error" });
    }
})

app.get("/api/v1/tasks", async (req, res) => {
    try {
        const tasks = await Task.find();
        res.setHeader("Content-type", "application/json");
        res.status(200).json({ tasks });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "internal server error" });
    }
})


app.listen(port, () => {
    console.log(`Task service is running on port ${port}`);
    connectRabbitMQWithRetries();
})