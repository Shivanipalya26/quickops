import { NextResponse } from "next/server";
import { ensureSeeded } from "@/lib/db/seed";

export async function POST() {
  try {
    const seeded = ensureSeeded();

    return NextResponse.json({
      success: true,
      message: seeded ? "Seeding completed" : "Database already seeded",
      data: { seeded },
    });
  } catch (error) {
    console.error("Seeding failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Seeding failed",
      },
      { status: 500 }
    );
  }
}
