
import { NextResponse } from "next/server";
import { ensureSeeded } from "@/lib/db/seed";
import { getAllAgents } from "@/lib/repositories/agent.repository";
import { getAllRequests } from "@/lib/repositories/request.repository";

export async function GET() {
  try {
    ensureSeeded();
    const agents = getAllAgents();
    const requests = getAllRequests();

    return NextResponse.json({
      success: true,
      data: {
        agents,
        requests,
      },
    });
  } catch (error) {
    console.error("Failed to fetch queue:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch queue",
      },
      { status: 500 },
    );
  }
}
