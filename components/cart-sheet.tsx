"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetDescription,
} from "@/components/ui/sheet"
import { Separator } from "@/components/ui/separator"
import { useCart } from "@/contexts/cart-context"
import { Minus, Plus, Trash2, ShoppingCart, Loader2, PhoneIcon as Whatsapp } from "lucide-react"
import Image from "next/image"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { Textarea } from "./ui/textarea"
import Link from "next/link"

export function CartSheet() {
  const { items, removeItem, updateQuantity, totalPrice, isOpen, setIsOpen, clearCart } = useCart()
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [step, setStep] = useState<"cart" | "details">("cart")
  const { toast } = useToast()

  const [customerDetails, setCustomerDetails] = useState({
    name: "",
    phone: "",
    email: "",
    notes: "",
  })

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCheckingOut(true)

    try {
      // 1. Create order in database
      const orderDetails = items
        .map((item) => `${item.name} (${item.quantity}x)`)
        .join(", ")

      const orderData = {
        customer_name: customerDetails.name,
        customer_phone: customerDetails.phone,
        customer_email: customerDetails.email,
        order_details: orderDetails,
        total_amount: totalPrice,
        status: "pending",
        notes: customerDetails.notes,
        quantity: items.reduce((acc, item) => acc + item.quantity, 0),
        breed_id: items.length === 1 ? items[0].id : null, 
        unit_price: items.length === 1 ? items[0].price : 0,
        chick_age_days: 1, 
      }

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      })

      if (!response.ok) throw new Error("Failed to create order")

      // 2. Construct WhatsApp message
      const message = `*New Order from ${customerDetails.name}*\n\n` +
        `*Items:*\n` +
        items.map(item => `- ${item.name}: ${item.quantity} x $${item.price.toFixed(2)}`).join("\n") +
        `\n\n*Total: $${totalPrice.toFixed(2)}*` +
        `\n\n*Contact Details:*\nPhone: ${customerDetails.phone}\nEmail: ${customerDetails.email}` +
        (customerDetails.notes ? `\n\n*Notes:* ${customerDetails.notes}` : "")

      const whatsappUrl = `https://wa.me/263777057838?text=${encodeURIComponent(message)}`

      // 3. Clear cart and redirect
      toast({
        title: "Order Placed!",
        description: "Redirecting you to WhatsApp to finalize...",
      })
      
      clearCart()
      setIsOpen(false)
      setStep("cart")
      setCustomerDetails({ name: "", phone: "", email: "", notes: "" })
      
      // Small delay to show toast
      setTimeout(() => {
        window.open(whatsappUrl, "_blank")
      }, 1000)

    } catch (error) {
      console.error("Checkout error:", error)
      toast({
        title: "Error",
        description: "Failed to place order. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsCheckingOut(false)
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent className="flex w-full flex-col pr-0 sm:max-w-lg">
        <SheetHeader className="px-1">
          <SheetTitle>
            {step === "cart" ? `Shopping Cart (${items.length})` : "Checkout Details"}
          </SheetTitle>
          <SheetDescription>
            {step === "cart" 
              ? "Review your selected items before checkout." 
              : "Please provide your details to send the order via WhatsApp."}
          </SheetDescription>
        </SheetHeader>
        
        {step === "cart" ? (
          <>
            <div className="flex-1 overflow-y-auto px-1 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center space-y-4 text-muted-foreground">
                  <ShoppingCart className="h-16 w-16 opacity-20" />
                  <p>Your cart is empty</p>
                  <Button variant="link" onClick={() => setIsOpen(false)}>
                    Continue Shopping
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => {
                    const slug = item.name.toLowerCase().replace(/\s+/g, "-")
                    
                    return (
                      <div key={item.id} className="flex gap-4">
                        <Link 
                          href={`/breed/${slug}`} 
                          onClick={() => setIsOpen(false)}
                          className="relative aspect-square h-20 w-20 min-w-[5rem] overflow-hidden rounded-md bg-muted border hover:opacity-80 transition-opacity"
                        >
                          <Image
                            src={item.image || "/placeholder.svg"}
                            alt={item.name || "Product image"}
                            fill
                            className="object-cover"
                          />
                        </Link>
                        <div className="flex flex-1 flex-col justify-between py-1">
                          <div className="flex justify-between">
                            <Link 
                              href={`/breed/${slug}`} 
                              onClick={() => setIsOpen(false)}
                              className="font-semibold text-sm line-clamp-2 hover:text-milais-orange hover:underline"
                            >
                              {item.name}
                            </Link>
                            <p className="text-sm font-bold ml-2">
                              ${(item.price * item.quantity).toFixed(2)}
                            </p>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            ${item.price.toFixed(2)} each
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center gap-1">
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="w-8 text-center text-sm">{item.quantity}</span>
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-muted-foreground hover:text-destructive"
                              onClick={() => removeItem(item.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
            
            {items.length > 0 && (
              <div className="border-t pr-6 pt-4">
                <div className="flex justify-between py-2 text-lg font-bold">
                  <span>Total</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
                <Button 
                  className="w-full mt-4 bg-milais-orange hover:bg-milais-orange/90 text-white" 
                  size="lg"
                  onClick={() => setStep("details")}
                >
                  Proceed to Checkout
                </Button>
              </div>
            )}
          </>
        ) : (
          <form onSubmit={handleCheckout} className="flex-1 flex flex-col pr-6">
            <div className="flex-1 space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input 
                  id="name" 
                  required 
                  value={customerDetails.name}
                  onChange={(e) => setCustomerDetails(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter your full name" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input 
                  id="phone" 
                  required 
                  type="tel"
                  value={customerDetails.phone}
                  onChange={(e) => setCustomerDetails(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="e.g. 0777057838" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email (Optional)</Label>
                <Input 
                  id="email" 
                  type="email" 
                  value={customerDetails.email}
                  onChange={(e) => setCustomerDetails(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="name@example.com" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Order Notes</Label>
                <Textarea 
                  id="notes" 
                  value={customerDetails.notes}
                  onChange={(e) => setCustomerDetails(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Special instructions..." 
                />
              </div>
            </div>
            <SheetFooter className="flex-col sm:flex-col gap-2 mt-auto border-t pt-4">
              <div className="flex justify-between items-center w-full mb-2">
                <span className="text-sm text-muted-foreground">Total to pay:</span>
                <span className="font-bold text-lg">${totalPrice.toFixed(2)}</span>
              </div>
              <Button 
                type="submit" 
                className="w-full bg-green-600 hover:bg-green-700 text-white" 
                size="lg"
                disabled={isCheckingOut}
              >
                {isCheckingOut ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...
                  </>
                ) : (
                  <>
                    <Whatsapp className="mr-2 h-4 w-4" /> Place Order on WhatsApp
                  </>
                )}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                className="w-full"
                onClick={() => setStep("cart")}
                disabled={isCheckingOut}
              >
                Back to Cart
              </Button>
            </SheetFooter>
          </form>
        )}
      </SheetContent>
    </Sheet>
  )
}
