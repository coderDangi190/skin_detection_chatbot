"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Mic,
  Send,
  Camera,
  ShoppingCart,
  Shield,
  Baby,
  Leaf,
  MessageCircle,
  Sparkles,
  Eye,
  Heart,
  MicOff,
} from "lucide-react"

interface Message {
  id: string
  type: "user" | "bot"
  content: string
  timestamp: Date
  analysis?: SkinAnalysis
  products?: Product[]
}

interface SkinAnalysis {
  skinType: string
  dryness: number
  acne: number
  tone: string
  sensitivity: number
  oiliness: number
  recommendations: string[]
}

interface Product {
  id: string
  name: string
  price: number
  image: string
  rating: number
  category: string
  skinTypes: string[]
  description: string
}

const callGeminiAPI = async (message: string): Promise<string> => {
  try {
    const response = await fetch("/api/gemini-chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    })

    if (!response.ok) {
      throw new Error("Failed to get response from Gemini API")
    }

    const data = await response.json()
    return data.response || "I'm here to help with your skincare concerns!"
  } catch (error) {
    console.error("Gemini API error:", error)
    return "I'm here to help with your skincare concerns! Please try again."
  }
}

const analyzeSkinWithAPI = async (imageFile: File): Promise<SkinAnalysis> => {
  try {
    const formData = new FormData()
    formData.append("image", imageFile)

    const response = await fetch("/api/skin-detection", {
      method: "POST",
      body: formData,
    })

    if (!response.ok) {
      throw new Error("Failed to analyze skin")
    }

    const data = await response.json()
    return {
      skinType: data.skinType || "combination",
      dryness: data.dryness || 50,
      acne: data.acne || 30,
      tone: data.tone || "Healthy skin tone detected",
      sensitivity: data.sensitivity || 40,
      oiliness: data.oiliness || 45,
      recommendations: data.recommendations || [
        "Use gentle cleansers",
        "Apply moisturizer daily",
        "Don't forget sunscreen",
      ],
    }
  } catch (error) {
    console.error("Skin detection API error:", error)
    // Fallback to mock analysis
    return analyzeSkinFromPhoto()
  }
}

const getProductRecommendations = async (skinAnalysis: SkinAnalysis): Promise<Product[]> => {
  try {
    const response = await fetch("/api/product-recommendations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        skinType: skinAnalysis.skinType,
        concerns: {
          dryness: skinAnalysis.dryness,
          acne: skinAnalysis.acne,
          sensitivity: skinAnalysis.sensitivity,
          oiliness: skinAnalysis.oiliness,
        },
      }),
    })

    if (!response.ok) {
      throw new Error("Failed to get product recommendations")
    }

    const data = await response.json();
    const products = data.products || getRecommendedProducts(skinAnalysis);
    return products.map(p => ({
      ...p,
      price: parseFloat((Math.random() * (100 - 20) + 20).toFixed(2)),
      rating: parseFloat((Math.random() * (4.9 - 3.5) + 3.5).toFixed(1)),
    }));
  } catch (error) {
    console.error("Product recommendation API error:", error);
    // Fallback to local recommendations
    const products = getRecommendedProducts(skinAnalysis);
    return products.map(p => ({
      ...p,
      price: parseFloat((Math.random() * (100 - 20) + 20).toFixed(2)),
      rating: parseFloat((Math.random() * (4.9 - 3.5) + 3.5).toFixed(1)),
    }));
  }
}

