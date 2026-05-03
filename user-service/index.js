import express from "express";
import "dotenv/config"
import mongoose from "mongoose";
import bodyParser from "body-parser";
import morgan from "morgan";
const app = express();
app.use(bodyParser.json());
app.use(morgan("dev"));
const port = process.env["PORT"] || 3000;

mongoose.connect("mongodb://mongo:27017/users_db").then(() => {
    console.log("Connected to MongoDB for users_db");
}).catch((err) => {
    console.log(err);
})

// mongoose.connect("mongodb://localhost:27017/users_db").then(() => {
//     console.log("Connected to MongoDB");
// }).catch((err) => {
//     console.log(err);
// })

const UserSchema = new mongoose.Schema({
    name: String,
    email: String,
});

const User = mongoose.model("User", UserSchema);

app.get("/api/v1/user-health-check", (req, res) => {
    res.setHeader("Content-type", "application/json");
    res.status(200).send({
        message: "User service is healthy!",
    }); 
})

app.post("/api/v1/users", async (req, res) => {
    try {
        const { name, email } = req.body;
        const user = await User.create({ name, email });
        res.setHeader("Content-type", "application/json");
        res.status(201).json({ message: "user_registered", id: user.id });
    } catch (error) {
        console.error("Error Saving: ", error);
        res.status(500).json({ message: error.message });
    }
});

app.get("/api/v1/users", async (req, res) => {
    try {
        const users = await User.find();
        res.setHeader("Content-type", "application/json");
        res.status(200).json({ users });
    } catch (error) {
        console.error("Error Fetching: ", error);
        res.status(500).json({ message: error.message });
    }
});

app.get("/api/v1/health", (req, res) => {
    res.setHeader("Content-type", "application/json");
    res.status(200).json({ status: "UP" });
})

app.listen(port, () => {
    console.log(`User service is running on port ${port}`);
})