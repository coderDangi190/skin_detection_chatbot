import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json()

    const GEMINI_API_KEY = process.env.GEMINI_API_KEY

    if (!GEMINI_API_KEY) {
      console.log("[v0] Gemini API key not found in environment variables")
      return NextResponse.json({
        response: "I'm here to help with your skincare concerns! However, I'm currently running in demo mode.",
      })
    }

    console.log("[v0] Making request to Gemini API with message:", message)

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are a helpful skincare AI assistant for a personal care e-commerce platform. Provide friendly, informative responses about skincare concerns, routines, and general product advice. Keep responses concise and helpful. User question: ${message}`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            topP: 0.8,
            topK: 40,
            maxOutputTokens: 1024,
          },
        }),
      },
    )

    console.log("[v0] Gemini API response status:", response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.log("[v0] Gemini API error response:", errorText)

      return NextResponse.json({
        response: "I'm here to help with your skincare concerns! Could you tell me more about what you're looking for?",
      })
    }

    const data = await response.json()
    console.log("[v0] Gemini API response data:", JSON.stringify(data, null, 2))

    const botResponse =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "I'm here to help with your skincare concerns! How can I assist you today?"

    console.log("[v0] Sending bot response:", botResponse)
    return NextResponse.json({ response: botResponse })
  } catch (error) {
    console.error("[v0] Gemini API error:", error)
    return NextResponse.json({
      response:
        "I'm here to help with your skincare concerns! Let me know what you'd like to know about skincare routines or products.",
    })
  }
}