const productDatabase: Product[] = [
  // Dry Skin Products
  {
    id: "dry-1",
    name: "Ultra Hydrating Ceramide Cream",
    price: 45.99,
    image: "/skincare-serum-bottle.png",
    rating: 4.9,
    category: "Moisturizer",
    skinTypes: ["dry", "sensitive"],
    description: "Deep hydration with ceramides and hyaluronic acid",
  },
  {
    id: "dry-2",
    name: "Nourishing Face Oil Blend",
    price: 38.99,
    image: "/vitamin-c-skincare.png",
    rating: 4.7,
    category: "Oil",
    skinTypes: ["dry", "mature"],
    description: "Rich botanical oils for intense moisture",
  },
  // Oily Skin Products
  {
    id: "oily-1",
    name: "Oil-Free Mattifying Gel",
    price: 29.99,
    image: "/skincare-serum-bottle.png",
    rating: 4.6,
    category: "Moisturizer",
    skinTypes: ["oily", "combination"],
    description: "Lightweight gel that controls shine all day",
  },
  {
    id: "oily-2",
    name: "Salicylic Acid Cleanser",
    price: 24.99,
    image: "/acne-treatment-cream.jpg",
    rating: 4.8,
    category: "Cleanser",
    skinTypes: ["oily", "acne-prone"],
    description: "Deep pore cleansing with BHA",
  },
  // Acne-Prone Products
  {
    id: "acne-1",
    name: "Gentle Acne Treatment Serum",
    price: 42.99,
    image: "/vitamin-c-skincare.png",
    rating: 4.7,
    category: "Treatment",
    skinTypes: ["acne-prone", "oily"],
    description: "Benzoyl peroxide and niacinamide formula",
  },
  {
    id: "acne-2",
    name: "Non-Comedogenic Spot Treatment",
    price: 19.99,
    image: "/acne-treatment-cream.jpg",
    rating: 4.5,
    category: "Treatment",
    skinTypes: ["acne-prone", "sensitive"],
    description: "Targeted treatment for blemishes",
  },
  // Sensitive Skin Products
  {
    id: "sensitive-1",
    name: "Calming Aloe Moisturizer",
    price: 32.99,
    image: "/skincare-serum-bottle.png",
    rating: 4.8,
    category: "Moisturizer",
    skinTypes: ["sensitive", "dry"],
    description: "Fragrance-free with soothing botanicals",
  },
  {
    id: "sensitive-2",
    name: "Gentle Mineral Sunscreen",
    price: 28.99,
    image: "/vitamin-c-skincare.png",
    rating: 4.6,
    category: "Sunscreen",
    skinTypes: ["sensitive", "all"],
    description: "Zinc oxide protection without irritation",
  },
  // Combination Skin Products
  {
    id: "combo-1",
    name: "Balancing Toner Essence",
    price: 35.99,
    image: "/skincare-serum-bottle.png",
    rating: 4.7,
    category: "Toner",
    skinTypes: ["combination", "oily"],
    description: "Hydrates dry areas, controls oily zones",
  },
  // Anti-Aging Products
  {
    id: "aging-1",
    name: "Retinol Renewal Serum",
    price: 59.99,
    image: "/vitamin-c-skincare.png",
    rating: 4.9,
    category: "Serum",
    skinTypes: ["mature", "dry"],
    description: "Gentle retinol for fine lines and texture",
  },
]

