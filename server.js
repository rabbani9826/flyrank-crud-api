require("dotenv").config();

const express = require("express");
const swaggerUi = require("swagger-ui-express");

const connectDB = require("./config/db");
const Task = require("./models/task");

const app = express();

// Middleware
app.use(express.json());

// ROOT ROUTE
app.get("/", (req, res) => {
    res.status(200).json({
        status: "success",
        message: "Welcome to Task Management API"
    });
});

// HEALTH CHECK
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "success",
        message: "Server is healthy"
    });
});

// GET ALL TASKS
app.get("/tasks", async(req, res) => {
    try {
        const tasks = await Task.find();

        res.status(200).json({
            status: "success",
            count: tasks.length,
            data: tasks
        });
    } catch (error) {
        res.status(500).json({
            status: "error",
            message: error.message
        });
    }
});

// GET TASK BY ID
app.get("/tasks/:id", async(req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                status: "error",
                message: "Task not found"
            });
        }

        res.status(200).json({
            status: "success",
            data: task
        });
    } catch (error) {
        res.status(400).json({
            status: "error",
            message: "Invalid task ID"
        });
    }
});

// CREATE TASK
app.post("/tasks", async(req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !description) {
            return res.status(400).json({
                status: "error",
                message: "Title and description are required"
            });
        }

        const newTask = await Task.create({
            title,
            description
        });

        res.status(201).json({
            status: "success",
            message: "Task created successfully",
            data: newTask
        });
    } catch (error) {
        res.status(400).json({
            status: "error",
            message: error.message
        });
    }
});

// UPDATE TASK
app.put("/tasks/:id", async(req, res) => {
    try {
        const { title, description, completed } = req.body;

        const task = await Task.findByIdAndUpdate(
            req.params.id, {
                title,
                description,
                completed
            }, {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                status: "error",
                message: "Task not found"
            });
        }

        res.status(200).json({
            status: "success",
            message: "Task updated successfully",
            data: task
        });
    } catch (error) {
        res.status(400).json({
            status: "error",
            message: error.message
        });
    }
});

// DELETE TASK
app.delete("/tasks/:id", async(req, res) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);

        if (!task) {
            return res.status(404).json({
                status: "error",
                message: "Task not found"
            });
        }

        res.status(200).json({
            status: "success",
            message: "Task deleted successfully",
            data: task
        });
    } catch (error) {
        res.status(400).json({
            status: "error",
            message: "Invalid task ID"
        });
    }
});

// SWAGGER DOCUMENTATION
const swaggerDocument = {
    openapi: "3.0.0",

    info: {
        title: "Task Management API",
        version: "1.0.0",
        description: "REST API for managing tasks using Node.js, Express and MongoDB"
    },

    servers: [{
        url: "http://localhost:3000",
        description: "Local development server"
    }],

    paths: {
        "/": {
            get: {
                summary: "Welcome endpoint",
                responses: {
                    200: {
                        description: "API welcome message"
                    }
                }
            }
        },

        "/health": {
            get: {
                summary: "Check server health",
                responses: {
                    200: {
                        description: "Server is healthy"
                    }
                }
            }
        },

        "/tasks": {
            get: {
                summary: "Get all tasks",
                responses: {
                    200: {
                        description: "Tasks retrieved successfully"
                    }
                }
            },

            post: {
                summary: "Create a new task",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["title", "description"],
                                properties: {
                                    title: {
                                        type: "string",
                                        example: "Learn Node.js"
                                    },
                                    description: {
                                        type: "string",
                                        example: "Understand Node.js basics"
                                    },
                                    completed: {
                                        type: "boolean",
                                        example: false
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    201: {
                        description: "Task created successfully"
                    },
                    400: {
                        description: "Invalid request"
                    }
                }
            }
        },

        "/tasks/{id}": {
            parameters: [{
                name: "id",
                in: "path",
                required: true,
                schema: {
                    type: "string"
                },
                description: "MongoDB task ObjectId"
            }],

            get: {
                summary: "Get task by ID",
                responses: {
                    200: {
                        description: "Task retrieved successfully"
                    },
                    404: {
                        description: "Task not found"
                    }
                }
            },

            put: {
                summary: "Update task by ID",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                    title: {
                                        type: "string"
                                    },
                                    description: {
                                        type: "string"
                                    },
                                    completed: {
                                        type: "boolean"
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: "Task updated successfully"
                    },
                    404: {
                        description: "Task not found"
                    }
                }
            },

            delete: {
                summary: "Delete task by ID",
                responses: {
                    200: {
                        description: "Task deleted successfully"
                    },
                    404: {
                        description: "Task not found"
                    }
                }
            }
        }
    }
};

// SWAGGER ROUTE
app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocument)
);

// INVALID ROUTE HANDLER
app.use((req, res) => {
    res.status(404).json({
        status: "error",
        message: "Route not found"
    });
});

// START SERVER AFTER DATABASE CONNECTION
const PORT = process.env.PORT || 3000;

const startServer = async() => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
            console.log(`Swagger docs at http://localhost:${PORT}/api-docs`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();