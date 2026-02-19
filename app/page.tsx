"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Image from "next/image"
import Link from "next/link"
import { Download, WheatIcon as Whatsapp, ChevronLeft, ChevronRight, ShoppingCart, Plus } from "lucide-react"
import { useChickBreeds } from "@/hooks/use-chick-breeds"
import { Skeleton } from "@/components/ui/skeleton"
import HomeBannerSection from "@/components/home-banner-section"
import { useState } from "react"
import { AvailabilityBadge } from "@/components/availability-badge"
import { useBreedGallery } from "@/hooks/use-breed-gallery"
import { useBanner } from "@/hooks/use-banner"
import { useUpcomingChickBreeds } from "@/hooks/use-upcoming-chick-breeds"
import { useCart } from "@/contexts/cart-context"
import { Badge } from "@/components/ui/badge"

export default function HomePage() {
  const { chickBreeds, isLoading, isError } = useChickBreeds()
  const { galleryItems, isLoading: galleryLoading, isError: galleryError } = useBreedGallery()
  const { bannerUrl, isLoading: bannerLoading } = useBanner()
  const { addItem, setIsOpen, totalItems } = useCart()
  
  const [currentGalleryPage, setCurrentGalleryPage] = useState(1)
  const itemsPerPage = 6
  const totalPages = Math.ceil(galleryItems.length / itemsPerPage)

  const startIndex = (currentGalleryPage - 1) * itemsPerPage
  const currentGalleryItems = galleryItems.slice(startIndex, startIndex + itemsPerPage)

  const { upcomingBreeds, isLoading: upcomingLoading, isError: upcomingError } = useUpcomingChickBreeds()

  const handleAddToCart = (e: React.MouseEvent, breed: any) => {
    e.preventDefault()
    e.stopPropagation()
    const price = Number(breed.price.replace(/[^0-9.]/g, "")) || 0
    addItem({
      id: breed.id,
      name: breed.name,
      price: price,
      image: breed.image,
    })
  }

  return (
    <div className="flex flex-col min-h-[100dvh] bg-white text-gray-800">
      {/* Header/Navigation */}
      <header className="container mx-auto px-4 py-4 flex justify-between items-center bg-white text-black border-b border-gray-100 sticky top-0 z-40 shadow-sm">
        <Link href="/" className="text-2xl font-bold text-milais-brown">
          <Image
            src="/images/milais-poultry-logo.png"
            alt="Milais Poultry Pure Breeds Logo"
            width={150}
            height={40}
            className="h-auto"
          />
        </Link>
        <div className="flex items-center gap-6">
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium uppercase tracking-wide">
            <Link href="/" className="text-milais-orange">
              Shop
            </Link>
            <Link href="/dashboard" className="hover:text-milais-orange transition-colors">
              Dashboard
            </Link>
          </nav>
          
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              size="icon" 
              className="relative"
              onClick={() => setIsOpen(true)}
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-milais-orange text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Button>

            {/* Social Icons */}
            <div className="hidden sm:flex space-x-4 ml-2 border-l pl-4 border-gray-200">
              <a
                href="https://www.facebook.com/milaispoultry"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-gray-600 hover:text-milais-orange transition-colors"
                >
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a href="https://wa.me/263777057838" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                <Whatsapp className="h-5 w-5 text-gray-600 hover:text-milais-orange transition-colors" />
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        {bannerLoading ? (
          <section className="relative h-[60vh] flex items-center justify-center text-center text-white bg-gray-200 animate-pulse">
            <div className="absolute inset-0 bg-black/10" />
          </section>
        ) : (
          <section
            className="relative h-[60vh] flex items-center justify-center text-center text-white bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url(${bannerUrl})`,
            }}
          >
            <div className="absolute inset-0 bg-black/40" />
            <div className="relative z-10 max-w-4xl mx-auto px-4">
              <h1 className="text-4xl md:text-6xl font-bold mb-4 text-white drop-shadow-lg tracking-tight">
                Premium Pure Breeds
              </h1>
              <p className="text-lg md:text-xl mb-8 text-white/90 font-light drop-shadow-md">
                Quality Chicks for Your Poultry Success
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  asChild
                  size="lg"
                  className="bg-milais-orange hover:bg-milais-orange/90 text-white px-8 rounded-none uppercase tracking-wider font-semibold"
                >
                  <a href="#store-section">Shop Now</a>
                </Button>
              </div>
            </div>
          </section>
        )}

        {/* Store Grid Section */}
        <section id="store-section" className="py-16 px-4 md:px-8 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-end mb-10">
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Our Breeds</h2>
                <p className="text-gray-500 mt-2">Select from our wide range of premium quality chicks</p>
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div key={index} className="space-y-4">
                    <Skeleton className="aspect-square w-full rounded-lg" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ))}
              </div>
            ) : isError ? (
              <div className="text-center text-red-600 py-12 bg-red-50 rounded-lg">
                <p>Failed to load products. Please try refreshing the page.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12">
                {chickBreeds?.map((breed) => (
                  <div key={breed.id} className="group relative flex flex-col h-full">
                    {/* Image Container */}
                    <div className="aspect-square w-full overflow-hidden rounded-lg bg-gray-100 relative mb-4">
                      <Link href={`/breed/${breed.name.toLowerCase().replace(/\s+/g, "-")}`}>
                        <Image
                          src={breed.image || "/placeholder.svg?height=500&width=500&text=No Image"}
                          alt={breed.name || "Breed image"}
                          fill
                          className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                        />
                      </Link>
                      {/* Status Badge */}
                      {breed.availability_status && breed.availability_status !== "not_available" && (
                        <div className="absolute top-2 left-2">
                          <AvailabilityBadge 
                            status={breed.availability_status} 
                            daysUntilReady={breed.days_until_ready}
                            className="shadow-sm" 
                          />
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="flex flex-col space-y-1 flex-grow">
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Day Old Chicks</p>
                      <h3 className="text-base font-semibold text-gray-900 group-hover:text-milais-orange transition-colors">
                        <Link href={`/breed/${breed.name.toLowerCase().replace(/\s+/g, "-")}`}>
                          {breed.name}
                        </Link>
                      </h3>
                      <p className="text-lg font-bold text-red-600">{breed.price}</p>
                    </div>

                    {/* Actions */}
                    <div className="mt-4">
                      <Button 
                        onClick={(e) => handleAddToCart(e, breed)}
                        className="w-full bg-white hover:bg-milais-orange text-gray-900 hover:text-white border border-gray-200 shadow-sm transition-all duration-200"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add to Cart
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Gallery Section */}
        <section className="py-16 px-4 md:px-8 bg-gray-50">
          <div className="max-w-7xl mx-auto">
            {/* Styled Header */}
            <div className="flex items-center justify-center gap-4 mb-12">
              <span className="h-px w-12 bg-gray-300"></span>
              <h2 className="text-2xl font-semibold text-gray-900 uppercase tracking-widest">Gallery</h2>
              <span className="h-px w-12 bg-gray-300"></span>
            </div>

            {galleryLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="h-64 bg-gray-200 rounded animate-pulse" />
                ))}
              </div>
            ) : galleryItems.length > 0 ? (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
                  {currentGalleryItems.map((item) => (
                    <Link
                      key={item.id}
                      href={`/breed-gallery/${item.breed_id}`}
                      className="group relative block aspect-[4/3] overflow-hidden rounded bg-gray-100"
                    >
                      <Image
                        src={item.image_url || "/placeholder.svg"}
                        alt={item.caption || `${item.breed_name} gallery image` || "Gallery image"}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                      <div className="absolute bottom-0 left-0 p-4 w-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <p className="text-white font-medium drop-shadow-md">{item.breed_name}</p>
                      </div>
                    </Link>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex justify-center items-center space-x-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentGalleryPage((prev) => Math.max(prev - 1, 1))}
                      disabled={currentGalleryPage === 1}
                      className="bg-white"
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Prev
                    </Button>
                    <span className="text-sm text-gray-500">
                      Page {currentGalleryPage} of {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentGalleryPage((prev) => Math.min(prev + 1, totalPages))}
                      disabled={currentGalleryPage === totalPages}
                      className="bg-white"
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                )}
              </>
            ) : null}
          </div>
        </section>

        {/* Contact Section */}
        <section className="py-16 px-4 md:px-8 bg-white border-t border-gray-100">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-4 text-gray-900">Need Help?</h2>
            <p className="text-gray-600 mb-8">
              Contact us today for premium quality day-old chicks and expert advice.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="bg-green-600 hover:bg-green-700 text-white px-8 rounded-full"
              >
                <a href="https://wa.me/263777057838" target="_blank" rel="noopener noreferrer">
                  <Whatsapp className="mr-2 h-5 w-5" /> WhatsApp Us
                </a>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="px-8 rounded-full"
              >
                <a href="tel:+263777057838">Call Now</a>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center md:text-left">
            {/* Logo and Slogan */}
            <div className="flex flex-col items-center md:items-start">
              <h3 className="text-white text-xl font-bold mb-4">Milais Poultry</h3>
              <p className="text-sm">Raising Quality from Day One</p>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/" className="hover:text-white transition-colors">Shop</Link></li>
                <li><Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="tel:+263777057838" className="hover:text-white">0777057838</a></li>
                <li><a href="mailto:milaispoultry@gmail.com" className="hover:text-white">milaispoultry@gmail.com</a></li>
                <li>Westgate</li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Resources</h4>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="bg-transparent border-gray-700 text-gray-300 hover:text-white hover:border-white w-full"
              >
                <a href="/api/catalogue-download">
                  <Download className="mr-2 h-4 w-4" /> Download Catalogue
                </a>
              </Button>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-sm">
            <p>&copy; {new Date().getFullYear()} Milais Poultry. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