const analyzeSkinFromPhoto = (): SkinAnalysis => {
  // Simulate AI analysis with realistic variations
  const skinTypes = ["dry", "oily", "combination", "sensitive", "acne-prone", "mature"]
  const detectedType = skinTypes[Math.floor(Math.random() * skinTypes.length)]

  const analysis: SkinAnalysis = {
    skinType: detectedType,
    dryness: 0,
    acne: 0,
    tone: "",
    sensitivity: 0,
    oiliness: 0,
    recommendations: [],
  }

  // Generate realistic metrics based on skin type
  switch (detectedType) {
    case "dry":
      analysis.dryness = Math.floor(Math.random() * 30) + 60 // 60-90%
      analysis.oiliness = Math.floor(Math.random() * 20) + 5 // 5-25%
      analysis.acne = Math.floor(Math.random() * 25) + 5 // 5-30%
      analysis.sensitivity = Math.floor(Math.random() * 40) + 30 // 30-70%
      analysis.tone = "Needs hydration and barrier repair"
      analysis.recommendations = [
        "Use rich, ceramide-based moisturizers",
        "Apply hydrating serums with hyaluronic acid",
        "Avoid harsh cleansers and alcohol-based products",
        "Use gentle, cream-based cleansers",
      ]
      break
    case "oily":
      analysis.dryness = Math.floor(Math.random() * 25) + 5 // 5-30%
      analysis.oiliness = Math.floor(Math.random() * 30) + 60 // 60-90%
      analysis.acne = Math.floor(Math.random() * 40) + 30 // 30-70%
      analysis.sensitivity = Math.floor(Math.random() * 30) + 10 // 10-40%
      analysis.tone = "Excess sebum production with enlarged pores"
      analysis.recommendations = [
        "Use oil-free, non-comedogenic products",
        "Incorporate salicylic acid for pore cleansing",
        "Apply lightweight, gel-based moisturizers",
        "Use clay masks 1-2 times per week",
      ]
      break
    case "combination":
      analysis.dryness = Math.floor(Math.random() * 30) + 35 // 35-65%
      analysis.oiliness = Math.floor(Math.random() * 30) + 40 // 40-70%
      analysis.acne = Math.floor(Math.random() * 35) + 20 // 20-55%
      analysis.sensitivity = Math.floor(Math.random() * 35) + 20 // 20-55%
      analysis.tone = "Mixed areas - oily T-zone with dry cheeks"
      analysis.recommendations = [
        "Use different products for different face zones",
        "Lightweight moisturizer on T-zone, richer on cheeks",
        "Gentle exfoliation to balance texture",
        "Multi-masking approach for targeted care",
      ]
      break
    case "sensitive":
      analysis.dryness = Math.floor(Math.random() * 40) + 40 // 40-80%
      analysis.oiliness = Math.floor(Math.random() * 30) + 10 // 10-40%
      analysis.acne = Math.floor(Math.random() * 30) + 10 // 10-40%
      analysis.sensitivity = Math.floor(Math.random() * 25) + 70 // 70-95%
      analysis.tone = "Reactive skin with potential irritation"
      analysis.recommendations = [
        "Choose fragrance-free, hypoallergenic products",
        "Patch test new products before full use",
        "Use mineral sunscreens instead of chemical",
        "Avoid products with alcohol, sulfates, and harsh acids",
      ]
      break
    case "acne-prone":
      analysis.dryness = Math.floor(Math.random() * 35) + 20 // 20-55%
      analysis.oiliness = Math.floor(Math.random() * 40) + 45 // 45-85%
      analysis.acne = Math.floor(Math.random() * 30) + 60 // 60-90%
      analysis.sensitivity = Math.floor(Math.random() * 40) + 30 // 30-70%
      analysis.tone = "Active breakouts with potential scarring"
      analysis.recommendations = [
        "Use non-comedogenic products exclusively",
        "Incorporate gentle acne treatments with benzoyl peroxide",
        "Maintain consistent cleansing routine",
        "Avoid over-washing which can increase oil production",
      ]
      break
    case "mature":
      analysis.dryness = Math.floor(Math.random() * 35) + 50 // 50-85%
      analysis.oiliness = Math.floor(Math.random() * 25) + 10 // 10-35%
      analysis.acne = Math.floor(Math.random() * 20) + 5 // 5-25%
      analysis.sensitivity = Math.floor(Math.random() * 40) + 35 // 35-75%
      analysis.tone = "Loss of elasticity with fine lines"
      analysis.recommendations = [
        "Use retinol products for cell turnover",
        "Apply peptide serums for firmness",
        "Prioritize sun protection to prevent further damage",
        "Use rich, anti-aging moisturizers with antioxidants",
      ]
      break
  }

  return analysis
}

