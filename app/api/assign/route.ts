import { NextResponse } from "next/server";
import { ensureSeeded } from "@/lib/db/seed";
import { assignRequests } from "@/lib/assignment/service";

export async function POST() {
  try {
    ensureSeeded();
    const result = assignRequests();

    return NextResponse.json({
      success: true,
      message: "Assignment completed successfully",
      data: result,
    });
  } catch (error) {
    console.error("Assignment failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to assign requests",
      },
      { status: 500 },
    );
  }
}