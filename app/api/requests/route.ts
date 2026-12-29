import { NextResponse } from "next/server";
import { ensureSeeded } from "@/lib/db/seed";
import {
  createRequest,
  getAllRequests,
} from "@/lib/repositories/request.repository";
import { createRequestSchema } from "@/lib/validation/request";

export async function GET() {
  try {
    ensureSeeded();
    const requests = getAllRequests();

    return NextResponse.json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error("Failed to fetch requests:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch requests",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid JSON payload",
      },
      { status: 400 }
    );
  }

  const parsed = createRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Validation failed",
        errors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    ensureSeeded();
    const created = createRequest(parsed.data);

    return NextResponse.json(
      {
        success: true,
        message: "Request created successfully",
        data: created,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create request:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create request",
      },
      { status: 500 }
    );
  }
}
