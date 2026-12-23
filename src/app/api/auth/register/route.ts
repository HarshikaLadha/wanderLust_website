import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();
    if (!email || !password) {
      return new Response(JSON.stringify({ error: "Missing email or password" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    // Check if user exists
    const existing = await prisma.user.findUnique({
      where: { email }
    });

    if (existing) {
      return new Response(JSON.stringify({ error: "User already exists with this email" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create new user in SQLite database
    const user = await prisma.user.create({
      data: {
        name: name || "",
        email,
        password: hashedPassword
      }
    });

    return new Response(JSON.stringify({ success: true, userId: user.id }), {
      status: 201,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error: any) {
    console.error("Sign up error:", error);
    return new Response(JSON.stringify({ error: error.message || "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
