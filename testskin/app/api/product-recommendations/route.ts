import { type NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const skinType: string = body.skinType;
    let concerns: string[] = body.concerns ?? [];

    // Ensure concerns is an array
    if (!Array.isArray(concerns)) {
      // If it's a single string, convert to array
      concerns = typeof concerns === "string" ? [concerns] : [];
    }

    // Validate required field
    if (!skinType) {
      return NextResponse.json(
        { error: "Missing required field: skinType" },
        { status: 400 }
      );
    }

    const GOOGLE_API_KEY = process.env.GOOGLE_SEARCH_API_KEY;
    const GOOGLE_SEARCH_ENGINE_ID = process.env.GOOGLE_SEARCH_ENGINE_ID;
    const GOOGLE_SEARCH_URL = "https://customsearch.googleapis.com/customsearch/v1";

    if (!GOOGLE_API_KEY || !GOOGLE_SEARCH_ENGINE_ID) {
      throw new Error("Google Custom Search API not configured");
    }

    // Build query from skinType + concerns
    const query = `${skinType} skin ${concerns.filter(Boolean).join(" ")}`;

    const url = `${GOOGLE_SEARCH_URL}?q=${encodeURIComponent(
      query
    )}&cx=${GOOGLE_SEARCH_ENGINE_ID}&key=${GOOGLE_API_KEY}&searchType=image`;

    const response = await fetch(url);

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("Google Custom Search API error:", errorBody);
      throw new Error("Failed to fetch from Google Custom Search");
    }

    const data = await response.json();

    const products =
      data.items?.map((item: any, index: number) => ({
        id: item.cacheId || `product-${Date.now()}-${index}`,
        name: item.title || "Skincare Product",
        price: 29.99,
        image: item.link || "/placeholder.svg?height=64&width=64",
        rating: 4.5,
        category: "Skincare",
        skinTypes: [skinType],
        description: item.snippet || "Recommended skincare product",
      })) || [];

    return NextResponse.json({ products });
  } catch (error) {
    console.error("Product recommendation API error:", error);
    return NextResponse.json(
      { error: "Failed to get product recommendations" },
      { status: 500 }
    );
  }
}
