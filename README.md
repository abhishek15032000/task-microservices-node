# Task Microservice Project

A robust microservices-based task management system built with Node.js, MongoDB, RabbitMQ, and Docker. This project demonstrates a decoupled architecture where services communicate asynchronously via events.

## 🏗 Architecture Overview

The system is composed of three core services and two infrastructure components:

### Services
1.  **User Service (Port 3000):** Manages user registration and profile data.
2.  **Task Service (Port 3001):** Handles task creation and retrieval. When a task is created, it emits an event to RabbitMQ.
3.  **Notification Service (Port 3002):** An event consumer that listens for "task_created" events and processes them (e.g., logging or sending notifications).

### Infrastructure
*   **MongoDB:** NoSQL database used for persistent storage by User and Task services.
*   **RabbitMQ:** Message broker for asynchronous inter-service communication.

### 📊 Visual Representation

```mermaid
graph TD
    subgraph Client Space
        Client[Client / Postman]
    end

    subgraph Service Layer
        UserService[User Service :3000]
        TaskService[Task Service :3001]
        NotifyService[Notification Service :3002]
    end

    subgraph Infrastructure
        MongoDB[(MongoDB :27017)]
        RabbitMQ[RabbitMQ :5672]
    end

    Client --> UserService
    Client --> TaskService

    UserService --> MongoDB
    TaskService --> MongoDB
    
    TaskService -- "Emits 'task_created'" --> RabbitMQ
    RabbitMQ -- "Delivers event" --> NotifyService
```

---

## 🚀 Getting Started

Follow these steps to get the project running locally using Docker.

### Prerequisites
*   [Docker](https://docs.docker.com/get-docker/) installed.
*   [Docker Compose](https://docs.docker.com/compose/install/) installed.

### Step 1: Clone and Navigate
```bash
git clone <repository-url>
cd task-microservice
```

### Step 2: Spin up the Infrastructure
Run the following command to build and start all services in detached mode:
```bash
docker compose up --build -d
```

### Step 3: Verify Services are Running
Check the status of the containers:
```bash
docker compose ps
```

---

## 🛠 API Endpoints

### User Service (`http://localhost:3000`)
*   `GET /api/v1/user-health-check`: Check service health.
*   `POST /api/v1/users`: Register a new user.
    *   **Body:** `{ "name": "John Doe", "email": "john@example.com" }`
*   `GET /api/v1/users`: Get all registered users.

### Task Service (`http://localhost:3001`)
*   `GET /api/v1/task-health-check`: Check service health.
*   `POST /api/v1/tasks`: Create a new task.
    *   **Body:** `{ "title": "Finish Project", "description": "Complete the README", "user_id": "123" }`
    *   *Note: Creating a task triggers an event picked up by the Notification Service.*
*   `GET /api/v1/tasks`: Get all tasks.

### Notification Service
*   This service does not have public HTTP endpoints. It operates in the background by consuming RabbitMQ messages. Check container logs to see it in action:
    ```bash
    docker logs -f notification-service
    ```

---

## 🔧 Troubleshooting

### Port Conflicts
If you see errors like `bind: address already in use`, it means you have local instances of MongoDB or RabbitMQ running.
*   Stop local MongoDB: `sudo systemctl stop mongod`
*   Kill process on port 3000: `sudo fuser -k 3000/tcp`

### RabbitMQ Connection Issues
The services include retry logic for RabbitMQ connections, as it takes a few seconds for RabbitMQ to become fully ready after the container starts. If you see connection errors in the logs, wait a few seconds for the services to auto-reconnect.
