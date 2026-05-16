import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { isAdminRequest } from "@/lib/adminAuth";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req: NextRequest) {
    if (!isAdminRequest(req)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const formData = await req.formData();
        const file = formData.get("file") as File | null;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json({ error: "Only JPEG, PNG, WEBP, AVIF images allowed" }, { status: 400 });
        }

        if (file.size > 5 * 1024 * 1024) {
            return NextResponse.json({ error: "File must be under 5MB" }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
            cloudinary.uploader
                .upload_stream(
                    {
                        folder: "nrich-products",
                        allowed_formats: ["jpg", "jpeg", "png", "webp", "avif"],
                        transformation: [{ width: 800, height: 960, crop: "fill", quality: "auto:good" }],
                    },
                    (error, result) => {
                        if (error || !result) reject(error ?? new Error("Upload failed"));
                        else resolve(result as { secure_url: string; public_id: string });
                    }
                )
                .end(buffer);
        });

        return NextResponse.json({ url: result.secure_url, publicId: result.public_id });
    } catch (err) {
        console.error("[POST /api/upload]", err);
        return NextResponse.json({ error: "Upload failed" }, { status: 500 });
    }
}