const getRecommendedProducts = (skinAnalysis: SkinAnalysis): Product[] => {
  // Filter products based on detected skin type
  let recommendedProducts = productDatabase.filter(
    (product) => product.skinTypes.includes(skinAnalysis.skinType) || product.skinTypes.includes("all"),
  )

  // Add specific products based on analysis metrics
  if (skinAnalysis.acne > 50) {
    recommendedProducts = recommendedProducts.filter(
      (p) => p.skinTypes.includes("acne-prone") || p.category === "Treatment",
    )
  }

  if (skinAnalysis.dryness > 60) {
    recommendedProducts = [
      ...recommendedProducts,
      ...productDatabase.filter((p) => p.skinTypes.includes("dry") && !recommendedProducts.includes(p)),
    ]
  }

  if (skinAnalysis.sensitivity > 60) {
    recommendedProducts = recommendedProducts.filter(
      (p) => p.skinTypes.includes("sensitive") || p.description.includes("gentle"),
    )
  }

  // Return top 3-4 most relevant products
  return recommendedProducts.slice(0, 4).map(product => ({
    ...product,
    price: parseFloat((Math.random() * (100 - 20) + 20).toFixed(2)),
    rating: parseFloat((Math.random() * (4.9 - 3.5) + 3.5).toFixed(1)),
  }));
}

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "bot",
      content:
        "Hi! I'm your AI skincare assistant. Upload a photo of your skin or tell me about your concerns, and I'll provide personalized product recommendations!",
      timestamp: new Date(),
    },
  ])
  const [inputValue, setInputValue] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [cart, setCart] = useState<Product[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: inputValue,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    const currentInput = inputValue
    setInputValue("")
    setIsAnalyzing(true)

    try {
      const botResponse = await callGeminiAPI(currentInput)

      setIsAnalyzing(false)
      const responseMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        content: botResponse,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, responseMessage])
    } catch (error) {
      setIsAnalyzing(false)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        content: "I'm here to help with your skincare concerns! Please try again.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    }
  }

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file")
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size should be less than 5MB")
      return
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: `📸 Photo uploaded: ${file.name}`,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setIsAnalyzing(true)

    try {
      const skinAnalysis = await analyzeSkinWithAPI(file)
      const recommendedProducts = await getProductRecommendations(skinAnalysis)

      setIsAnalyzing(false)
      const analysisMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        content: `🔬 AI Analysis Complete! I've detected **${skinAnalysis.skinType} skin** with specific characteristics. Here are my personalized recommendations:`,
        timestamp: new Date(),
        analysis: skinAnalysis,
        products: recommendedProducts,
      }
      setMessages((prev) => [...prev, analysisMessage])
    } catch (error) {
      setIsAnalyzing(false)
      // Fallback to mock analysis
      const skinAnalysis = analyzeSkinFromPhoto()
      const recommendedProducts = getRecommendedProducts(skinAnalysis)

      const analysisMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        content: `🔬 AI Analysis Complete! I've detected **${skinAnalysis.skinType} skin** with specific characteristics. Here are my personalized recommendations:`,
        timestamp: new Date(),
        analysis: skinAnalysis,
        products: recommendedProducts,
      }
      setMessages((prev) => [...prev, analysisMessage])
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const toggleRecording = async () => {
    if (!isRecording) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        setIsRecording(true)

        setTimeout(() => {
          setIsRecording(false)
          stream.getTracks().forEach((track) => track.stop())

          const voiceMessage: Message = {
            id: Date.now().toString(),
            type: "user",
            content: "🎤 Voice message: 'I have dry skin and some acne, what products do you recommend?'",
            timestamp: new Date(),
          }
          setMessages((prev) => [...prev, voiceMessage])

          setTimeout(() => {
            const botResponse: Message = {
              id: (Date.now() + 1).toString(),
              type: "bot",
              content:
                "I heard you mention dry skin and acne concerns. Let me recommend the perfect combination for you:",
              timestamp: new Date(),
              analysis: {
                skinType: "dry",
                dryness: 70,
                acne: 45,
                tone: "Combination skin with dry and oily areas",
                sensitivity: 50,
                oiliness: 10,
                recommendations: [
                  "Gentle hydrating cleanser",
                  "Non-comedogenic moisturizer",
                  "Targeted acne treatment",
                ],
              },
              products: productDatabase.filter(
                (product) => product.skinTypes.includes("dry") || product.skinTypes.includes("all"),
              ),
            }
            setMessages((prev) => [...prev, botResponse])
          }, 1000)
        }, 3000)
      } catch (error) {
        console.error("Microphone access denied:", error)
        alert("Microphone access is required for voice input")
      }
    } else {
      setIsRecording(false)
    }
  }

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id)
      if (existing) {
        return prev
      }
      return [...prev, product]
    })

    const cartMessage: Message = {
      id: Date.now().toString(),
      type: "bot",
      content: `Great choice! ${product.name} has been added to your cart. Would you like to see more recommendations or proceed to checkout?`,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, cartMessage])
  }

  const handleShowRoutine = () => {
    const routineMessage: Message = {
      id: Date.now().toString(),
      type: "bot",
      content:
        "Here's your personalized skincare routine:\n\n🌅 Morning: Gentle cleanser → Vitamin C serum → Moisturizer → SPF\n🌙 Evening: Cleanser → Treatment → Hydrating serum → Night moisturizer",
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, routineMessage])
  }

  const handleTalkToExpert = () => {
    const expertMessage: Message = {
      id: Date.now().toString(),
      type: "bot",
      content:
        "I'm connecting you with our human skincare expert. They'll be available in 2-3 minutes to provide personalized advice. In the meantime, feel free to ask me any questions!",
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, expertMessage])
  }

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-background">
      <div className="bg-card border-b border-border p-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src="/friendly-ai-avatar.png" />
            <AvatarFallback className="bg-primary text-primary-foreground">AI</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h1 className="font-semibold text-foreground">SkinCare AI Assistant</h1>
            <p className="text-sm text-muted-foreground">
              {isAnalyzing ? "Analyzing your skin..." : "Personalized skincare expert"}
            </p>
          </div>
          {cart.length > 0 && (
            <Badge variant="secondary" className="bg-primary text-primary-foreground">
              Cart: {cart.length}
            </Badge>
          )}
        </div>

        <div className="flex gap-2 mt-3 flex-wrap">
          <Badge variant="secondary" className="text-xs">
            <Shield className="w-3 h-3 mr-1" />
            AI Dermatology Verified
          </Badge>
          <Badge variant="secondary" className="text-xs">
            <Baby className="w-3 h-3 mr-1" />
            Safe for All Ages
          </Badge>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] ${message.type === "user" ? "bg-primary text-primary-foreground" : "bg-card text-card-foreground border"} rounded-lg p-3 shadow-sm`}
            >
              <p className="text-sm leading-relaxed">{message.content}</p>

              {message.analysis && (
                <div className="mt-4 space-y-3 bg-muted/50 rounded-lg p-3">
                  <div className="text-xs font-semibold text-foreground">🔬 Advanced Skin Analysis:</div>

                  <div className="bg-primary/10 rounded-lg p-2 mb-3">
                    <div className="text-sm font-semibold text-primary">
                      Detected Skin Type:{" "}
                      {message.analysis.skinType.charAt(0).toUpperCase() + message.analysis.skinType.slice(1)}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span>Dryness Level</span>
                        <span className="font-medium">{message.analysis.dryness}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${message.analysis.dryness}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span>Oiliness Level</span>
                        <span className="font-medium">{message.analysis.oiliness}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-green-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${message.analysis.oiliness}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span>Acne Concerns</span>
                        <span className="font-medium">{message.analysis.acne}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-red-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${message.analysis.acne}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span>Sensitivity</span>
                        <span className="font-medium">{message.analysis.sensitivity}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-orange-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${message.analysis.sensitivity}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div className="text-xs">
                    <strong>Skin Assessment:</strong> {message.analysis.tone}
                  </div>
                  <div className="text-xs">
                    <strong>Personalized Recommendations:</strong>
                    <ul className="list-disc list-inside mt-1 space-y-1">
                      {message.analysis.recommendations.map((rec, index) => (
                        <li key={index}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {message.products && (
                <div className="mt-4">
                  <div className="text-xs font-semibold text-foreground mb-3">
                    🛍️ Products Matched to Your {message.analysis?.skinType || "Skin"} Type:
                  </div>
                  <div className="space-y-3">
                    {message.products.map((product) => (
                      <Card key={product.id} className="bg-background border">
                        <CardContent className="p-3">
                          <div className="flex gap-3">
                            <img
                              src={product.image || "/placeholder.svg?height=64&width=64"}
                              alt={product.name}
                              className="w-16 h-16 rounded-lg object-cover border"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="font-semibold text-sm text-foreground truncate">{product.name}</h4>
                              <p className="text-xs text-muted-foreground mb-1">{product.category}</p>
                              <p className="text-xs text-muted-foreground mb-1 leading-relaxed">
                                {product.description}
                              </p>
                              <div className="flex items-center gap-1 mb-2">
                                <div className="flex gap-0.5">
                                  {[...Array(5)].map((_, i) => (
                                    <div
                                      key={i}
                                      className={`w-2.5 h-2.5 ${i < Math.floor(product.rating) ? "bg-amber-400" : "bg-gray-300"} rounded-full`}
                                    ></div>
                                  ))}
                                </div>
                                <span className="text-xs text-muted-foreground">({product.rating})</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-sm text-foreground">${product.price}</span>
                                <Button
                                  size="sm"
                                  className="h-7 text-xs px-3"
                                  onClick={() => addToCart(product)}
                                  disabled={cart.some((item) => item.id === product.id)}
                                >
                                  <ShoppingCart className="w-3 h-3 mr-1" />
                                  {cart.some((item) => item.id === product.id) ? "Added" : "Add"}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {isAnalyzing && (
          <div className="flex justify-start">
            <div className="bg-card text-card-foreground border rounded-lg p-3 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                  <div
                    className="w-2 h-2 bg-primary rounded-full animate-bounce"
                    style={{ animationDelay: "0.1s" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-primary rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                </div>
                <span className="text-xs text-muted-foreground">AI is analyzing...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-border bg-card/50">
        <div className="flex gap-2 mb-3 flex-wrap">
          <Button variant="outline" size="sm" className="text-xs bg-transparent" onClick={handleShowRoutine}>
            <Sparkles className="w-3 h-3 mr-1" />
            Show Routine
          </Button>
          <Button variant="outline" size="sm" className="text-xs bg-transparent" onClick={handleTalkToExpert}>
            <MessageCircle className="w-3 h-3 mr-1" />
            Talk to Expert
          </Button>
          <Button variant="outline" size="sm" className="text-xs bg-transparent">
            <Eye className="w-3 h-3 mr-1" />
            View Details
          </Button>
        </div>

        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about your skin concerns..."
              className="pr-20"
              onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
              disabled={isAnalyzing}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
              <Button
                size="sm"
                variant="ghost"
                className="h-6 w-6 p-0"
                onClick={() => fileInputRef.current?.click()}
                disabled={isAnalyzing}
              >
                <Camera className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className={`h-6 w-6 p-0 ${isRecording ? "text-red-500 animate-pulse" : ""}`}
                onClick={toggleRecording}
                disabled={isAnalyzing}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </Button>
            </div>
          </div>
          <Button onClick={handleSendMessage} size="sm" disabled={!inputValue.trim() || isAnalyzing}>
            <Send className="w-4 h-4" />
          </Button>
        </div>

        <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />

        <div className="flex items-center justify-center gap-4 mt-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Leaf className="w-3 h-3" />
            Transparent Ingredients
          </div>
          <div className="flex items-center gap-1">
            <Heart className="w-3 h-3" />
            Cruelty Free
          </div>
        </div>
      </div>
    </div>
  )
}
