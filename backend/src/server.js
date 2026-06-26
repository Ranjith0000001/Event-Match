import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import eventRequirementRoutes from "./routes/eventRequirementRoutes.js";
import vendorProfileRoutes from "./routes/vendorProfileRoutes.js";
import masterRoutes from "./routes/masterRoutes.js";
import matchingRoutes from "./routes/matchingRoutes.js";
import invitationRoutes from "./routes/invitationRoutes.js";

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

app.use(cors());
app.use(express.json());

// Validation schemas
const registerSchema = z.object({
    email: z.string().email("Invalid email address"),
    name: z.string().min(2, "Name must be at least 2 characters"),
    phone: z.string().min(10, "Phone number must be at least 10 digits").optional(),
    password: z.string().min(6, "Password must be at least 6 characters"),
    userType: z.enum(["VENDOR", "USER"]).default("USER"),
    role: z.string().optional(),
});

const loginSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});

// Auth middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({ error: "Access token required" });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: "Invalid or expired token" });
        }
        req.user = user;
        next();
    });
};

// Register route
app.post("/api/auth/register", async (req, res) => {
    try {
        const validatedData = registerSchema.parse(req.body);

        const existingUser = await prisma.user.findUnique({
            where: { email: validatedData.email },
        });

        if (existingUser) {
            return res.status(400).json({ error: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(validatedData.password, 10);

        const user = await prisma.user.create({
            data: {
                email: validatedData.email,
                name: validatedData.name,
                phone: validatedData.phone || null,
                password: hashedPassword,
                userType: validatedData.userType,
                role: validatedData.role || validatedData.userType,
            },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                userType: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
        });

        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: "24h" }
        );

        res.status(201).json({
            message: "User registered successfully",
            user,
            token,
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.errors[0].message });
        }
        res.status(500).json({ error: "Internal server error" });
    }
});

// Login route
app.post("/api/auth/login", async (req, res) => {
    try {
        const validatedData = loginSchema.parse(req.body);

        const user = await prisma.user.findUnique({
            where: { email: validatedData.email },
        });

        if (!user) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        if (!user.isActive) {
            return res.status(401).json({ error: "Account is deactivated" });
        }

        const isPasswordValid = await bcrypt.compare(
            validatedData.password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: "24h" }
        );

        const { password: _, ...userWithoutPassword } = user;

        res.json({
            message: "Login successful",
            user: userWithoutPassword,
            token,
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.errors[0].message });
        }
        res.status(500).json({ error: "Internal server error" });
    }
});

// Get current user
app.get("/api/auth/me", authenticateToken, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.userId },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                userType: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
        });

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        res.json({ user });
    } catch (error) {
        res.status(500).json({ error: "Internal server error" });
    }
});

// Seed admin account
app.post("/api/seed/admin", async (req, res) => {
    try {
        const existingAdmin = await prisma.user.findUnique({
            where: { email: "admin@vendorai.com" },
        });

        if (existingAdmin) {
            return res.json({
                message: "Admin account already exists",
                user: {
                    email: existingAdmin.email,
                    name: existingAdmin.name,
                    role: existingAdmin.role,
                },
            });
        }

        const hashedPassword = await bcrypt.hash("Admin123!", 10);
        const admin = await prisma.user.create({
            data: {
                email: "admin@vendorai.com",
                name: "Admin User",
                password: hashedPassword,
                role: "SUPER_ADMIN",
                isActive: true,
            },
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                userType: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
        });

        res.status(201).json({
            message: "Admin account created successfully",
            user: admin,
            credentials: {
                email: "admin@vendorai.com",
                password: "Admin123!",
            },
        });
    } catch (error) {
        res.status(500).json({ error: "Internal server error" });
    }
});

// Event Requirement routes
app.use("/api/event-requirements", eventRequirementRoutes);

// Vendor Profile routes
app.use("/api/vendor-profile", vendorProfileRoutes);

// Master routes (Event Names, Themes)
app.use("/api/master", masterRoutes);

// Matching routes
app.use("/api/matching", matchingRoutes);

// Invitation routes
app.use("/api/invitations", invitationRoutes);

// Health check
app.get("/api/health", (req, res) => {
    res.json({ status: "OK", message: "Vendor AI Engine API is running" });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

export default app;